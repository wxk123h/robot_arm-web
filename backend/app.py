import asyncio,copy,json,os,re,secrets,hashlib,subprocess,sys,time
from contextlib import asynccontextmanager
from pathlib import Path
from urllib.parse import urlparse
from fastapi import FastAPI,WebSocket,WebSocketDisconnect,HTTPException,Request
from fastapi.responses import FileResponse,PlainTextResponse,JSONResponse,Response
from fastapi.staticfiles import StaticFiles
from .models import robot_profile,robot_profiles
from .connections import load_connections,resolve_launch,connection_metadata
from .config import ROOT
from .runtime import Runtime
from .classroom import motion_requested
from .gripper_control import station_effort_unit
from .classroom import motion_service,allow_unlock_transport
from .vision_workcell import register_vision_workcell
from .parcel_api import register_parcel
from .safety import ProgramError,SDK_SPEED_MAX
from .interpreter import validate_project,without_pose_images
from .ai import AIService
from .export_runner import render_python
from .python_runner import PythonProgram, PythonRuns, render_source
from .agilex_blocks.archive import teaching_archive
from .standalone_export import render_standalone_python
from .sdk_export import SUPPORTED_ROBOTS, render_sdk_python

PROJECT_FILE_BYTES=16*1024*1024
COMMAND_BYTES=1_600_000

def body_limit(request):
    is_project_file=request.method=='POST' and request.url.path.startswith(('/api/projects/','/api/examples/'))
    return PROJECT_FILE_BYTES if is_project_file else COMMAND_BYTES

def create_hardware():
    if os.getenv('PIPER_HARDWARE')!='1':return None
    selection=resolve_launch(os.getenv('PIPER_ROBOT') or None,hardware=True,
        allow_motion=os.getenv('PIPER_ALLOW_MOTION')=='1',interface=os.getenv('PIPER_CAN') or None,
        profile=os.getenv('PIPER_PROFILE') or None,root=ROOT)
    robot_id=selection['robot_id'];can_name=selection['interface'];profile_path=selection['profile']
    robot_profile(robot_id)
    allow=os.getenv('PIPER_ALLOW_MOTION')=='1';profile={}
    if robot_id in ('piper','piper_x'):
        path=Path(profile_path)
        profile=json.loads(path.read_text()) if path.is_file() else {'robot_id':robot_id,'sdk_version':'1.0.0'}
        from .drivers.piper_x import PiperXDriver,validate_profile
        if profile.get('robot_id')!=robot_id:
            raise RuntimeError('CAN 工位配置中的机械臂型号与启动选项不一致。')
        if allow:validate_profile(profile)
        return PiperXDriver(can_name,allow,profile)
    if robot_id=='midi':
        from .drivers.midi import MidiDriver
        if Path(profile_path).is_file():profile=json.loads(Path(profile_path).read_text())
        if allow:
            required=('zero_alignment','tcp_calibrated','physical_estop_reachable','hold_behavior_verified','workspace_clear')
            if profile.get('robot_id')!='midi' or profile.get('protocol')!='MIDI-V1' or profile.get('sdk_version')!='0.7.0a1' or profile.get('commissioned') is not True or not profile.get('operator') or not all(profile.get('checks',{}).get(k) is True for k in required):raise RuntimeError('MIDI硬件验收配置不完整')
            if not isinstance(profile.get('firmware_version'),str) or not profile['firmware_version'].strip():raise RuntimeError('MIDI实际固件版本未填写')
            if profile.get('joint_directions')!=[-1,1,1,1,1,1]:raise RuntimeError('MIDI关节方向与单臂v3源驱动不一致')
            expected=hashlib.sha256((ROOT/'frontend/public/urdf/midi/midi.urdf').read_bytes()).hexdigest()
            if profile.get('model_sha256')!=expected:raise RuntimeError('MIDI硬件模型哈希不匹配')
        return MidiDriver(can_name,allow,profile)
    if robot_id=='nero':
        from .drivers.nero import NeroDriver
        if Path(profile_path).is_file():
            profile=json.loads(Path(profile_path).read_text())
        if allow:
            required=('zero_alignment','tcp_calibrated','physical_estop_reachable','hold_behavior_verified','workspace_clear')
            if profile.get('robot_id')!='nero' or profile.get('commissioned') is not True or not profile.get('operator') or not all(profile.get('checks',{}).get(k) is True for k in required):
                raise RuntimeError('NERO 硬件验收配置不完整')
            if profile.get('sdk_version')!='1.0.0':raise RuntimeError('NERO SDK版本未验证')
            speed=profile.get('firmware_speed',20)
            if type(speed) is not int or not 1<=speed<=SDK_SPEED_MAX:raise RuntimeError('NERO 工位初始速度须为 1% 至 50%。')
            versions={'default':{'1.10'},'v111':{'1.11'},'v112':{'1.12'},'v120':{'1.20'},'v121':{'1.21'}}
            if profile.get('firmware_version') not in versions.get(profile.get('firmware_profile'),set()):raise RuntimeError('NERO 固件配置未验证')
            expected=hashlib.sha256((ROOT/'frontend/public/urdf/nero/nero.urdf').read_bytes()).hexdigest()
            if profile.get('model_sha256')!=expected:raise RuntimeError('NERO硬件模型哈希不匹配')
        return NeroDriver(can_name,allow,profile)
    raise RuntimeError('未适配所选机械臂的硬件驱动。')

def create_app(runtime=None):
    initial_robot_id=os.getenv('PIPER_ROBOT') or load_connections(ROOT)['default_robot']
    rt=runtime or Runtime(create_hardware(),robot_id=initial_robot_id)
    ai=AIService(ROOT)
    python_runs=PythonRuns()
    startup_hardware=rt.hardware
    startup_robot_id=rt.robot_id
    reconnect_task=None
    @asynccontextmanager
    async def lifespan(app):
        nonlocal reconnect_task
        with motion_service(rt):
            if startup_hardware:
                async def connect():
                    delay=1
                    while startup_hardware and not startup_hardware.stop_event.is_set():
                        try:
                            await asyncio.to_thread(startup_hardware.connect);await rt.log('CAN 接收通道已打开，等待真实反馈。');break
                        except Exception as e:
                            await rt.log(f'机械臂未连接：{e}；{delay}s 后重试。','warning');await asyncio.sleep(delay);delay=min(10,delay*2)
                    delay=1
                    while startup_hardware and not startup_hardware.stop_event.is_set():
                        await asyncio.sleep(delay)
                        if startup_hardware.read_state().connected:delay=1;continue
                        try:
                            await asyncio.to_thread(startup_hardware.reconnect_receive)
                            await rt.log('未收到完整反馈，已重开只读接收通道；不会自动恢复运动。','warning')
                        except Exception as e:await rt.log(f'接收通道重连失败：{e}','warning')
                        delay=min(10,delay*2)
                reconnect_task=asyncio.create_task(connect())
            await rt.start_services()
            try:
                yield
            finally:
                if reconnect_task:
                    reconnect_task.cancel()
                    await asyncio.gather(reconnect_task,return_exceptions=True)
                await app.state.close_parcel()
                await rt.shutdown()
    app=FastAPI(title='Piper Blocks',version='1.0.0',lifespan=lifespan);app.state.runtime=rt
    @app.middleware('http')
    async def guard_http(request,call_next):
        if int(request.headers.get('content-length','0') or '0')>body_limit(request):return JSONResponse({'detail':'请求内容超过大小限制'},status_code=413)
        response=await call_next(request)
        response.headers['X-Content-Type-Options']='nosniff'
        response.headers['Referrer-Policy']='same-origin'
        response.headers['Content-Security-Policy']="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' ws: wss:; font-src 'self' data:; worker-src 'self' blob:; object-src 'none'; frame-ancestors 'none'"
        if request.url.path.startswith(('/assets/physics.worker-', '/assets/parcel.worker-')) and request.url.path.endswith('.js'):
            # A cached Worker script can retain the old compilation policy after an upgrade.
            response.headers['Cache-Control'] = 'no-store'
            policy = response.headers['Content-Security-Policy']
            response.headers['Content-Security-Policy'] = policy.replace("script-src 'self';", "script-src 'self' 'wasm-unsafe-eval';")
        return response
    @app.exception_handler(ProgramError)
    async def program_error(request,e):return JSONResponse(e.payload(),status_code=400)
    def authorize(request):
        token=request.headers.get('x-piper-session','');client=rt.owner
        if not client or not secrets.compare_digest(token,rt.sessions.get(client,'!')):raise HTTPException(403,'需要当前控制窗口的会话凭据')
        return client
    async def body(request):
        limit=body_limit(request);raw=bytearray()
        async for chunk in request.stream():
            if len(raw)+len(chunk)>limit:raise HTTPException(413,'文件过大')
            raw.extend(chunk)
        try:return json.loads(raw,parse_constant=lambda x:(_ for _ in ()).throw(ValueError('不接受 NaN/Infinity')))
        except (ValueError,UnicodeDecodeError):raise HTTPException(400,'JSON 格式错误或包含非有限数值')
    register_vision_workcell(app,rt,authorize,body)
    register_parcel(app,rt,authorize,body)
    def safe_path(folder,name):
        if not re.fullmatch(r'[\w\u4e00-\u9fff .()\-]{1,100}',name) or name.startswith('.') or '..' in name:raise HTTPException(400,'文件名无效')
        if not name.endswith('.piper.json'):name+='.piper.json'
        path=(file_folder(folder)/name)
        if path.is_symlink() or path.resolve().parent!=file_folder(folder).resolve():raise HTTPException(400,'文件路径无效')
        return path
    @app.get('/api/health')
    async def health():
        protocol=rt.protocol_info() or {}
        writes=bool(rt.hardware and rt.hardware.allow_motion)
        queries=protocol.get('query_count',0)
        return {'ok':True,'version':'1.0.0','hardware_requested':bool(rt.hardware),'mode':rt.mode,'robot_id':rt.robot_id,
                'hardware_commands_sent':('see driver state' if writes else 'firmware probe attempted' if queries else False),
                'hardware_motion_commands_sent':'see driver state' if writes else False,'firmware_query_attempts':queries}
    @app.get('/api/config')
    async def config():return {'settings':rt.settings.model_dump(),'sdk_speed':rt.sdk_speed,'sdk_speed_max':SDK_SPEED_MAX,'limits':list(zip(rt.safety.lower.tolist(),rt.safety.upper.tolist())),'hardware_requested':bool(rt.hardware),'motion_allowed':bool(rt.hardware and rt.hardware.allow_motion),'station_settings_locked':motion_requested(rt.hardware),'gripper_command_unit':station_effort_unit(rt),'gripper_width_limits':rt.safety.gripper_width_limits(),'protocol_info':rt.protocol_info(),'robot':robot_profile(rt.robot_id),'robots':robot_profiles(),'model':robot_profile(rt.robot_id)['name'],'connection':connection_metadata(rt.robot_id,rt.mode,startup_hardware,startup_robot_id,ROOT),'warnings':['普通仿真使用运动学与一阶跟随模型。PiPER 可在 mujoco 工位运行物理仿真。','软件急停不能代替硬件急停。']}
    def file_folder(folder):
        if folder not in ('examples','projects'):raise HTTPException(404)
        return ROOT/folder if rt.robot_id=='piper' else ROOT/folder/rt.robot_id
    def check_model(project):
        model=project.get('robot_id','piper') if isinstance(project,dict) else None
        if model!=rt.robot_id:raise ProgramError('ROBOT_MISMATCH','工程与当前机械臂型号不匹配。')
    @app.get('/api/ai/config')
    async def ai_config(request:Request):
        authorize(request)
        return ai.config()

    @app.post('/api/ai/config')
    async def ai_save_config(request:Request):
        authorize(request)
        return ai.save_config(await body(request))

    @app.post('/api/ai/models')
    async def ai_models(request:Request):
        authorize(request)
        return await ai.models()

    @app.post('/api/ai/generate')
    async def ai_generate(request:Request):
        authorize(request)
        if rt.busy or rt.interaction.rehearsing:
            raise ProgramError('RUN_BUSY','请停止程序或结束预演后生成。')
        data=await body(request)
        if not isinstance(data,dict):
            raise ProgramError('AI_INPUT','请输入生成需求和当前工程。')
        project=data.get('project')
        check_model(project)
        project=without_pose_images(project)
        validate_project(project,rt.robot_id)
        identity=(rt.robot_id,rt.config_revision,rt.generation,rt.owner,
                  rt.sessions.get(rt.owner),rt.mode)
        planner,settings=rt.planner,copy.deepcopy(rt.settings)
        start=rt.start_snapshot('sim')
        def changed():
            return (identity!=(rt.robot_id,rt.config_revision,rt.generation,rt.owner,
                              rt.sessions.get(rt.owner),rt.mode)
                    or rt.busy or rt.interaction.rehearsing or rt.estop)
        if changed():
            raise ProgramError('AI_STALE','当前状态已变化，请重新生成。')
        include_current=data.get('include_current',True)
        if type(include_current) is not bool:
            raise ProgramError('AI_INPUT','参考当前工程选项无效。')
        result=await ai.generate(data.get('prompt'),project,planner,settings,start,
                                 include_current=include_current,cancelled=changed,gripper_unit=station_effort_unit(rt))
        if changed():
            raise ProgramError('AI_STALE','生成期间机型、参数或控制窗口已变化，请重新生成。')
        authorize(request)
        if rt.robot_id in SUPPORTED_ROBOTS:
            result['python']=await asyncio.to_thread(render_sdk_python,result['project'],compact=False)
            result['python_filename']=f'{rt.robot_id}_sdk.py'
        else:
            result['python']=render_python(result['project'])
            result['python_filename']='piper_program.py'
        if changed():
            raise ProgramError('AI_STALE','导出期间工程或机型已变化，请重新生成。')
        return result

    async def python_source(request):
        owner = authorize(request)
        data = await body(request)
        if not isinstance(data, dict) or 'source' in data:
            raise ProgramError('PYTHON_INPUT', '请从当前积木工程生成 Python。')
        project = validate_project(data.get('project'), rt.robot_id)
        check_model(project)
        try:
            source = await asyncio.to_thread(render_source, project, data.get('view', 'teaching'))
        except (KeyError, TypeError, ValueError, SyntaxError, RecursionError) as error:
            raise ProgramError('PYTHON_EXPORT', f'请检查积木参数：{error}') from error
        rt.require_owner(owner)
        check_model(project)
        return owner, data, project, source

    @app.post('/api/python/source')
    async def python_preview(request: Request):
        _, _, _, source = await python_source(request)
        return source.response()

    @app.post('/api/python/teaching-package')
    async def python_package(request: Request):
        owner, data, project, source = await python_source(request)
        if data.get('view') != 'teaching' or data.get('digest') != source.digest:
            raise ProgramError('PYTHON_STALE', '请更新教学代码后重新下载。')
        robot = rt.robot_id
        archive = await asyncio.to_thread(teaching_archive, robot, project, source, rt.joint_trajectories)
        rt.require_owner(owner)
        check_model(project)
        return Response(archive, media_type='application/zip', headers={
            'Content-Disposition': f'attachment; filename="{robot}_teaching.zip"'})

    @app.post('/api/python/preview')
    async def python_rehearse(request: Request):
        owner, data, project, source = await python_source(request)
        if data.get('digest') != source.digest:
            raise ProgramError('PYTHON_STALE', '请更新代码后重新预演。')
        async with rt.command_lock:
            rt.require_owner(owner)
            if rt.mode != 'real' or data.get('mode') != 'real' or rt.estop or rt.busy:
                raise ProgramError('MODE', '请先进入空闲的真机工位。')
            return await rt.prepare(project, 'real')

    @app.post('/api/python/run')
    async def python_run(request: Request):
        stamp = (rt.generation, rt.config_revision, rt.driver, rt.motion_lock.revision)
        owner, data, project, source = await python_source(request)
        mode = data.get('mode', 'sim')
        if data.get('digest') != source.digest:
            raise ProgramError('PYTHON_STALE', '代码已变化，请更新后重新运行。')
        program = PythonProgram(source)
        async with rt.command_lock:
            authorize(request)
            if mode != rt.mode or mode not in ('sim', 'real'):
                raise ProgramError('MODE', '请先在工作台切换到对应运行模式。')
            if (stamp[:3] != (rt.generation, rt.config_revision, rt.driver)
                    or mode == 'real' and stamp[3] != rt.motion_lock.revision):
                raise ProgramError('CANCELLED', '准备期间工位或授权已变化。')
            if rt.busy or rt.interaction.rehearsing:
                raise ProgramError('RUN_BUSY', '请先停止当前程序或预演。')
            rt.end_tcp_drag()
            rt.grip_control.ticket = None
            await rt.launch(owner, project, mode, confirmed=data.get('confirmed') is True,
                            unlock_code=data.get('unlock_code'), python_program=program)
            python_runs.track(program, rt)
        return {'id': program.run_id, 'mode': mode, 'path': source.filename, 'digest': source.digest}

    @app.get('/api/python/run/{run_id}')
    def python_run_status(run_id:str,request:Request):
        authorize(request)
        result=python_runs.status(run_id)
        if result is None:raise HTTPException(404,'运行记录不存在')
        return result

    @app.get('/api/joint-trajectories')
    async def joint_trajectory_files(request: Request):
        authorize(request)
        return await asyncio.to_thread(rt.joint_trajectories.list, rt.robot_id)

    @app.post('/api/joint-trajectories/start')
    async def joint_trajectory_start(request: Request):
        owner = authorize(request)
        data = await body(request) if await request.body() else {}
        if not isinstance(data,dict) or ('mode' in data and data['mode'] not in ('sim','real')):
            raise ProgramError('JOINT_MODE','轨迹录制模式无效。')
        async with rt.command_lock:
            rt.joint_trajectories.start(owner,data.get('mode'))
        return rt.joint_trajectories.state()

    @app.post('/api/joint-trajectories/stop')
    async def joint_trajectory_stop(request: Request):
        owner = authorize(request)
        async with rt.command_lock:
            rt.require_owner(owner)
            result = await rt.joint_trajectories.stop()
        return {'file': result, 'state': rt.joint_trajectories.state()}

    @app.post('/api/joint-trajectories/{ident}/rename')
    async def joint_trajectory_rename(ident: str, request: Request):
        owner = authorize(request)
        data = await body(request)
        if not isinstance(data, dict):
            raise HTTPException(400, '轨迹名称格式无效。')
        async with rt.command_lock:
            rt.require_owner(owner)
            return await asyncio.to_thread(rt.joint_trajectories.rename, rt.robot_id, ident, data.get('name'))

    @app.delete('/api/joint-trajectories/{ident}')
    async def joint_trajectory_delete(ident: str, request: Request):
        owner = authorize(request)
        async with rt.command_lock:
            rt.require_owner(owner)
            await asyncio.to_thread(rt.joint_trajectories.delete, rt.robot_id, ident)
        return {'deleted': ident}

    @app.get('/api/{folder}')
    async def files(folder):
        if folder not in ('examples','projects'):raise HTTPException(404)
        result=[]
        for p in sorted(file_folder(folder).glob('*.piper.json')):
            if p.is_symlink():continue
            try:
                data=json.loads(p.read_text());result.append({'file':p.name,'name':data.get('name',p.stem),'description':data.get('description',''),'level':data.get('level',1),'duration':data.get('duration'),'props':data.get('props',[]),'preview':data.get('preview')})
            except (ValueError,OSError):continue
        return result
    @app.get('/api/{folder}/{name}')
    async def get_file(folder,name):
        if folder not in ('examples','projects'):raise HTTPException(404)
        path=safe_path(folder,name)
        if not path.exists():raise HTTPException(404,'文件不存在')
        check_model(json.loads(path.read_text()))
        return FileResponse(path,media_type='application/json')
    @app.post('/api/{folder}/{name}')
    async def save_file(folder,name,request:Request):
        authorize(request)
        if folder not in ('examples','projects'):raise HTTPException(404)
        data=await body(request)
        check_model(data)
        validate_project(without_pose_images(data) if isinstance(data,dict) else data,rt.robot_id)
        path=safe_path(folder,name)
        path.parent.mkdir(parents=True,exist_ok=True)
        temp=path.with_name(path.name+'.'+secrets.token_hex(4)+'.tmp')
        temp.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')));temp.replace(path)
        return {'saved':path.name}
    @app.post('/api/export-python')
    async def export(request:Request):
        authorize(request);project=validate_project(await body(request),rt.robot_id)
        check_model(project)
        content=render_python(project)
        return PlainTextResponse(content,headers={'Content-Disposition':'attachment; filename="piper_program.py"'})
    @app.post('/api/export-python-standalone')
    async def export_standalone(request:Request):
        authorize(request);project=validate_project(await body(request),rt.robot_id)
        check_model(project)
        content=await asyncio.to_thread(render_standalone_python,project)
        return PlainTextResponse(content,headers={'Content-Disposition':'attachment; filename="piper_standalone.py"'})
    @app.post('/api/export-python-sdk')
    async def export_sdk(request:Request):
        authorize(request);project=validate_project(await body(request),rt.robot_id)
        check_model(project)
        content=await asyncio.to_thread(render_sdk_python,project)
        return PlainTextResponse(content,headers={
            'Content-Disposition':f'attachment; filename="{project.get("robot_id","piper")}_sdk.py"'})
    @app.websocket('/ws')
    async def websocket(ws:WebSocket):
        origin=ws.headers.get('origin');host=ws.headers.get('host')
        if origin and urlparse(origin).netloc!=host:await ws.close(code=1008);return
        access=os.getenv('PIPER_ACCESS_TOKEN')
        if access and not secrets.compare_digest(ws.query_params.get('access',''),access):await ws.close(code=1008);return
        await ws.accept();client=secrets.token_hex(8);token=await rt.attach(ws,client)
        await ws.send_json({'type':'welcome','client':client,'owner':rt.owner,'session':token})
        jobs=set()
        async def sender():
            while client in rt.clients:
                item=rt.clients[client]
                await item['ready'].wait()
                item['ready'].clear()
                if item['overflow']:await ws.close(code=1013);return
                while not item['queue'].empty():await asyncio.wait_for(ws.send_json(item['queue'].get_nowait()),.2)
                updates=item.setdefault('replaceable',{}).copy();item['replaceable'].clear()
                for event in updates.values():await asyncio.wait_for(ws.send_json(event),.2)
                if item['state'] is not None:
                    state=item['state'];item['state']=None;await asyncio.wait_for(ws.send_json(state),.2)
        async def handle(msg,intake_revision=None):
            try:
                if 'unlock_code' in msg and not allow_unlock_transport(ws.url.scheme,ws.client.host if ws.client else '',ws.headers.get('host','')):
                    raise ProgramError('PIN_TRANSPORT','请在控制机 localhost 或 HTTPS 网页输入解锁码。')
                await rt.command(client,msg,intake_revision=intake_revision)
            except ProgramError as e:
                if client in rt.clients:
                    if msg.get('type')=='tcp_drag':
                        rt.enqueue(rt.clients[client],{'type':'tcp_drag_result','drag_id':msg.get('drag_id'),'error':e.msg})
                    elif str(msg.get('type','')).startswith(('target_','plan_')):
                        rt.enqueue(rt.clients[client],{'type':'target_error','code':e.code,'msg':e.msg,'target_id':msg.get('target_id'),'seq':msg.get('seq')})
                    else:rt.enqueue(rt.clients[client],e.payload())
            except Exception as e:
                if client in rt.clients:
                    if msg.get('type')=='tcp_drag':
                        rt.enqueue(rt.clients[client],{'type':'tcp_drag_result','drag_id':msg.get('drag_id'),'error':f'拖动失败：{e}'})
                    else:rt.enqueue(rt.clients[client],ProgramError('BAD_MESSAGE',f'操作失败：{type(e).__name__}: {e}').payload())
        send_task=asyncio.create_task(sender())
        try:
            while True:
                raw=await ws.receive_text()
                if len(raw)>1_600_000:await ws.close(code=1009);break
                try:msg=json.loads(raw,parse_constant=lambda x:(_ for _ in ()).throw(ValueError()))
                except ValueError:await ws.close(code=1008);break
                if not isinstance(msg,dict):await ws.close(code=1008);break
                if msg.get('type') in ('heartbeat','estop','stop','motion_lock','motion_unlock','pause','resume','step','estop_clear','takeover','robot_select','target_begin','target_update','target_joints','target_elbow','target_clear','tcp_drag','tcp_drag_end','sdk_speed','gripper_move'):await handle(msg)
                elif len(jobs)<4:
                    kind = msg.get('type')
                    gated = (
                        kind in ('disable','return_zero')
                        or (kind=='joint_trajectory_play' and msg.get('mode','real')=='real')
                        or (msg.get('mode')=='real' and kind in ('run','plan_execute','gripper_execute'))
                    )
                    revision=rt.motion_lock.revision if gated else None
                    task=asyncio.create_task(handle(msg,revision));jobs.add(task);task.add_done_callback(jobs.discard)
                else:rt.enqueue(rt.clients[client],ProgramError('BUSY','操作处理中，请稍后。').payload())
        except (WebSocketDisconnect,RuntimeError):pass
        finally:
            await rt.detach(client);send_task.cancel()
            for job in jobs:job.cancel()
            await asyncio.gather(send_task,*jobs,return_exceptions=True)
    web_assets = ROOT / 'frontend/web-assets'
    if (web_assets / 'manifest.json').is_file():
        app.mount('/web-assets', StaticFiles(directory=web_assets), name='web-assets')
    app.mount('/previews',StaticFiles(directory=ROOT/'examples'),name='previews')
    if (ROOT/'frontend/dist').exists():app.mount('/',StaticFiles(directory=ROOT/'frontend/dist',html=True),name='frontend')
    return app

app=create_app()

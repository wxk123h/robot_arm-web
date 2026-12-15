#!/usr/bin/env python3
"""Read and configure project-local CAN bindings; no commands are sent on CAN."""
import argparse
import copy
import fcntl
import json
import os
from pathlib import Path
import re
import shlex
import subprocess
import sys
import tempfile
import time
from contextlib import contextmanager

ROOT=Path(__file__).resolve().parents[1]
ROBOTS=('piper','piper_x','nero','midi')
MATCH_FIELDS=('device_path','dev_id','dev_port','phys_port_name','serial','vendor_id','product_id','usb_interface')
NAME=re.compile(r'[A-Za-z][A-Za-z0-9_-]{0,14}\Z')
RULE_VALUE=re.compile(r'[A-Za-z0-9_.:/@+\-]+\Z')
USB_POSITION = re.compile(r'/([0-9]+-[0-9]+(?:\.[0-9]+)*:[0-9]+\.[0-9]+)(?:/|$)')

class CanError(Exception):pass

def run_command(command):
    try:
        return subprocess.run(command,check=True,text=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=20).stdout
    except FileNotFoundError as error:
        raise CanError(f'缺少命令 {command[0]}，请先安装 iproute2 或对应系统工具。') from error
    except subprocess.CalledProcessError as error:
        raise CanError(f'命令失败 {shlex.join(command)}\n{error.stderr.strip()}') from error
    except subprocess.TimeoutExpired as error:
        raise CanError(f'命令超时 {shlex.join(command)}') from error

def read_text(path):
    try:return path.read_text().strip()
    except OSError:return ''

def valid_name(value):
    if not isinstance(value,str) or not NAME.fullmatch(value):
        raise CanError('CAN 接口名需以英文字母开头，包含字母、数字、下划线或短横线，最多 15 字符。')
    return value

def default_config():
    return {'schema':1,'default_robot':'piper','robots':{
        robot:{'interface':'','bitrate':1000000,'hardware_profile':f'config/hardware/{robot}.json','match':{}}
        for robot in ROBOTS}}

def load_config(path):
    path=Path(path)
    if not path.exists():return default_config()
    try:config=json.loads(path.read_text())
    except (ValueError,OSError) as error:raise CanError(f'无法读取连接配置 {path}。') from error
    if not isinstance(config,dict) or config.get('schema')!=1 or config.get('default_robot') not in ROBOTS or not isinstance(config.get('robots'),dict):
        raise CanError('connections.json 格式错误，请保留 schema=1、default_robot 和 robots 对象。')
    if set(config['robots'])=={'piper','nero','midi'}:
        config['robots']['piper_x']={'interface':'','bitrate':1000000,'hardware_profile':'config/hardware/piper_x.json','match':{}}
    if set(config['robots'])!=set(ROBOTS):raise CanError('robots 需完整包含各支持机型的配置。')
    for robot,binding in config['robots'].items():
        if robot not in ROBOTS or not isinstance(binding,dict):raise CanError('连接配置包含不支持的机械臂或绑定数据。')
        if not isinstance(binding.get('interface'),str):raise CanError('interface 需为字符串，未绑定时留空。')
        if binding['interface']:valid_name(binding['interface'])
        if type(binding.get('bitrate')) is not int or binding['bitrate']!=1000000:raise CanError('当前支持的机械臂的 CAN 比特率应为 1000000。')
        match=binding.get('match',{})
        if not isinstance(match,dict) or any(not isinstance(value,str) or any(ord(c)<32 for c in value) for value in match.values()):raise CanError('match 必须是无控制字符的字符串对象。')
    return config

@contextmanager
def config_lock(path):
    path=Path(path);path.parent.mkdir(parents=True,exist_ok=True)
    with path.with_suffix(path.suffix+'.lock').open('a') as handle:
        fcntl.flock(handle,fcntl.LOCK_EX)
        yield

def write_config(path,config):
    path=Path(path);path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile('w',encoding='utf-8',dir=path.parent,prefix=path.name+'.',delete=False) as handle:
        temporary=Path(handle.name)
        json.dump(config,handle,ensure_ascii=False,indent=2);handle.write('\n');handle.flush();os.fsync(handle.fileno())
    try:os.replace(temporary,path)
    finally:
        if temporary.exists():temporary.unlink()

def inventory(sysfs_root=Path('/sys'),runner=run_command):
    """Read hardware CAN nodes and iproute2 status; never elevate or mutate."""
    sysfs_root=Path(sysfs_root)
    try:links=json.loads(runner(['ip','-j','-d','link','show']))
    except (ValueError,TypeError) as error:raise CanError('ip -j -d link show 返回了无效 JSON。') from error
    by_name={link['ifname']:link for link in links}
    devices=[]
    for node in sorted((sysfs_root/'class/net').iterdir()):
        if read_text(node/'type')!='280':continue
        name=node.name;link=by_name.get(name,{})
        info=link.get('linkinfo',{}).get('info_data',{})
        match={}
        device_link=node/'device'
        if device_link.exists():
            device=device_link.resolve()
            try:match['device_path']='/'+str(device.relative_to(sysfs_root))
            except ValueError:raise CanError(f'{name} 的设备路径超出 sysfs，无法识别。')
            for key in ('dev_id','dev_port','phys_port_name'):
                value=read_text(node/key)
                if value:match[key]=value
            # USB serial/vendor/product must come from the same USB device.
            # An adapter without a serial must not inherit its hub's serial.
            for ancestor in (device,*device.parents):
                if not ancestor.is_relative_to(sysfs_root):break
                value=read_text(ancestor/'bInterfaceNumber')
                if value and 'usb_interface' not in match:match['usb_interface']=value
                vendor=read_text(ancestor/'idVendor');product=read_text(ancestor/'idProduct')
                if vendor and product:
                    match['vendor_id']=vendor;match['product_id']=product
                    serial=read_text(ancestor/'serial')
                    if serial:match['serial']=serial
                    break
            if 'vendor_id' not in match:
                serial=read_text(device/'serial')
                if serial:match['serial']=serial
        driver_path=device_link/'driver'
        driver=driver_path.resolve().name if driver_path.exists() else ''
        devices.append({'interface':name,'ifindex':link.get('ifindex'),'up':'UP' in link.get('flags',[]),
                        'bitrate':info.get('bittiming',{}).get('bitrate'),
                        'bus_state':info.get('state'),'driver':driver,'match':match})
    return devices

def print_inventory(devices):
    if not devices:
        print('没有检测到 CAN 接口。连接 USB-CAN 后重新运行 ./can_list.sh。')
        return
    print(f'检测到 {len(devices)} 个 CAN 接口。')
    for device in devices:
        identity = device['match']
        path = identity.get('device_path', '')
        usb = USB_POSITION.search(path)
        bitrate = device['bitrate']
        rate = f'{bitrate} bit/s' if bitrate is not None else '未报告（通常尚未配置）'
        status = '已启用（UP）' if device['up'] else '未启用（DOWN）'
        lines = [
            f'接口名：{device["interface"]}',
            f'  状态：{status}',
            f'  比特率：{rate}',
            f'  驱动：{device["driver"] or "未知"}',
        ]
        if device['up'] and device['bus_state']:
            lines.append(f'  总线状态：{device["bus_state"]}')
        if usb:
            lines.append(f'  USB 位置：{usb[1]}')
        else:
            lines.append(f'  设备位置：{path or "未识别到物理设备"}')
        lines.append(f'  适配器序列号：{identity.get("serial", "未报告")}')
        for key, label in (('dev_port', '设备端口'), ('dev_id', '设备 ID'), ('phys_port_name', '物理端口名')):
            if key in identity:
                lines.append(f'  {label}：{identity[key]}')
        print()
        for line in lines:
            print(''.join(char if char.isprintable() else '?' for char in line))
    print('\n绑定时输入已确认设备的「接口名」。完整设备信息可用 ./can_list.sh --json 查看。')

def matches(device,match):
    return bool(match.get('device_path')) and all(device.get('match',{}).get(key)==value for key,value in match.items() if value)

def resolve_binding(config,robot,devices):
    if robot not in ROBOTS:raise CanError('未知机械臂型号。')
    binding=config['robots'].get(robot,{})
    name=binding.get('interface','');match=binding.get('match',{})
    if not name or not match.get('device_path'):
        raise CanError(f'{robot} 尚未绑定物理 CAN。先运行 can_list.sh，再运行 can_bind.sh。')
    valid_name(name)
    found=[device for device in devices if matches(device,match)]
    if len(found)!=1:raise CanError(f'{robot} 的物理 CAN 匹配到 {len(found)} 个设备，需要恰好 1 个；请检查插口和绑定记录。')
    device=found[0]
    for other,entry in config['robots'].items():
        if other!=robot and entry.get('interface') and (entry['interface']==name or matches(device,entry.get('match',{}))):
            raise CanError(f'{robot} 与 {other} 绑定发生冲突，请分别绑定不同的物理 CAN。')
    occupied=[entry for entry in devices if entry['interface']==name and entry['interface']!=device['interface']]
    if occupied:raise CanError(f'目标名称 {name} 已被另一 CAN 占用。')
    return {'robot_id':robot,'binding':binding,'device':device}

def rule_text(robot,binding):
    match=binding['match'];device_path=match['device_path']
    if not device_path.startswith('/devices/') or not RULE_VALUE.fullmatch(device_path):raise CanError('此设备路径无法安全生成 udev 规则。')
    pieces=['SUBSYSTEM=="net"','ACTION=="add"','ATTR{type}=="280"',f'DEVPATH=="{device_path}/net/*"']
    for key in ('dev_id','dev_port','phys_port_name'):
        value=match.get(key)
        if value:
            if not RULE_VALUE.fullmatch(value):raise CanError('通道属性无法安全写入 udev 规则。')
            pieces.append(f'ATTR{{{key}}}=="{value}"')
    for key,attribute in [('vendor_id','idVendor'),('product_id','idProduct'),('serial','serial')]:
        value=match.get(key)
        if value:
            if not re.fullmatch(r'[A-Za-z0-9_.:/@+ \-]+',value):
                raise CanError('USB 身份包含规则通配字符，无法安全生成持久命名规则。')
            pieces.append(f'ATTRS{{{attribute}}}=="{value}"')
    pieces.append(f'NAME="{valid_name(binding["interface"])}"')
    return '# Generated by Piper Blocks can_bind.sh for '+robot+'\n# Matches this computer physical device path and CAN channel.\n'+', '.join(pieces)+'\n'

def bind_device(path,robot,source,name,devices,install_udev=False,runner=run_command):
    valid_name(source);valid_name(name)
    found=[device for device in devices if device['interface']==source]
    if len(found)!=1:raise CanError(f'没有找到 CAN 接口 {source}。非 CAN 网络接口不能绑定。')
    device=found[0]
    if not device['match'].get('device_path'):raise CanError('接口没有物理设备身份，无法作为稳定硬件绑定。')
    if sum(matches(entry,device['match']) for entry in devices)!=1:raise CanError('设备通道身份不唯一，拒绝绑定；请使用可区分通道的适配器或单独 USB 插口。')
    with config_lock(path):
        config=load_config(path)
        old=config['robots'].get(robot,{})
        config['robots'][robot]={**old,'interface':name,'bitrate':1000000,
            'hardware_profile':old.get('hardware_profile',f'config/hardware/{robot}.json'),'match':device['match'].copy()}
        resolve_binding(config,robot,devices)
        rule=rule_text(robot,config['robots'][robot])
        rule_path=Path(path).parent/'can'/f'80-robot-can-{robot}.rules'
        rule_path.parent.mkdir(parents=True,exist_ok=True)
        rule_path.write_text(rule)
        write_config(path,config)
        if install_udev:
            install_rule(rule_path,robot,runner)
    return {'robot_id':robot,'binding':config['robots'][robot],'rule':str(rule_path),'udev_installed':install_udev}

def install_rule(rule_path,robot,runner=run_command,rules_dir=Path('/etc/udev/rules.d')):
    target=Path(rules_dir)/rule_path.name
    if target.exists():
        previous=target.read_text()
        if not previous.startswith('# Generated by Piper Blocks can_bind.sh for '+robot+'\n'):
            raise CanError(f'{target} 已存在且由其他工具维护，拒绝覆盖。')
        if previous==rule_path.read_text():return
        backup=rule_path.parent/(rule_path.name+'.before-'+time.strftime('%Y%m%d-%H%M%S'))
        backup.write_text(previous)
    prefix=[] if os.geteuid()==0 else ['sudo']
    temporary=target.with_name('.'+target.name+f'.piper-blocks-{os.getpid()}.tmp')
    runner([*prefix,'install','-m','0644',str(rule_path),str(temporary)])
    runner([*prefix,'mv','-f','--',str(temporary),str(target)])
    runner([*prefix,'udevadm','control','--reload-rules'])

def up_plan(resolved):
    device=resolved['device'];binding=resolved['binding'];name=device['interface'];desired=binding['interface']
    if device['up']:
        if device['bus_state'] in ('BUS-OFF','ERROR-PASSIVE','ERROR-WARNING','STOPPED'):
            raise CanError(f'{name} 已 UP，但 CAN 状态为 {device["bus_state"]}，请检查线路和终端电阻。')
        if name!=desired or device['bitrate']!=binding['bitrate']:
            raise CanError(f'{name} 已 UP，且名称或比特率与绑定不一致。请先停止使用该接口的程序并人工关闭此接口，再重试。')
        return []
    commands=[]
    if name!=desired:
        commands.append(['ip','link','set','dev',name,'name',desired])
    commands.append(['ip','link','set','dev',desired,'type','can','bitrate',str(binding['bitrate'])])
    commands.append(['ip','link','set','dev',desired,'up'])
    return commands

def activate(path,robot,apply=False,devices=None,runner=run_command):
    with config_lock(path):
        resolved=resolve_binding(load_config(path),robot,inventory(runner=runner) if devices is None else devices)
        commands=up_plan(resolved)
        if apply:
            prefix=[] if os.geteuid()==0 else ['sudo']
            for command in commands:runner([*prefix,*command])
            if devices is None:
                current=resolve_binding(load_config(path),robot,inventory(runner=runner))
                if current['device']['interface']!=current['binding']['interface'] or not current['device']['up'] or current['device']['bitrate']!=current['binding']['bitrate']:
                    raise CanError('接口配置后的读回结果与绑定不一致，请运行 can_check.sh 检查。')
    return {'robot_id':robot,'apply':apply,'commands':commands,'resolved':resolved}

def check_binding(config,robot,devices):
    resolved=resolve_binding(config,robot,devices);device=resolved['device'];binding=resolved['binding'];issues=[]
    if device['interface']!=binding['interface']:issues.append(f'接口名是 {device["interface"]}，配置要求 {binding["interface"]}')
    if not device['up']:issues.append('接口处于 DOWN')
    if device['bitrate']!=binding['bitrate']:issues.append(f'比特率是 {device["bitrate"]}，配置要求 {binding["bitrate"]}')
    if device['bus_state'] in ('BUS-OFF','ERROR-PASSIVE','ERROR-WARNING','STOPPED'):issues.append(f'CAN 状态为 {device["bus_state"]}')
    return {**resolved,'ok':not issues,'issues':issues}

def main(argv=None):
    parser=argparse.ArgumentParser(description='PiPER / PiPER X / NERO / MIDI 的 CAN 识别、绑定、启动与检查')
    sub=parser.add_subparsers(dest='command',required=True)
    for command in ('list','bind','up','check'):
        entry=sub.add_parser(command)
        entry.add_argument('--config',type=Path,default=ROOT/'config/connections.json')
        entry.add_argument('--json',action='store_true')
        if command!='list':entry.add_argument('--robot',choices=ROBOTS,required=True)
        if command=='bind':
            entry.add_argument('--device',required=True);entry.add_argument('--name')
            entry.add_argument('--install-udev',action='store_true',help='安装本机械臂规则到 /etc 并重载规则；不触发设备')
        if command=='up':entry.add_argument('--apply',action='store_true',help='执行计划；默认只显示命令')
    args=parser.parse_args(argv)
    try:
        if args.command=='list':
            devices=inventory()
            if args.json:print(json.dumps(devices,ensure_ascii=False,indent=2))
            else:print_inventory(devices)
        elif args.command=='bind':
            result=bind_device(args.config,args.robot,args.device,args.name or 'can_'+args.robot,inventory(),args.install_udev)
            if args.json:print(json.dumps(result,ensure_ascii=False,indent=2))
            else:
                print(f'已保存 {args.robot} → {result["binding"]["interface"]}，配置文件 {args.config}')
                print(f'物理接口未修改。生成规则 {result["rule"]}')
                if result['udev_installed']:print('udev 规则已安装并重载；下次重新插入或重启时命名生效。')
        elif args.command=='up':
            result=activate(args.config,args.robot,args.apply)
            if args.json:print(json.dumps(result,ensure_ascii=False,indent=2))
            elif not result['commands']:print('接口名称、UP 状态和比特率已符合绑定配置。')
            else:
                print('已执行接口配置。' if args.apply else '预览接口配置，添加 --apply 才会执行。')
                for command in result['commands']:print(shlex.join(command))
        else:
            result=check_binding(load_config(args.config),args.robot,inventory())
            if args.json:print(json.dumps(result,ensure_ascii=False,indent=2))
            elif result['ok']:print(f'{args.robot} → {result["device"]["interface"]}，UP / 1000000 bit/s，物理身份匹配。')
            else:
                for issue in result['issues']:print(issue)
                print(f'先预览 ./can_up.sh --robot {args.robot}，确认后添加 --apply。')
            return 0 if result['ok'] else 1
    except (CanError,OSError) as error:
        print(str(error),file=sys.stderr);return 1
    return 0

if __name__=='__main__':sys.exit(main())

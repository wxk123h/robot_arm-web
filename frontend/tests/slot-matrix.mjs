import {chromium} from 'playwright';
import {createServer} from 'vite';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const frontend=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const root=path.dirname(frontend),output=path.join(root,'reports/blockly-slot-matrix.json');
const executable=process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const hash=async file=>crypto.createHash('sha256').update(await fs.readFile(path.join(frontend,'src',file))).digest('hex');
const sourceBefore={blocks:await hash('blocks.ts'),editable_inputs:await hash('editable_inputs.ts')};
// Deliberately ignore product Vite proxy configuration. No request reaches port 8000.
const server=await createServer({configFile:false,root:frontend,cacheDir:path.join(root,'.slot-matrix-vite-cache'),logLevel:'error',server:{host:'127.0.0.1',port:8027,strictPort:true,hmr:false}});
let browser,report;const errors=[],external=[];
try{
 await server.listen();const base='http://127.0.0.1:8027';
 browser=await chromium.launch({headless:true,executablePath:executable,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1320,height:900}});page.setDefaultTimeout(180000);
 page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.text().startsWith('MATRIX_'))console.log(m.text());});
 page.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:'))external.push(r.url());});
 const files=(await fs.readdir(path.join(root,'examples'))).filter(f=>f.endsWith('.piper.json')).sort();
 const projects=await Promise.all(files.map(async file=>({file,project:JSON.parse(await fs.readFile(path.join(root,'examples',file),'utf8'))})));
 await page.goto(base+'/tests/slot-matrix.html');await page.waitForFunction(()=>window.slotMatrix?.ready);
 report=await page.evaluate(projects=>window.slotMatrix.run(projects),projects);
 report.browser=await browser.version();report.page_errors=errors;report.external_requests=external;
 report.source_before=sourceBefore;report.source_after={blocks:await hash('blocks.ts'),editable_inputs:await hash('editable_inputs.ts')};
 report.source_changed_during_run=JSON.stringify(report.source_before)!==JSON.stringify(report.source_after);
 report.pass=report.pass&&!errors.length&&!external.length&&!report.source_changed_during_run;
 console.log(JSON.stringify({counts:report.counts,pass:report.pass,source_changed_during_run:report.source_changed_during_run,page_errors:errors},null,2));
 if(!report.pass)process.exitCode=1;
}catch(error){report={...report,fatal:String(error),stack:error.stack,page_errors:errors,external_requests:external};console.error(error);process.exitCode=1;}
finally{await fs.mkdir(path.dirname(output),{recursive:true});await fs.writeFile(output,JSON.stringify(report,null,2)+'\n');if(browser)await browser.close();await server.close();}

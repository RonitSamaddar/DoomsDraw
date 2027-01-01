// How much may run at once, from parallel.json and the memory free right now.
// See the current answer: node tools/parallel.mjs
import fs from 'node:fs';import os from 'node:os';import {execFileSync} from 'node:child_process';import {pathToFileURL} from 'node:url';
export const CONFIG=JSON.parse(fs.readFileSync(new URL('./parallel.json',import.meta.url),'utf8'));
export function freeGB(){let ram=os.freemem()/2**30,reserve=Infinity;       // reserve: what Windows still lets programs claim
  if(process.platform==='win32')try{reserve=+execFileSync('powershell',['-NoProfile','-Command','(Get-CimInstance Win32_OperatingSystem).FreeVirtualMemory'],{encoding:'utf8',timeout:6000})/2**20}catch{}
  return{ram,reserve}}
export function choose({ram,reserve},c=CONFIG){const low=Math.min(ram,reserve),mode=low<c.stopBelowGB?'stop':low<c.lightBelowGB?'light':'normal';return{mode,low,...(mode==='stop'?{}:c[mode])}}
export const settings=()=>choose(freeGB());
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(settings());

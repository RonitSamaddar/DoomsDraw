// Runs every test within the limits in parallel.json: npm test
import {spawn} from 'node:child_process';import {settings} from './parallel.mjs';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function room(what){for(let i=0;i<10;i++){const s=settings();if(s.mode!=='stop'){console.log(`${what}: ${s.mode} settings, ${s.low.toFixed(1)} GB free`);return s}console.log(`Only ${s.low.toFixed(1)} GB of memory free. Waiting; close some apps to continue.`);await wait(30000)}
  console.log('Stopped: not enough free memory to test reliably.');process.exit(1)}
const run=(file,env={})=>new Promise(ok=>spawn(process.execPath,[file],{stdio:'inherit',env:{...process.env,...env}}).on('exit',c=>ok(c===0)));
let good=true;
let s=await room('Rules');good=await run('tests/scoring.test.mjs')&&good;good=await run('tests/rules.test.mjs',{SIM_WORKERS:s.simWorkers})&&good;
s=await room('Browser');const FIRST='4,5,6,6b,7',g=s.browserGroups;              // the second group takes every other test, including new ones
const parts=g.length>1?[{ONLY:FIRST+',10',MAX:g[0],P:4200},{SKIP:FIRST,MAX:g[1],P:4201}]:[{MAX:g[0],P:4200}];
good=(await Promise.all(parts.map(e=>run('tests/browser.test.mjs',e)))).every(Boolean)&&good;
console.log(good?'EVERY TEST PASSED':'SOME TESTS FAILED');process.exit(good?0:1);

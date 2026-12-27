import {launch} from './lib.mjs';import {serve} from './serve.mjs';
const s=await serve('app',4192),b=await launch(),p=await b.newPage({viewport:{width:1200,height:1040}});await p.goto('http://localhost:4192/manifest.webmanifest');
await p.setContent('<link rel=stylesheet href="http://localhost:4192/style.css"><body style="background:#888"><div id=g style="display:grid;grid-template-columns:repeat(3,390px);gap:6px"></div>');
await p.evaluate(async()=>{const m=await import('http://localhost:4192/js/scene.js');const g=document.getElementById('g');const d=document.createElement('div');d.style.cssText='width:390px;height:200px;position:absolute;left:0;top:900px';document.body.append(d);
 for(let i=0;i<13;i++){m.mount(d,i,['#5A2065','#1B0A20',m.ACCENT[i]]);const im=new Image(390,200);im.src=m.snap(30);g.append(im)}});
await p.waitForTimeout(200);await p.screenshot({path:process.argv[2]});await b.close();s.close();

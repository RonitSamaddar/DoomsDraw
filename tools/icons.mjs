// Draws the app icon from the game's own fighter. To try other heroes: node tools/icons.mjs <folder> 5,0,1,21,16,58
import {launch} from './lib.mjs';import {serve} from './serve.mjs';import {fileURLToPath} from 'node:url';
const out=process.argv[2]||'app/icons',picks=process.argv[3]?process.argv[3].split(',').map(Number):[5,0,1,21,16,58];
const s=await serve(fileURLToPath(new URL('../app/',import.meta.url)),4190),b=await launch(),p=await b.newPage({viewport:{width:512,height:512}});
await p.route('**/js/app.js',r=>r.fulfill({contentType:'text/javascript',body:''}));await p.goto('http://localhost:4190/');
for(const z of[180,192,512]){await p.setViewportSize({width:z,height:z});
 await p.evaluate(async([z,picks])=>{const{figure,burst}=await import('http://localhost:4190/js/art.js');document.body.innerHTML=`<style>*{margin:0;animation:none!important}.w{width:${z}px;height:${z}px;background:#5E1B26;position:relative;overflow:hidden}.w>*{position:absolute}.part{position:absolute;inset:0}.part canvas{position:absolute;width:100%;height:100%}[data-part="6"]{display:none}</style><div class="w"><svg viewBox="0 0 100 100" style="left:-18%;top:-18%;width:136%;height:136%"><path d="${burst(15,49,27,6)}" fill="#A9CDE8" stroke="#12131F" stroke-width="1.6"/></svg>${figure([...picks,0],{lit:'#FF5147'})}</div>`;const f=document.querySelector('.fighter');f.style.cssText='width:190%;height:auto;aspect-ratio:3/4;left:-35%;top:-18%';await f.ready},[z,picks]);
 await p.screenshot({path:`${out}/icon-${z}.png`})}
await b.close();s.close();

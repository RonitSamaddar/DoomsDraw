import {launch} from './lib.mjs';import fs from 'node:fs';
const[,,o,h,...f]=process.argv,b=await launch(),p=await b.newPage({viewport:{width:2400,height:+h}});
await p.setContent(`<body style="margin:0;background:#888"><div style="display:flex;gap:8px;width:max-content">${f.map(x=>`<img height=${h} src="data:image/png;base64,${fs.readFileSync(x,'base64')}">`).join('')}</div>`);
await (await p.$('div')).screenshot({path:o});await b.close();

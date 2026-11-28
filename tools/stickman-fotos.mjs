import fs from 'node:fs/promises';
const dir='projects/nutty-putty-hibrido/assets';
const url='https://upload.wikimedia.org/wikipedia/commons/7/73/Jaskinia_Nutty_Putty.jpg';
try {const r=await fetch(url,{headers:{'User-Agent':'NuttyPuttyEducationalProject/1.0'}});if(!r.ok||!r.headers.get('content-type')?.includes('image/'))throw Error(`HTTP ${r.status}`);await fs.writeFile(`${dir}/entrada.jpg`,Buffer.from(await r.arrayBuffer()));console.log('Foto baixada.');}catch(e){console.error('Não foi possível baixar a fotografia:',e.message,'\nBaixe manualmente pela página indicada no README.');process.exitCode=1;}

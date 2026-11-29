import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const dir=process.argv[2]||'projects/nutty-putty-hibrido-v2';
const manifest=JSON.parse(await fs.readFile(path.join(dir,'fontes.json'),'utf8'));
const assets=path.join(dir,'assets');await fs.mkdir(assets,{recursive:true});
const headers={'User-Agent':'GeradorVideos/2.0 (documentary educational media downloader)'};
const clean=s=>String(s||'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').trim();
let credits={};try{credits=JSON.parse(await fs.readFile(path.join(assets,'creditos.json'),'utf8'));}catch{}let failures=0;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const hash=(b,alg='sha1')=>createHash(alg).update(b).digest('hex');
const expectedMime=f=>f.endsWith('.svg')?'image/svg+xml':f.endsWith('.png')?'image/png':'image/jpeg';
function valid(b,m){return b.length>16&&b.length<=25*1024*1024&&(m==='image/jpeg'?b[0]===255&&b[1]===216:m==='image/png'?b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):/<svg(?:\\s|>)/i.test(b.toString('utf8',0,4096)));}
const saveCredits=async()=>{const tmp=path.join(assets,'creditos.json.tmp');await fs.writeFile(tmp,JSON.stringify(credits,null,2));await fs.rename(tmp,path.join(assets,'creditos.json'));};
const commonsDirect=title=>{const name=title.replaceAll(' ','_'),h=hash(name,'md5');return 'https://upload.wikimedia.org/wikipedia/commons/'+h[0]+'/'+h.slice(0,2)+'/'+encodeURIComponent(name);};
async function fetchComEspera(url,opts={}){for(let i=0;i<2;i++){try{const r=await fetch(url,{...opts,signal:AbortSignal.timeout(15000)});if(![429,503].includes(r.status)||i===1)return r;const retry=Number(r.headers.get('retry-after'));if(retry>10)return r;await pause(Math.max(2000,(retry||0)*1000));}catch(e){if(i===1)throw e;await pause(1000);}}}
async function download(urls,m){let last;for(const u of urls){try{const r=await fetch(u,{headers,signal:AbortSignal.timeout(18000)});if(!r.ok)throw Error('HTTP '+r.status);const bytes=Buffer.from(await r.arrayBuffer());if(!valid(bytes,m))throw Error('arquivo inválido');return bytes;}catch(e){last=e;console.warn('FONTE INDISPONÍVEL',u,e.message);}}throw last||Error('sem URL');}
for(const item of manifest){
 try{
 const key='assets/'+item.arquivo, file=path.join(assets,item.arquivo), mime=expectedMime(item.arquivo);
 const old=await fs.readFile(file).catch(()=>null);
 if(old&&valid(old,mime)&&credits[key]&&credits[key].fonte===item.fonte){console.log('CACHE',item.arquivo);continue;}
 if(item.diretoCommons||item.url){
  const urls=[...(item.urls||[]),...(item.url?[item.url]:[]),...(item.diretoCommons?[commonsDirect(item.titulo)]:[])];
  const recovered=old&&valid(old,mime)&&item.sha1&&hash(old)===item.sha1;
  const bytes=recovered?old:await download(urls,mime);
  if(!recovered){await fs.writeFile(file+'.part',bytes);await fs.rename(file+'.part',file);}
  credits[key]={autor:item.autor,licenca:item.licenca,licencaUrl:item.licencaUrl,fonte:item.fonte,rotulo:item.rotulo,alteracoes:'Exibição com enquadramento e zoom'};
  await saveCredits();console.log(recovered?'RECUPERADO':'OK',item.arquivo);continue;
 }
 await pause(500);
 const q=new URLSearchParams({action:'query',titles:'File:'+item.titulo,prop:'imageinfo',iiprop:'url|mime|extmetadata',format:'json',formatversion:'2'});
 const res=await fetchComEspera('https://commons.wikimedia.org/w/api.php?'+q,{headers,signal:AbortSignal.timeout(30000)});
 if(!res.ok)throw Error('API HTTP '+res.status);
 const info=(await res.json()).query?.pages?.[0]?.imageinfo?.[0];if(!info)throw Error('arquivo não encontrado');
 const m=info.extmetadata||{},license=clean(m.LicenseShortName?.value),author=clean(m.Artist?.value),licenseUrl=clean(m.LicenseUrl?.value);
 if(!/^(CC BY(?:-SA)? [1-4]\.[0-9](?: [\w -]+)?|CC0(?: 1.0)?|Public domain)$/i.test(license))throw Error('licença não aceita: '+license);
 if(!author&&!/public domain/i.test(license))throw Error('autor ausente');
 const expected=item.arquivo.endsWith('.svg')?'image/svg+xml':item.arquivo.endsWith('.png')?'image/png':'image/jpeg';
 if(info.mime!==expected)throw Error('MIME inesperado: '+info.mime);
 const image=await fetchComEspera(info.url,{headers,signal:AbortSignal.timeout(60000)});if(!image.ok||!image.headers.get('content-type')?.startsWith(expected))throw Error('download HTTP '+image.status);
 const bytes=Buffer.from(await image.arrayBuffer());if(!bytes.length||bytes.length>25*1024*1024)throw Error('tamanho inválido');
 await fs.writeFile(path.join(assets,item.arquivo),bytes);
 credits['assets/'+item.arquivo]={autor:author||'Domínio público',licenca:license,licencaUrl:licenseUrl,fonte:item.fonte,rotulo:item.rotulo,alteracoes:'Exibição com enquadramento e zoom'};
 await saveCredits();console.log('OK',item.arquivo);
 }catch(e){failures++;console.warn('FALLBACK',item.arquivo,e.message);}
}
await saveCredits();
console.log(Object.keys(credits).length+' imagens baixadas; '+failures+' indisponíveis. Confira créditos e condições antes de publicar.');
if(!Object.keys(credits).length)process.exitCode=1;

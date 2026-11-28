import fs from 'node:fs/promises';
import path from 'node:path';
const dir=process.argv[2]||'projects/nutty-putty-hibrido-v2';
const manifest=JSON.parse(await fs.readFile(path.join(dir,'fontes.json'),'utf8'));
const assets=path.join(dir,'assets');await fs.mkdir(assets,{recursive:true});
const headers={'User-Agent':'GeradorVideos/2.0 (documentary educational media downloader)'};
const clean=s=>String(s||'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').trim();
const credits={};let failures=0;
for(const item of manifest){
 try{
 if(item.url){
 const image=await fetch(item.url,{headers,signal:AbortSignal.timeout(30000)});
 if(!image.ok||!image.headers.get('content-type')?.startsWith('image/jpeg'))throw Error('HTTP '+image.status);
 const bytes=Buffer.from(await image.arrayBuffer());if(!bytes.length||bytes.length>25*1024*1024)throw Error('tamanho inválido');
 await fs.writeFile(path.join(assets,item.arquivo),bytes);
 credits['assets/'+item.arquivo]={autor:item.autor,licenca:item.licenca,fonte:item.fonte,rotulo:item.rotulo};
 console.log('OK (prévia; direitos pendentes)',item.arquivo);continue;
 }
 const q=new URLSearchParams({action:'query',titles:'File:'+item.titulo,prop:'imageinfo',iiprop:'url|mime|extmetadata',format:'json',formatversion:'2'});
 const res=await fetch('https://commons.wikimedia.org/w/api.php?'+q,{headers,signal:AbortSignal.timeout(30000)});
 if(!res.ok)throw Error('API HTTP '+res.status);
 const info=(await res.json()).query?.pages?.[0]?.imageinfo?.[0];if(!info)throw Error('arquivo não encontrado');
 const m=info.extmetadata||{},license=clean(m.LicenseShortName?.value),author=clean(m.Artist?.value),licenseUrl=clean(m.LicenseUrl?.value);
 if(!/^(CC BY(?:-SA)? [1-4]\.[0-9](?: [\w -]+)?|CC0(?: 1.0)?|Public domain)$/i.test(license))throw Error('licença não aceita: '+license);
 if(!author&&!/public domain/i.test(license))throw Error('autor ausente');
 const expected=item.arquivo.endsWith('.svg')?'image/svg+xml':'image/jpeg';
 if(info.mime!==expected)throw Error('MIME inesperado: '+info.mime);
 const image=await fetch(info.url,{headers,signal:AbortSignal.timeout(60000)});if(!image.ok||!image.headers.get('content-type')?.startsWith(expected))throw Error('download HTTP '+image.status);
 const bytes=Buffer.from(await image.arrayBuffer());if(!bytes.length||bytes.length>25*1024*1024)throw Error('tamanho inválido');
 await fs.writeFile(path.join(assets,item.arquivo),bytes);
 credits['assets/'+item.arquivo]={autor:author||'Domínio público',licenca:license,licencaUrl:licenseUrl,fonte:item.fonte,rotulo:item.rotulo,alteracoes:'Exibição com enquadramento e zoom'};
 console.log('OK',item.arquivo);
 }catch(e){failures++;console.warn('FALLBACK',item.arquivo,e.message);}
}
await fs.writeFile(path.join(assets,'creditos.json'),JSON.stringify(credits,null,2));
console.log(Object.keys(credits).length+' imagens baixadas; '+failures+' indisponíveis. Confira créditos e condições antes de publicar.');
if(!Object.keys(credits).length)process.exitCode=1;

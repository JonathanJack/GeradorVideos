// Documentários híbridos: prepara cada plano uma vez e codifica diretamente pelo FFmpeg.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import puppeteer from 'puppeteer-core';
import {startServer} from './serve.mjs';
import {acharNavegador} from './navegador.mjs';
import {prepararAudio} from './audio.mjs';
const raiz=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ler=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
function rodar(args,cwd){
 execFileSync('ffmpeg',['-y','-hide_banner','-loglevel','error',...args],{cwd,stdio:'inherit',windowsHide:true});
}
function argsCLI(args){
 const o={fps:30,hd:true};
 for(let i=0;i<args.length;i++){
  const a=args[i];
  if(a==='--720p')o.hd=true;
  else if(a==='--1080p')o.hd=false;
  else if(['--saida','--fps','--ate'].includes(a)){
   const v=args[++i];if(!v||v.startsWith('--'))throw Error('Falta valor para '+a);
   o[a.slice(2)]=a==='--saida'?v:Number(v);
  }else if(a.startsWith('--')||o.projeto)throw Error('Argumento inválido: '+a);
  else o.projeto=a;
 }
 if(!o.projeto||![24,30].includes(o.fps)||o.ate!==undefined&&(!Number.isFinite(o.ate)||o.ate<=0))throw Error('Uso: node tools/render-rapido.mjs projects/<nome> [--720p|--1080p] [--fps 24|30] [--ate S] [--saida arquivo.mp4]');
 return o;
}
export function montarPlanos(sb,planos,fps,limite){
 const jobs=[];let cursor=0;
 const final=Math.round(sb.duracao*fps);
 for(const [i,s] of sb.cenas.entries()){
  if(!Number.isFinite(s.inicio)||!Number.isFinite(s.fim)||s.fim<=s.inicio||Math.abs(Math.round(s.inicio*fps)-cursor)>2)throw Error('Linha do tempo inválida na cena '+(i+1));
  const end=i===sb.cenas.length-1?final:Math.round(s.fim*fps);
  const list=planos[i];if(!list?.length)throw Error('Cena sem mídia: '+(i+1));
  const length=end-cursor;if(length<=0)throw Error('Cena sem quadros: '+(i+1));
  for(const [j,p] of list.entries()){
   const start=cursor+Math.round(length*j/list.length), stop=cursor+Math.round(length*(j+1)/list.length);
   const n=Math.min(stop,limite)-start;if(n<=0)continue;
   jobs.push({i,j,p,n,completo:stop-start,entrada:j===0?(s.aberturaCapitulo? .28 : s.fadeInicioCapitulo||0):0,saida:j===list.length-1&&stop<=limite?(s.aberturaCapitulo? .22 : s.fadeFinalCapitulo||0):0});
  }
  cursor=end;
 }
 if(jobs.reduce((sum,j)=>sum+j.n,0)!==limite)throw Error('Duração dos planos não corresponde à linha do tempo.');
 return jobs;
}
function salvarData(file,data){
 const m=/^data:image\/(?:jpeg|png);base64,([A-Za-z0-9+/=]+)$/.exec(data||'');
 if(!m)throw Error('Imagem preparada inválida: '+file);
 fs.writeFileSync(file,Buffer.from(m[1],'base64'));
}
async function main(){
 const o=argsCLI(process.argv.slice(2)),pasta=path.resolve(raiz,o.projeto),rel=path.relative(raiz,pasta);
 if(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel))throw Error('Projeto fora do gerador.');
 const sb=ler(path.join(pasta,'storyboard.json'));
 if(sb.motor!=='stickman'||!sb.visualEstrito||!sb.visualCinema||!sb.cenas?.length||!(sb.duracao>0))throw Error('Use este modo apenas em documentários híbridos cinematográficos; para 3D, use tools/render.mjs.');
 const {fps}=o, W=o.hd?1280:1920,H=o.hd?720:1080;
 if(sb.formato?.largura*9!==sb.formato?.altura*16)throw Error('Modo rápido requer formato horizontal 16:9.');
 const total=Math.min(Math.round(sb.duracao*fps),Math.round((o.ate??sb.duracao)*fps));
 if(total<1)throw Error('Intervalo sem quadros.');
 const duracao=total/fps;
 const audio=prepararAudio(sb,pasta,{de:0,ate:duracao});
 if(!sb.audio||!audio.entradas.length||audio.avisos.length)throw Error('Narração ausente ou inválida.');
 execFileSync('ffmpeg',['-version'],{stdio:'ignore',windowsHide:true});
 const navegador=acharNavegador();if(!navegador)throw Error('Não encontrei Chrome ou Edge para preparar as imagens estáticas.');
 const saida=path.resolve(o.saida||path.join(pasta,'render','video-rapido-'+(o.hd?'720p':'1080p')+'.mp4'));
 if(path.extname(saida).toLowerCase()!=='.mp4')throw Error('Escolha saída .mp4.');
 fs.mkdirSync(path.dirname(saida),{recursive:true});
 const tmp=fs.mkdtempSync(path.join(path.dirname(saida),'.render-rapido-'));
 const inicio=Date.now();let jobs;
 try{
  const {server,port}=await startServer(0,'127.0.0.1');let browser;
  try{
   browser=await puppeteer.launch({executablePath:navegador,headless:true,args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],defaultViewport:{width:W,height:H}});
   const page=await browser.newPage();
   const origin='http://127.0.0.1:'+port;
   await page.goto(origin+'/package.json',{waitUntil:'load'});
   const base=origin+'/'+rel.split(path.sep).map(encodeURIComponent).join('/')+'/';
   const planos=await page.evaluate(async({base,sb})=>{
    const {prepararHibrido}=await import('/engine/stickman-hibrido.js');
    const url=f=>new URL(f.split('/').map(encodeURIComponent).join('/'),base).href;
    window.__rapido=await prepararHibrido(sb,url,{exportar:true});
    return window.__rapido.planos;
   },{base,sb});
   jobs=montarPlanos(sb,planos,fps,total);
   console.log('Preparando '+jobs.length+' planos estáticos; sem capturas quadro a quadro.');
   for(const [k,j] of jobs.entries()){
    const media=await page.evaluate(({i,j,W,H})=>window.__rapido.imagem(i,j,W,H),{i:j.i,j:j.j,W,H});
    salvarData(path.join(tmp,'base'+k+'.jpg'),media.base);
    if(media.overlay)salvarData(path.join(tmp,'overlay'+k+'.png'),media.overlay);
    if((k+1)%10===0||k+1===jobs.length)console.log('Planos preparados: '+(k+1)+'/'+jobs.length);
   }
  }finally{await browser?.close().catch(()=>{});server.close();}
  let frames=0;const threads=Math.max(1,Math.min(4,Number(process.env.RENDER_THREADS)||4));
  for(const [k,j] of jobs.entries()){
   const {p,n,completo}=j,overlay=p.tipo==='imagem';
   const files=['-framerate',String(fps),'-i','base'+k+'.jpg'];
   if(overlay)files.push('-framerate',String(fps),'-i','overlay'+k+'.png');
   const z=p.tipo==='imagem'&&!p.mapa?(p.movimento==='out'?'1.08-0.08*on/'+completo:'1+0.08*on/'+completo):'1';
   const fonte=z==='1'
    ? 'scale='+W+':'+H+',format=yuv420p,loop=loop=-1:size=1:start=0,setpts=N/('+fps+'*TB),setsar=1'
    : "zoompan=z='"+z+"':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d="+n+':s='+W+'x'+H+':fps='+fps+',setsar=1,format=yuv420p';
   let filtro='[0:v]'+fonte;
   if(overlay)filtro+='[base];[base][1:v]overlay=0:0:format=auto:repeatlast=1,format=yuv420p';
   const fi=Math.min(n,Math.round(j.entrada*fps)),fo=Math.min(n,Math.round(j.saida*fps));
   if(fi>0)filtro+=',fade=t=in:s=0:n='+fi+':color=0x090e17';
   if(fo>0)filtro+=',fade=t=out:s='+Math.max(0,n-fo)+':n='+fo+':color=0x090e17';
   filtro+='[v]';
   rodar([...files,'-filter_complex_threads','1','-filter_complex',filtro,'-map','[v]','-frames:v',String(n),'-an','-c:v','libx264','-preset','veryfast','-crf','20','-threads',String(threads),'-pix_fmt','yuv420p','-video_track_timescale','30000','seg'+k+'.mp4'],tmp);
   frames+=n;const decorrido=(Date.now()-inicio)/1000;
   console.log('Plano '+(k+1)+'/'+jobs.length+' | '+Math.round(frames/total*100)+'% | '+Math.round(decorrido)+'s decorridos');
   fs.rmSync(path.join(tmp,'base'+k+'.jpg'));if(overlay)fs.rmSync(path.join(tmp,'overlay'+k+'.png'));
  }
  fs.writeFileSync(path.join(tmp,'lista.txt'),jobs.map((_,k)=>"file 'seg"+k+".mp4'").join('\n')+'\n');
  const parcial=path.join(tmp,'final.mp4');
  rodar(['-f','concat','-safe','0','-i',path.join(tmp,'lista.txt'),...audio.entradas,...audio.opcoes,'-c:v','copy','-t',String(duracao),'-movflags','+faststart',parcial],raiz);
  const probe=execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_type,width,height,nb_frames,duration','-of','json',parcial],{encoding:'utf8',windowsHide:true});
  const streams=JSON.parse(probe).streams||[],v=streams.find(s=>s.codec_type==='video');
  if(!v||v.width!==W||v.height!==H||Number(v.nb_frames)!==total||!streams.some(s=>s.codec_type==='audio'))throw Error('Validação final falhou: resolução, quadros ou áudio incorretos.');
  fs.renameSync(parcial,saida);
  console.log('Pronto: '+saida+' | '+W+'x'+H+' | '+fps+' fps | '+duracao.toFixed(2)+'s | '+Math.round((Date.now()-inicio)/1000)+'s de processamento.');
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(e=>{console.error('Erro no render rápido:',e.message);process.exitCode=1;});

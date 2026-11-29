// Une os capítulos existentes com aberturas faladas e meio segundo exato de silêncio.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {capitulos} from './cavernas-capitulos.mjs';
import {duracaoAudio} from './voz/gerar.mjs';
import {anexarFinalizacao} from './fim-ilustrado-finalizacao.mjs';
const out=path.resolve('projects/acidentes-cavernas');fs.mkdirSync(out,{recursive:true});
const fps=30, pausaFrames=Math.round(.5*fps), segundos=f=>f/fps;
const read=(root,f)=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
const sources=capitulos.map(cap=>{
 const root=path.resolve('projects',cap.slug),sb=read(root,'storyboard.json'),voz=read(root,'voz.json');
 if(cap.slug==='nutty-putty-hibrido-v2'&&voz.palavras>600)throw Error('Nutty Putty ainda usa a narração antiga.');
 const audio=sb.audio&&path.join(root,sb.audio);
 if(!audio||!fs.existsSync(audio)||Math.abs(sb.duracao-voz.duracao)>.1||!(duracaoAudio(audio)>0))throw Error('Narração não alinhada ou inválida: '+cap.slug);
 if(Math.abs(sb.cenas.at(-1).fim-sb.duracao)>.1)throw Error('Última cena não alinhada: '+cap.slug);
 const introRoot=path.join(out,'aberturas',cap.slug);
 let intro, introAudio, introDur;
 try{intro=read(introRoot,'voz.json');introAudio=path.join(introRoot,intro.audio);introDur=duracaoAudio(introAudio);if(!(introDur>0)||fs.readFileSync(path.join(introRoot,'narracao.txt'),'utf8').trim()!==cap.fala)throw Error('abertura inválida');}
 catch{throw Error('Abertura ausente: '+cap.slug+'. Rode node tools/cavernas-aberturas.mjs primeiro.');}
 let local={};try{local=read(root,'assets/creditos.json')}catch{}
 // Apenas imagens aprovadas/referenciadas no storyboard. Não incluir PNGs excluídos por incorreções históricas.
 const fallbackCapitulo=[...new Set(sb.cenas.flatMap(c=>{
  const a=c.hibrido;if(!a)return [];
  return [...(a.alternativas||[]),a.arte,...(a.planos||[]).flatMap(p=>[p.ilustracao,p.arte])];
 }).filter(f=>typeof f==='string'&&/\.(png|jpe?g|webp)$/i.test(f)&&fs.existsSync(path.join(root,f))&&fs.statSync(path.join(root,f)).size>0))];
 if(!fallbackCapitulo.length)throw Error('Nenhuma ilustração disponível no capítulo '+cap.slug+'. Restaure os PNGs antes de montar.');
 return {cap,sb,audio,introAudio,introFrames:Math.ceil((introDur+.25)*fps),local,fallbackCapitulo};
});
const fixedFrames=sources.reduce((n,x)=>n+x.introFrames,0)+(sources.length-1)*pausaFrames;
const body=sources.reduce((n,x)=>n+x.sb.duracao,0), bruto=body+segundos(fixedFrames);
const factor=bruto>=630&&bruto<=650?1:body/(640-segundos(fixedFrames));
if(!Number.isFinite(factor)||factor<.85||factor>1.15)throw Error('Duração bruta '+bruto.toFixed(1)+'s; ajuste o roteiro antes de alterar demais a velocidade da voz.');
const inputs=[],filters=[],labels=[],cenas=[],credits={};let offset=0;
const normal='aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,asetpts=N/SR/TB';
function segment(audio, duration, speed=1){
 const i=inputs.length/2, label='a'+labels.length;inputs.push('-i',audio);
 filters.push('['+i+':a]'+normal+(speed!==1?',atempo='+speed:'')+',apad,atrim=end_sample='+Math.round(duration*48000)+',asetpts=N/SR/TB['+label+']');
 labels.push('['+label+']');
}
function silence(){
 const label='a'+labels.length;filters.push('anullsrc=r=48000:cl=stereo,atrim=end_sample='+Math.round(segundos(pausaFrames)*48000)+','+normal+'['+label+']');labels.push('['+label+']');
 cenas.push({inicio:segundos(offset),fim:segundos(offset+pausaFrames),pausaCapitulo:true});offset+=pausaFrames;
}
for(const [i,x] of sources.entries()){
 const {cap,sb,local}=x;
 if(i) silence();
 segment(x.introAudio,segundos(x.introFrames));
 cenas.push({inicio:segundos(offset),fim:segundos(offset+x.introFrames),aberturaCapitulo:{numero:i+1,titulo:cap.titulo,pessoa:cap.pessoa,local:cap.local,ano:cap.ano}});
 offset+=x.introFrames;
 const bodyFrames=Math.round(sb.duracao/factor*fps);
 segment(x.audio,segundos(bodyFrames),factor);
 const rel=f=>f?'../'+cap.slug+'/'+f:undefined;
 for(const [f,v] of Object.entries(local))credits[rel(f)]=v;
 for(const [j,c0] of sb.cenas.entries()){
  const c=structuredClone(c0);c.inicio=segundos(offset)+c0.inicio/factor;c.fim=segundos(offset)+c0.fim/factor;
  if(j===0){c.inicio=segundos(offset);c.fadeInicioCapitulo=.3;}
  if(j===sb.cenas.length-1){c.fim=segundos(offset+bodyFrames);c.fadeFinalCapitulo=.35;}
  c.tituloCapitulo=sb.titulo;c.slugCapitulo=cap.slug;const a=c.hibrido;
  if(a){for(const k of ['arte','foto'])if(a[k])a[k]=rel(a[k]);a.alternativas=(a.alternativas||[]).map(rel);a.fallbackCapitulo=x.fallbackCapitulo.map(rel);for(const p of a.planos||[])for(const k of ['arte','documento','ilustracao'])if(p[k])p[k]=rel(p[k]);}
  cenas.push(c);
 }
 offset+=bodyFrames;
}
if(fs.existsSync('assets/fim-ilustrado/finalizacao.png'))offset=anexarFinalizacao(out,cenas,offset,segment,fps);
filters.push(labels.join('')+'concat=n='+labels.length+':v=0:a=1[final]');
const duration=segundos(offset);
const tmp=path.join(out,'narracao-temporaria.mp3');
execFileSync('ffmpeg',['-y','-v','error',...inputs,'-filter_complex',filters.join(';'),'-map','[final]','-c:a','libmp3lame','-b:a','192k',tmp],{stdio:'inherit'});
fs.renameSync(tmp,path.join(out,'narracao.mp3'));
fs.writeFileSync(path.join(out,'creditos.json'),JSON.stringify(credits,null,2));
fs.writeFileSync(path.join(out,'storyboard.json'),JSON.stringify({versao:4,motor:'stickman',titulo:'ACIDENTES EM CAVERNAS',formato:{largura:1920,altura:1080,fps},duracao:duration,audio:'narracao.mp3',legendas:{ativo:false},visualEstrito:true,visualCinema:true,fontesVisuais:'creditos.json',cenas},null,2));
console.log('Vídeo unificado: '+duration.toFixed(2)+' segundos; fator de voz '+factor.toFixed(3)+'; 3 pausas de 0,5 segundo.');

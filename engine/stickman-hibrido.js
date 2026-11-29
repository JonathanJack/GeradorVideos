import {quadroIlustrado} from './stickman-quadro.js';
function quadroCapitulo(c,s,t,W,H){
 c.save();c.scale(W/1920,H/1080);
 c.fillStyle='#090e17';c.fillRect(0,0,1920,1080);
 if(s.aberturaCapitulo){
  const a=s.aberturaCapitulo,elapsed=t-s.inicio,left=s.fim-t;
  c.globalAlpha=Math.max(0,Math.min(1,elapsed/.28,left/.22));
  const g=c.createRadialGradient(960,470,30,960,470,1050);g.addColorStop(0,'#222b3a');g.addColorStop(1,'#090e17');c.fillStyle=g;c.fillRect(0,0,1920,1080);
  c.textAlign='center';c.fillStyle='#b6a17b';c.font='28px Arial';c.fillText('CAPÍTULO '+['I','II','III','IV'][a.numero-1],960,325);
  c.fillStyle='#e5c58b';c.font='bold 100px Georgia';c.fillText(a.titulo,960,465,1710);
  c.strokeStyle='#937747';c.lineWidth=2;c.beginPath();c.moveTo(590,515);c.lineTo(1330,515);c.stroke();
  c.fillStyle='#f4efe4';c.font='46px Georgia';c.fillText(a.pessoa,960,602,1700);
  c.fillStyle='#c8c8c8';c.font='30px Arial';c.fillText(a.local+' — '+a.ano,960,680,1700);
 }
 c.restore();return true;
}
function fadeCapitulo(c,s,t){const a=Math.max(s.fadeInicioCapitulo?1-(t-s.inicio)/s.fadeInicioCapitulo:0,s.fadeFinalCapitulo?1-(s.fim-t)/s.fadeFinalCapitulo:0);if(a>0){c.fillStyle='rgba(9,14,23,'+Math.min(1,a)+')';c.fillRect(0,0,1920,1080);}}

function selecionarFallback(a,pool,used,available) {
 const local=[...(a.alternativas||[]),...(a.planos||[a]).flatMap(p=>[p.ilustracao,p.arte]),a.arte].filter(f=>available(f));
 const candidates=[...new Set([...local,...pool.filter(f=>available(f))])];
 return local.find(f=>!used.has(f))||candidates.find(f=>!used.has(f))||local[0]||candidates[0];
}

function cabecalhoCinema(c,s,sb,photo,credit){const g=c.createLinearGradient(0,0,0,156);g.addColorStop(0,'rgba(9,17,34,.95)');g.addColorStop(1,'rgba(9,17,34,0)');c.fillStyle=g;c.fillRect(0,0,1920,156);c.textAlign='center';c.font='bold 47px Georgia';c.fillStyle='#fff0cc';c.shadowColor='#000';c.shadowBlur=8;c.fillText(s.tituloCapitulo||sb.titulo,960,65,1740);c.shadowBlur=0;c.strokeStyle='#d3a85b';c.lineWidth=2;c.beginPath();c.moveTo(170,83);c.lineTo(1750,83);c.stroke();c.font='19px Arial';c.fillStyle='#fff';if(photo)c.fillText((credit?.autor||'')+' • '+(credit?.licenca||'')+(credit?.rotulo?' • '+credit.rotulo:''),960,111,1740);}

export async function prepararHibrido(sb,url,{exportar=false}={}){
 const cache=new Map();
 const files=[...new Set(sb.cenas.flatMap(s=>{const a=s.hibrido;return a?[a.arte,a.foto,...(a.alternativas||[]),...(a.fallbackCapitulo||[]),...(a.planos||[]).flatMap(p=>[p.arte,p.documento,p.ilustracao])]:[]}).filter(Boolean))];
 await Promise.all(files.map(f=>new Promise(resolve=>{const im=new Image();im.onload=()=>{cache.set(f,im);console.info('[VISUAL] OK',f);resolve()};im.onerror=()=>{console.warn('[VISUAL] AUSENTE',f,url(f));resolve()};im.src=url(f)})));
 let credits={};if(sb.fontesVisuais){try{const r=await fetch(url(sb.fontesVisuais));if(r.ok)credits=await r.json();}catch{}}
 // Strict projects resolve the full timeline once, so seeking never changes image selection.
 const resolved=new Map();
 if(sb.visualEstrito){
  const used=new Set(), available=(f,doc=false)=>f&&cache.has(f)&&(!doc||!!credits[f]);
  const grupos=new Map();
  const group=s=>s.slugCapitulo||s.tituloCapitulo||sb.titulo;
  for(const s of sb.cenas){
   const a=s.hibrido;if(!a)continue;
   const g=group(s);if(!grupos.has(g))grupos.set(g,[]);
   const paths=[...(a.alternativas||[]),...(a.planos||[a]).flatMap(p=>[p.ilustracao,p.arte]),a.arte,...(a.fallbackCapitulo||[])];
   grupos.get(g).push({s,paths:[...new Set(paths.filter(f=>available(f)))]});
  }
  const poolFor=s=>[...new Set((grupos.get(group(s))||[]).slice().sort((a,b)=>Math.abs(a.s.inicio-s.inicio)-Math.abs(b.s.inicio-s.inicio)).flatMap(x=>x.paths))];
  // Reserve primary images for their own scenes before choosing any fallback.
  for(const s of sb.cenas){
   const a=s.hibrido;if(!a)continue;
   const result=[];
   for(const p of a.planos||[a]){
    const options=[{f:p.documento,doc:true},{f:p.ilustracao||p.arte,doc:false}].filter(x=>available(x.f,x.doc));
    const choice=options.find(x=>!used.has(x.f));
    if(choice){used.add(choice.f);result.push({...p,documento:choice.doc?choice.f:undefined,ilustracao:choice.doc?undefined:choice.f});}
   }
   resolved.set(s,result);
  }
  for(const [s,result] of resolved){
   if(result.length)continue;
   const a=s.hibrido;
   const f=selecionarFallback(a,poolFor(s),used,available);
   if(f){
    if(used.has(f)){if(sb.semRepeticao)throw Error('Imagem única indisponível: '+a.subtitulo);console.warn('[VISUAL] Repetição necessária:',a.subtitulo);}
    used.add(f);result.push({ilustracao:f,subtitulo:a.subtitulo,movimento:'out'});
    console.info('[VISUAL] Ilustração alternativa:',a.subtitulo,f);
   }else{
    const p=(a.planos||[a]).find(p=>available(p.documento,true));
    if(p){if(sb.semRepeticao&&used.has(p.documento))throw Error('Foto repetida: '+p.documento);used.add(p.documento);result.push({...p});}
    else throw new Error('Não há nenhuma imagem carregada para '+group(s)+' / '+a.subtitulo+'. Confira os PNGs antes de renderizar.');
   }
  }
  console.info('[VISUAL] Imagens distintas selecionadas:',used.size,'| cenas sem imagem:',[...resolved.values()].filter(x=>!x.length).length);
 }
 // A exportação rápida reutiliza exatamente a seleção de mídia do player.
 if(exportar){
  if(!sb.visualEstrito||!sb.visualCinema)throw Error('Exportação rápida requer documentário híbrido cinematográfico.');
  const planos=sb.cenas.map(s=>{
   if(s.pausaCapitulo||s.aberturaCapitulo)return [{tipo:s.pausaCapitulo?'pausa':'abertura'}];
   const list=resolved.get(s);
   if(!list?.length)throw Error('Cena sem imagem: '+(s.hibrido?.subtitulo||s.inicio));
   return list.map(p=>({tipo:'imagem',movimento:p.movimento||'in',mapa:!!s.finalizacaoCanal||!!p.documento&&/mapa|diagrama/i.test(p.documento),arquivo:p.documento||p.ilustracao}));
  });
  function imagem(i,j,W,H){
   const s=sb.cenas[i],p=resolved.get(s)?.[j],info=planos[i][j];
   const canvas=(w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv;};
   if(info.tipo!=='imagem'){
    const cv=canvas(W,H);quadroCapitulo(cv.getContext('2d'),s,(s.inicio+s.fim)/2,W,H);
    return {base:cv.toDataURL('image/jpeg',.97)};
   }
   const im=cache.get(info.arquivo);if(!im)throw Error('Imagem não carregada: '+info.arquivo);
   const k=info.mapa?1:2,cv=canvas(W*k,H*k),ctx=cv.getContext('2d');
   ctx.fillStyle=s.finalizacaoCanal?'#090e17':'#fff';ctx.fillRect(0,0,cv.width,cv.height);
   const ratio=(info.mapa?Math.min:Math.max)(cv.width/im.width,cv.height/im.height);
   const iw=im.width*ratio,ih=im.height*ratio;ctx.drawImage(im,(cv.width-iw)/2,(cv.height-ih)/2,iw,ih);
   const overlay=canvas(W,H),c=overlay.getContext('2d');
   c.scale(W/1920,H/1080);if(!s.finalizacaoCanal)cabecalhoCinema(c,s,sb,!!p.documento,credits[p.documento]);
   return {base:cv.toDataURL('image/jpeg',.96),overlay:overlay.toDataURL('image/png')};
  }
  return {planos,imagem};
 }
 return (c,s,t,W,H)=>{
 if(s.pausaCapitulo||s.aberturaCapitulo)return quadroCapitulo(c,s,t,W,H);
 const a=s.hibrido;if(!a)return false;
 const cinema=sb.visualCinema||/NUTTY PUTTY/i.test(sb.titulo||'');
 const progress=Math.max(0,Math.min(.999999,(t-s.inicio)/(s.fim-s.inicio)));
 const selected=resolved.get(s);const plans=sb.visualEstrito?(selected?.length?selected:null):(a.planos?.length?a.planos:null);const index=plans?Math.floor(progress*plans.length):0;
 const p=plans?plans[index]:sb.visualEstrito?{}:a;const u=plans?progress*plans.length-index:progress;
 const doc=p.documento||(!sb.visualEstrito?a.foto:undefined),credit=credits[doc];const photo=doc&&(!p.documento||credit)?cache.get(doc):null;
 const ai=cache.get(p.ilustracao);const im=photo||ai||(!sb.visualEstrito?cache.get(p.arte||a.arte):null);const w=1920,h=1080;c.save();c.scale(W/w,H/h);
 c.fillStyle=s.finalizacaoCanal?'#090e17':'#fff';c.fillRect(0,0,w,h);
 
 if(photo||ai){const k=s.finalizacaoCanal?1:plans?(p.movimento==='out'?1.08-.08*u:1+.08*u):a.animar?1+.025*progress:1;const box=cinema?{x:0,y:0,w:1920,h:1080}:{x:0,y:100,w:1920,h:980};c.save();c.beginPath();c.rect(box.x,box.y,box.w,box.h);c.clip();const ratio=(s.finalizacaoCanal||photo&&/mapa|diagrama/i.test(doc)?Math.min(box.w/im.width,box.h/im.height):Math.max(box.w/im.width,box.h/im.height)*k);const iw=im.width*ratio,ih=im.height*ratio;c.drawImage(im,box.x+(box.w-iw)/2,box.y+(box.h-ih)/2,iw,ih);c.restore();}
 else if(sb.visualEstrito){c.restore();throw new Error('Falha visual inesperada: '+a.subtitulo);}else{c.save();c.translate(0,100);if(im){const r=Math.min(1920/im.width,980/im.height);c.drawImage(im,(1920-im.width*r)/2,(980-im.height*r)/2,im.width*r,im.height*r);}else quadroIlustrado(c,a.tipo,index);c.restore();}
 if(cinema){if(!s.finalizacaoCanal)cabecalhoCinema(c,s,sb,photo,credit);fadeCapitulo(c,s,t);c.restore();return true;}
 c.fillStyle='#fff';c.fillRect(0,0,1920,100);c.fillStyle='#222';c.textAlign='center';c.font='bold 49px Arial';c.fillText(sb.titulo,960,66,1840);c.fillStyle='rgba(0,0,0,.73)';c.fillRect(0,974,1920,106);c.fillStyle='#fff';c.font='bold 32px Arial';c.fillText(photo?p.subtitulo||a.subtitulo:a.subtitulo,960,1014,1820);c.font='21px Arial';c.fillText(photo?(credit?credit.autor+' • '+credit.licenca:a.credito||'Fotografia'):'',960,1050,1820);
 c.restore();return true;
 };
}

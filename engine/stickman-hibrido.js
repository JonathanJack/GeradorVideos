export async function prepararHibrido(sb,url){
 const cache=new Map();
 const files=[...new Set(sb.cenas.flatMap(s=>{const a=s.hibrido;return a?[a.arte,a.foto,...(a.planos||[]).flatMap(p=>[p.arte,p.documento])]:[]}).filter(Boolean))];
 await Promise.all(files.map(f=>new Promise(resolve=>{const im=new Image();im.onload=()=>{cache.set(f,im);resolve()};im.onerror=()=>resolve();im.src=url(f)})));
 let credits={};if(sb.fontesVisuais){try{const r=await fetch(url(sb.fontesVisuais));if(r.ok)credits=await r.json();}catch{}}
 return (c,s,t,W,H)=>{
 const a=s.hibrido;if(!a)return false;
 const progress=Math.max(0,Math.min(.999999,(t-s.inicio)/(s.fim-s.inicio)));
 const plans=a.planos?.length?a.planos:null;const index=plans?Math.floor(progress*plans.length):0;
 const p=plans?plans[index]:a;const u=plans?progress*plans.length-index:progress;
 const doc=p.documento||a.foto,credit=credits[doc];const photo=doc&&(!p.documento||credit)?cache.get(doc):null;
 const im=photo||cache.get(p.arte||a.arte);const w=1920,h=1080;c.save();c.scale(W/w,H/h);
 c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle='#252525';c.textAlign='center';c.font='bold 46px Arial';c.fillText(sb.titulo,960,76,1740);c.fillStyle='#bc9e62';c.fillRect(130,103,1660,4);
 c.fillStyle='#555';c.font='32px Arial';c.fillText(photo||!p.documento?p.subtitulo||a.subtitulo:a.subtitulo,960,154,1760);
 if(im){const k=plans?(p.movimento==='out'?1.08-.08*u:1+.08*u):a.animar?1+.025*progress:1;const box={x:160,y:186,w:1600,h:755};c.save();c.beginPath();c.rect(box.x,box.y,box.w,box.h);c.clip();const ratio=Math.min(box.w/im.width,box.h/im.height)*k;const iw=im.width*ratio,ih=im.height*ratio;c.drawImage(im,box.x+(box.w-iw)/2,box.y+(box.h-ih)/2,iw,ih);c.restore();}
 else{c.fillStyle='#555';c.font='36px Arial';c.fillText('Ilustração indisponível',960,500);}
 c.fillStyle='#555';c.font='24px Arial';c.fillText(photo?(credit?credit.autor+' • '+credit.licenca:a.credito):(doc?'Material documental indisponível • representação ilustrativa':'Ilustração original • reconstrução didática'),960,977,1760);
 c.fillStyle='#ddd';c.fillRect(130,1020,1660,5);c.fillStyle='#ad844b';c.fillRect(130,1020,1660*t/sb.duracao,5);c.restore();return true;
 };
}

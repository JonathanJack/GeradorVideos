// Motor determinístico Canvas 2D. Coordenadas normalizadas em relação ao quadro.
export const clips = ['idle','walk','run','talk','gesture','sit','fight','fall'];
export const clamp = (x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,k)=>a+(b-a)*k;
export function pose(p,t) {
  const ac=(p.acoes||[]).find(a=>t>=a.de&&t<a.ate)||{};
  const d=t-(ac.de??0), phase=d*Math.PI*2, clip=ac.clip||'idle';
  const k=clamp(d/Math.max(.001,(ac.ate??1)-(ac.de??0)));
  const pos=p.pos||[.5,.62], to=ac.destino||pos;
  let x=mix(pos[0],to[0],k),y=mix(pos[1],to[1],k);
  // Mantém a posição final de ações de deslocamento concluídas.
  const previous=(p.acoes||[]).filter(a=>a.ate<=t&&a.destino).sort((a,b)=>b.ate-a.ate)[0];
  if(previous){x=mix(previous.destino[0],ac.destino?.[0]??previous.destino[0],k);y=mix(previous.destino[1],ac.destino?.[1]??previous.destino[1],k);}
  const walk=clip==='walk'||clip==='run', speed=clip==='run'?2:1;
  const swing=walk?Math.sin(phase*speed)*.75:0;
  return {x,y,clip,expressao:ac.expressao||p.expressao||'neutral',fala:ac.fala||clip==='talk',bob:walk?Math.abs(Math.sin(phase*speed))*7:Math.sin(t*3)*1.5,tilt:clip==='fall'?k*Math.PI/2:clip==='run'?.13:0,legs:[swing,-swing],arms:walk?[-swing,swing]:clip==='fight'?[.9+Math.sin(phase*2)*.8,-.9]:clip==='talk'||clip==='gesture'?[.35+Math.sin(phase)*.65,-.4]:[.12,-.12],sit:clip==='sit',mouth:Math.abs(Math.sin(t*17))};
}
function line(c,...pts){c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.stroke();}
function circle(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}c.stroke();}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function poly(c,pts,color){c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.closePath();c.fillStyle=color;c.fill();c.stroke();}
export function personagem(c,p,t,W,H){const a=pose(p,t),s=(p.escala??1)*Math.min(W,H)/360;c.save();c.translate(a.x*W,a.y*H);c.scale(s*(p.direcao===-1?-1:1),s);c.rotate(a.tilt+(p.rotacao??0));c.translate(0,-a.bob);c.strokeStyle=p.cor||'#25252b';c.lineWidth=4.5;c.lineCap='round';c.lineJoin='round';const hip=a.sit?-31:-54,shoulder=hip-45;
 for(let i=0;i<2;i++){const side=i?1:-1,ang=a.legs[i];const knee=[side*6+Math.sin(ang)*27,hip+Math.cos(ang)*27];const foot=a.sit?[side*6+24,0]:[knee[0]+Math.sin(ang*.55)*27,knee[1]+Math.cos(ang*.55)*27];line(c,[0,hip],a.sit?[side*6+24,hip]:knee,foot,[foot[0]+7,foot[1]]);}
 line(c,[0,hip],[0,shoulder]);if(p.roupa){c.strokeStyle=p.roupa;c.lineWidth=13;line(c,[0,hip+2],[0,shoulder+4]);c.strokeStyle=p.cor||'#25252b';c.lineWidth=4.5;}
 for(let i=0;i<2;i++){const side=i?1:-1,ang=a.arms[i],el=[side*(12+Math.abs(Math.sin(ang))*20),shoulder+Math.cos(ang)*23],hand=[el[0]+side*12*Math.cos(ang),el[1]+(ang>.6?-20:19)];line(c,[0,shoulder],el,hand);}
 const hy=shoulder-26;circle(c,0,hy,23,p.pele||'#fff9ec');c.lineWidth=2.5;circle(c,-7,hy-3,1.6,c.strokeStyle);circle(c,7,hy-3,1.6,c.strokeStyle);c.beginPath();if(a.fala&&a.mouth>.4){c.ellipse(0,hy+9,5,2+a.mouth*4,0,0,Math.PI*2);}else{c.moveTo(-7,hy+8);c.quadraticCurveTo(0,hy+(a.expressao==='sad'?3:a.expressao==='angry'?6:15),7,hy+8);}c.stroke();if(a.expressao==='angry'){line(c,[-11,hy-10],[-3,hy-6]);line(c,[3,hy-6],[11,hy-10]);}if(p.chapeu){rect(c,-27,hy-23,54,5,p.chapeu);rect(c,-15,hy-39,30,17,p.chapeu);}c.restore();}
export function cenario(c,s,W,H){c.fillStyle=s.fundo||'#f7f2e8';c.fillRect(0,0,W,H);const g=H*.66;const type=s.cenario||'vazio';if(['entrada','tunel','preso','resgate','mapa','selada'].includes(type)){caverna(c,type,W,H);return;}if(type==='floresta'||type==='campo'){rect(c,0,g,W,H-g,'#d9e5bf');if(type==='floresta')for(let i=0;i<7;i++){let x=(i+.5)*W/7;rect(c,x-7,g-H*.16,14,H*.16,'#926d48');c.strokeStyle='#647b50';circle(c,x,g-H*.17,W*.09,'#a5c48a');}}else if(type==='cidade'){for(let i=0;i<6;i++){let x=i*W/6,h=H*(.12+(i%3)*.045);rect(c,x,g-h,W/6-5,h,['#c2ccd4','#d2b5a7','#b7c6b2'][i%3]);for(let j=0;j<3;j++)rect(c,x+W*.035,g-h+12+j*h/4,W*.055,h*.12,'#f9ebc8');}rect(c,0,g,W,H-g,'#dedede');}else if(type==='casa'){rect(c,W*.07,H*.23,W*.86,g-H*.23,'#ead8be');rect(c,W*.14,H*.33,W*.24,H*.13,'#a8d4df');rect(c,W*.68,H*.42,W*.15,g-H*.42,'#af856a');}else rect(c,0,g,W,H-g,'#e9e3d7');c.strokeStyle='#77736c';c.lineWidth=Math.max(2,W/350);line(c,[0,g],[W,g]);}
export function objeto(c,o,W,H){const [x,y]=o.pos||[.5,.66],s=(o.escala??1)*W/360;c.save();c.translate(x*W,y*H);c.scale(s,s);c.strokeStyle='#383631';c.lineWidth=2.5;c.lineJoin='round';switch(o.tipo){case 'arvore':rect(c,-5,-55,10,55,'#946c47');circle(c,0,-60,24,'#a8c88c');break;case 'casa':rect(c,-35,-55,70,55,'#ead4b1');poly(c,[[-42,-55],[0,-88],[42,-55]],'#ae6953');rect(c,-8,-25,16,25,'#916e55');break;case 'mesa':rect(c,-35,-40,70,8,'#a47753');rect(c,-29,-32,6,32,'#a47753');rect(c,23,-32,6,32,'#a47753');break;case 'caixa':rect(c,-20,-36,40,36,'#bf9260');c.strokeRect(-20,-36,40,36);line(c,[-20,-36],[20,0]);break;case 'livro':poly(c,[[-20,-8],[-20,-30],[0,-25],[20,-30],[20,-8],[0,-3]],'#fefefe');line(c,[0,-25],[0,-3]);break;default:circle(c,0,-12,12,o.cor||'#d3b987');}c.restore();}
export function desenhar(c,s,t,W,H){const camera=s.camera||{},k=clamp((t-s.inicio)/(s.fim-s.inicio)),zoom=mix(camera.zoom??1,camera.zoomFinal??camera.zoom??1,k),focus=camera.foco||[.5,.5];c.save();c.fillStyle=s.fundo||'#f7f2e8';c.fillRect(0,0,W,H);c.translate(W/2,H/2);c.scale(zoom,zoom);c.translate(-focus[0]*W,-focus[1]*H);cenario(c,s,W,H);for(const o of s.objetos||[])objeto(c,o,W,H);for(const p of s.personagens||[])personagem(c,p,t,W,H);c.restore();}

// Cenários esquemáticos para histórias de cavernas, não mapas reais.
function caverna(c,type,W,H){
 c.save();c.scale(W/360,H/640);W=360;H=640;
 const shape=(pts,color)=>{c.strokeStyle=color;c.lineWidth=1;poly(c,pts,color);};
 const bg=c.createLinearGradient(0,0,0,640);bg.addColorStop(0,'#182834');bg.addColorStop(1,'#594b40');rect(c,0,0,W,H,bg);
 if(type==='entrada'||type==='selada'){
  rect(c,0,0,360,420,'#7895a2');shape([[0,410],[0,210],[55,182],[105,202],[145,142],[220,158],[285,198],[360,172],[360,420]],'#756a57');
  shape([[0,420],[360,420],[360,640],[0,640]],'#a0916c');
  c.fillStyle='#171d22';c.beginPath();c.ellipse(236,346,70,74,0,Math.PI,0);c.lineTo(306,420);c.lineTo(166,420);c.closePath();c.fill();
  if(type==='selada'){rect(c,167,321,138,100,'#87918f');c.strokeStyle='#5d6868';c.lineWidth=2;for(let y=334;y<420;y+=19)line(c,[167,y],[305,y]);rect(c,198,350,75,37,'#d6c5a4');c.fillStyle='#34383b';c.font='bold 10px sans-serif';c.textAlign='center';c.fillText('FECHADA',235,372);}
 }else if(type==='mapa'){
  rect(c,0,0,360,640,'#706352');rect(c,0,0,360,150,'#9db4b8');c.strokeStyle='#bda98a';c.lineWidth=2;for(let y=174;y<600;y+=45)line(c,[0,y],[360,y+12]);
  c.strokeStyle='#222a30';c.lineWidth=33;c.lineCap='round';line(c,[45,150],[75,210],[150,240],[115,300],[235,346],[265,425],[233,475]);
  c.strokeStyle='#f0b24f';c.lineWidth=2;c.setLineDash([5,5]);line(c,[45,150],[75,210],[150,240],[115,300],[235,346],[265,425],[233,475]);c.setLineDash([]);c.fillStyle='#ffcc75';c.beginPath();c.arc(233,475,8,0,Math.PI*2);c.fill();c.fillStyle='#fff5dc';c.font='bold 12px sans-serif';c.textAlign='center';c.fillText('ESQUEMA ILUSTRATIVO',180,535);
 }else{
  rect(c,0,0,360,640,'#423c37');const wall='#706252',edge='#9a8264';
  const upper=type==='preso'?[[0,0],[360,0],[360,285],[270,260],[231,220],[195,178],[148,235],[80,250],[0,215]]:[[0,0],[360,0],[360,245],[300,220],[245,267],[185,210],[110,235],[55,195],[0,215]];
  const lower=type==='preso'?[[0,355],[80,370],[145,325],[175,288],[202,315],[244,380],[282,409],[360,430],[360,640],[0,640]]:[[0,390],[60,375],[120,390],[175,370],[230,395],[290,370],[360,390],[360,640],[0,640]];
  shape(upper,wall);shape(lower,wall);c.strokeStyle=edge;c.lineWidth=2;line(c,...upper.slice(2));line(c,...lower.slice(0,8));
  c.strokeStyle='#8c7760';c.lineWidth=1;for(let i=0;i<25;i++){let x=(i*73)%360,y=35+(i*37)%145;line(c,[x,y],[x+15,y+8],[x+30,y+5]);let yy=465+(i*29)%160;line(c,[x,yy],[x+15,yy-6]);}
  if(type==='resgate'){c.strokeStyle='#e6ad59';c.lineWidth=3;line(c,[30,250],[110,280],[175,300],[280,370],[335,380]);c.strokeStyle='#b7b9b3';circle(c,110,280,7,'#4b555b');}
 }
 c.restore();
}

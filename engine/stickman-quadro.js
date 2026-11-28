// Ilustração vetorial original, sem dependência de imagens externas.
export function quadroIlustrado(c,tipo,variant){
 const v=variant%3, dark=['cave','tight','diagram','rescue','equipment'].includes(tipo), outdoor=['cover','photo','team','meeting','family','people'].includes(tipo);
 const W=1920,H=980;
 const line=(pts,col='#28231e',w=7)=>{c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke();};
 const fill=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
 const ellipse=(x,y,rx,ry,col,stroke)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=5;c.stroke();}};
 const text=(s,x,y,size=44,col='#25231e')=>{c.font='bold '+size+'px Arial';c.fillStyle=col;c.textAlign='center';c.fillText(s,x,y);};
 function person(x,y,s,pose='stand',helmet=false,sad=false,color='#e9b93d'){
  c.save();c.translate(x,y);c.scale(s,s);
  if(pose==='crawl'){c.rotate(-Math.PI/3);}
  ellipse(0,-180,51,54,'#fff','#25221c');if(helmet){c.beginPath();c.arc(0,-181,54,Math.PI,Math.PI*2);c.closePath();c.fillStyle=color;c.fill();c.strokeStyle='#28231e';c.lineWidth=5;c.stroke();line([[-58,-181],[58,-181]],'#28231e',8);ellipse(30,-199,10,12,'#fff5a0','#28231e');}
  ellipse(-15,-170,3.5,6,'#222');ellipse(16,-170,3.5,6,'#222');
  c.beginPath();c.moveTo(-17,-149);c.quadraticCurveTo(0,sad?-161:-135,18,-149);c.strokeStyle='#222';c.lineWidth=4;c.stroke();
  line([[0,-126],[0,0]]);
  if(pose==='reach'){line([[0,-110],[-44,-134],[-65,-194]]);line([[0,-110],[38,-55],[42,-12]]);}
  else if(pose==='talk'){line([[0,-110],[-41,-55],[-48,-16]]);line([[0,-110],[42,-78],[75,-110]]);}
  else {line([[0,-110],[-38,-65],[-42,-14]]);line([[0,-110],[38,-65],[42,-14]]);}
  line([[0,0],[-31,76],[-48,112]]);line([[0,0],[33,77],[47,112]]);
  c.restore();
 }
 if(dark){
  fill('#b29a65',0,0,W,H);const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#564431');g.addColorStop(1,'#806547');
  c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,180+v*34);c.bezierCurveTo(1600,60,1480,380,1180,260);c.bezierCurveTo(950,170,760,65,530,220);c.bezierCurveTo(340,330,150,120,0,205);c.closePath();c.fill();c.strokeStyle='#33291e';c.lineWidth=9;c.stroke();
  c.beginPath();c.moveTo(0,H);c.lineTo(W,H);c.lineTo(W,730);c.bezierCurveTo(1650,640,1400,820,1100,740);c.bezierCurveTo(820,650,550,850,330,760);c.quadraticCurveTo(120,685,0,780);c.closePath();c.fill();c.stroke();
  for(let i=0;i<28;i++){let x=(i*173+41)%W,y=i%2?865+(i*13)%80:35+(i*17)%90;line([[x,y],[x+22,y+13],[x+54,y-6]],'#947750',2);}
  for(let i=0;i<9;i++)ellipse((i*233+90)%W,775+(i%3)*20,22,10,'#69533b','#453729');
  if(tipo==='rescue'||tipo==='equipment'){for(let i=0;i<4;i++)person(430+i*320,590,1.15,i===v?'talk':'stand',true,true,'#c84f39');}
  else person(650+v*245,610,1.45,v===0?'stand':v===1?'reach':'crawl',true,tipo==='tight');
 } else if(outdoor){
  fill('#a6dcf0',0,0,W,H);ellipse(1650,150,69,69,'#f7d44e');for(let i=0;i<4;i++){const x=220+i*440;ellipse(x,150+(i%2)*70,90,32,'#fff');ellipse(x+55,132+(i%2)*70,58,38,'#fff');}
  c.fillStyle='#8e9f72';c.beginPath();c.moveTo(0,620);c.quadraticCurveTo(300,210,660,550);c.quadraticCurveTo(1000,260,1420,570);c.quadraticCurveTo(1650,260,1920,490);c.lineTo(1920,H);c.lineTo(0,H);c.fill();
  fill('#748966',0,690,W,290);
  if(['cover','photo','team'].includes(tipo)){ellipse(1610,660,290,210,'#8b7758','#3b332a');ellipse(1620,720,160,125,'#342b25','#3b332a');}
  const n=tipo==='team'?5:tipo==='family'?3:2;for(let i=0;i<n;i++)person(270+i*(n===5?270:380),715,1.35,i===v?'talk':'stand',tipo==='team'||tipo==='cover',tipo==='meeting');
 } else {
  fill('#fbf5e8',0,0,W,H);ellipse(960,790,620,35,'#e0d6c1');
  if(tipo==='clock'||tipo==='timeline'){ellipse(960,410,230,230,'#fff','#403a32');line([[960,410],[960,250]],'#403a32',13);line([[960,410],[1100+v*15,450]],'#bc513b',13);for(let i=0;i<12;i++){let a=i*Math.PI/6;ellipse(960+195*Math.sin(a),410+195*Math.cos(a),7,7,'#403a32');}}
  else if(tipo==='gear'){person(430,660,1.5,'reach',true);ellipse(920,420,140,140,'#d5a63d','#403a32');ellipse(920,420,88,88,'#fbf5e8','#403a32');fill('#4486a3',1190,300,190,320);line([[1210,300],[1250,240],[1320,240],[1360,300]],'#403a32',12);}
  else if(tipo==='joke'){person(570,640,1.6,'talk');fill('#fff',820,210,790,210);line([[820,420],[820,210],[1610,210],[1610,420],[900,420],[850,475],[860,420],[820,420]],'#333',6);text('Cadê o botão de desfazer?',1215,326,43);}
  else if(tipo==='map'){ellipse(960,440,300,280,'#a9c9d5','#4e758a');text('UTAH',960,450,70);text('Mapa documental indisponível',960,770,36);}
  else {person(730,650,1.6,'stand',false,true);person(1100,650,1.6,'stand',false,true);}
 }
}

// Composição de dados para o motor original do pack. Não contém motor, renderização ou animação própria.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const B=1.4, stone='#c6c4b4', pale='#dfd9c4', seam='#92998d', wood='#946335', dark='#543b2a', blue='#3179ad', red='#bd4e39';
const O=(id,asset,pos,params={},extra={})=>({id,asset,pos,params,...extra});
const box=(id,size,pos,color,extra={})=>O(id,'forma',pos,{tipo:'caixa',tamanho:size,cor:color},extra);
const cylinder=(id,size,pos,color,extra={})=>O(id,'forma',pos,{tipo:'cilindro',tamanho:size,cor:color},extra);
const sphere=(id,size,pos,color,extra={})=>O(id,'forma',pos,{tipo:'esfera',tamanho:size,cor:color,apoiada:false},extra);
const tube=(id,points,color,r=.075,extra={})=>O(id,'tubo',[0,0,0],{pontos:points,cor:color,raio:r},extra);
const cam=(pos,olha,fov=46)=>({tipo:'fixa',pos,olha,fov});
const travel=(pos,look,to,lookTo=look,fov=46)=>({tipo:'travelling',fov,de:{pos,olha:look},para:{pos:to,olha:lookTo}});
const flow=(material,origem,destino,a,b,extra={})=>({material,origem,...(destino?{destino}:{}),de:a,ate:b,taxa:15,tamanho:.06,...extra});
const motion=(a,b,x,z)=>[{de:a,ate:b,para:[x,z]}];
const freezeYaw=(a,angle=0)=>[{em:a,alvo:angle}];

const phase=(t)=> t<4?'gancho':t<15?'construcao':t<24?'falha':t<28?'retorno':t<32?'fosso':t<37.4?'ponte':t<40.5?'muralha':t<44?'reforco':t<47?'arqueiros':t<56?'teste':'conclusao';
const ideas={
 gancho:['castelo baixo sobre colina e tropa chegando','tropa marcha pela estrada; pássaros atravessam','poeira dos passos e fumaça leve','bandeiras balançam','soldados vermelhos e vigias azuis','campo com colina e plano geral em três quartos'],
 construcao:['primeira obra rápida, baixa e vulnerável','bloco no guindaste; carrinho e torre avançam','pedrinhas e poeira da obra','fiadas de pedra aparecem e portão se fecha','pedreiros e equipe de cerco','terreno frontal plano, detalhes de construção e travelling baixo'],
 falha:['a mesma torre e as mesmas escadas vencem a muralha baixa','torre encosta; aríete bate; defensores correm','pedras e poeira do impacto','portão se parte e fragmentos aparecem','atacantes empurram e defensores recuam','fachada do castelo, close do portão e visão do pátio'],
 retorno:['a derrota é desfeita antes da nova construção','tropa, torre e escadas voltam para trás mantendo a orientação','fragmentos voltam visualmente à fachada','portão recompõe e fiadas desaparecem em ordem inversa','passadas nativas reproduzidas ao contrário','mesmo castelo em plano geral com título de retorno'],
 fosso:['uma barreira ao redor do castelo','trabalhadores cavam e carrinho leva a terra','terra cai nos montes e água entra','faixas do fosso se revelam e ficam azuis','escavadores com pás','plano alto mostra todo o perímetro'],
 ponte:['a água separa o atacante e a ponte controla o acesso','trabalhador transporta tábuas','água circula no fosso','tábuas e travessas da ponte são montadas','carpinteiros','vista alta e aproximação da passagem'],
 muralha:['a barreira de pedra fica mais alta','guindaste move bloco; pedreiros trabalham','poeira de assentamento','fiadas altas e ameias são empilhadas','pedreiros e operador de guindaste','fachada em ângulo baixo, obra visível'],
 reforco:['torres guardam cantos e portão recebe reforços','carpinteiro martela, pedras são assentadas','poeira de construção','torres altas, ferragens e tranca aparecem','pedreiro e carpinteiro','plano médio da fachada e portão'],
 arqueiros:['vigilância nas muralhas','arqueiros apontam os arcos e olham a aproximação','fumaça leve e água corrente','arcos e bandeiras são revelados','vigias e arqueiros azuis','plano da muralha e passagem'],
 teste:['o mesmo equipamento agora fica bloqueado','torre para; escadas se inclinam; ponte sobe na dobradiça','poeira dos passos e água do fosso','ponte passa de horizontal a vertical','tropa vermelha e defensores azuis','travelling baixo e vista alta para mostrar o vão'],
 conclusao:['castelo permanece inteiro e invasores desistem','tropa e equipamento se afastam; bandeiras e pássaros se movem','corrente de água e fumaça leve','o plano aberto revela o sistema completo','soldados recuam e defensores comemoram','campo, fosso em volta do castelo e grande plano final']
};
const phrasesFile=path.join(dir,'frases.json');
const phrases=fs.existsSync(phrasesFile)?JSON.parse(fs.readFileSync(phrasesFile,'utf8')):[];
let plan='# Plano de animação — Como um castelo resistia a uma invasão?\n\n';
plan+='Animação didática de uma fortificação fictícia. O mesmo ataque com os mesmos equipamentos é comparado antes e depois. Tempos em segundos desde o começo do vídeo. Sem violência gráfica; apenas quatro títulos solicitados e sem legendas automáticas.\n\n';
plan+='| Frase e tempo | A ideia vira | O que se move | O que flui | O que se transforma | Quem faz | Cenário e plano |\n|---|---|---|---|---|---|---|\n';
for(const f of phrases){const p=ideas[phase(f.inicio)];plan+=`| ${f.n}. ${f.inicio.toFixed(3)}–${f.fim.toFixed(3)}: ${f.texto} | ${p.join(' | ')} |\n`;}
plan+='\nA ponte usa tubos de madeira cujos pontos são relativos à dobradiça; a rotação nativa no eixo x a levanta sem deslizar. O retorno usa caminhos opostos, ações com velocidade negativa, rotação reversa de escadas/portão e desaparecimento inverso de fiadas. O içamento usa oscilação vertical nativa, e os blocos são assentados por aparecimento. O fosso é representado por leito escuro, margens de terra e lâmina de água, pois o pack não escava a malha de terreno. anim.pos não é utilizado: o player chama uma função ausente nesse recurso. Nenhuma alteração em engine/ ou assets/. A pergunta final é apenas falada, conforme a lista restrita de títulos do pedido.\n';
fs.writeFileSync(path.join(dir,'plano-animacao.md'),plan);

function land(a,b){
 const cut=a>=28;
 const out=[sphere('colina',[57,8,53],[0,cut?-4.1:-2.6,0],'#88ab58'),cylinder('terraco',[44,cut?.12:B,42],[0,0,0],'#88ad5c')];
 if(cut){
  // A lower continuous subsoil supports separate high banks. Real gaps are left for the moat.
  out.push(box('inner-island',[19.8,B,21],[0,0,-2.3],'#88ad5c'));
  out.push(box('outer-front',[44,B,17],[0,0,21.1],'#88ad5c'));
  out.push(box('outer-back',[44,B,6],[0,0,-20.2],'#88ad5c'));
  out.push(box('outer-left',[7.7,B,29.8],[-18.15,0,-2.3],'#88ad5c'),box('outer-right',[7.7,B,29.8],[18.15,0,-2.3],'#88ad5c'));
  out.push(box('estrada-interna',[4.5,.035,3.2],[0,B+.005,6.6],'#bba077'),box('estrada-externa',[4.5,.035,16.4],[0,B+.005,20.8],'#bba077'));
 }else out.push(box('estrada',[4.5,.035,24],[0,B+.005,17],'#bba077'));
 for(const [i,x,z,h] of [[0,-19,-10,5.8],[1,20,-5,6.5],[2,-19,10,4.6],[3,21,13,4.8]])out.push(O(`arvore-${i}`,'arvore_redonda',[x,B-.1,z],{height:h,leaf:i%2?'#5f8f43':'#619747',seed:i+3}));
 for(const [i,x,z] of [[0,-14,16],[1,15,18],[2,-18,-2],[3,cut?16:13,cut?-18:-17]])out.push(sphere(`rocha-${i}`,[1.3,.65,.95],[x,B+.20,z],'#909484'));
 for(let i=0;i<2;i++)out.push(tube(`passaro-${i}`,[[-.42,.06,0],[0,-.10,0],[.42,.06,0]],'#536b69',.035,{pos:[-10+i*4,16+i*1.4,-9],movimentos:motion(a,b,8+i*4,-11),anim:{oscila:{eixo:'y',amp:.17,freq:1.7}}}));
 return out;
}
function flag(id,x,y,z,color,a,b){
 return [cylinder(`${id}-poste`,[.11,2.1,.11],[x,y,z],dark),box(`${id}-pano`,[1.35,.75,.055],[x+.68,y+1.2,z],color,{anim:{eixo:'y',giro:[[a,-10],[a+(b-a)*.33,12],[a+(b-a)*.66,-9],[b,10]],oscila:{eixo:'z',amp:.07,freq:1.3}}})];
}
function castle(a,b,{high=false,build=false,rewind=false,gate='closed',reinforced=false,towers=true,buildHigh=false}={}){
 const out=[],height=high?6.4:3.3,top=B+height;
 const wallBuilding=buildHigh&&a<40.5;
 const towerBuilding=buildHigh&&a>=40.5;
 // Four walls surround a real courtyard; the front has a visible gap for the gate.
 const parts=[['front-left',[5.9,height,1.2],[-5.25,B,5]],['front-right',[5.9,height,1.2],[5.25,B,5]],['back',[17.5,height,1.2],[0,B,-7]],['left',[1.2,height,11.8],[-8.2,B,-1]],['right',[1.2,height,11.8],[8.2,B,-1]]];
 for(let i=0;i<parts.length;i++){
  const[id,size,pos]=parts[i];const extra={};
  if(rewind)extra.anim={escala:[[a,1],[b-.3,.23]]};
  if(build){
   out.push(box(`wall-${id}`,[size[0],.8,size[2]],pos,stone));
   for(let row=0;row<3;row++)out.push(box(`wall-${id}-course-${row}`,[size[0],.833,size[2]],[pos[0],B+.8+row*.833,pos[2]],row%2?pale:stone,{aparece:a+.2+i*.08+row*.65}));
  }else if(wallBuilding){
   out.push(box(`wall-${id}`,[size[0],3.3,size[2]],pos,stone));
   for(let row=0;row<2;row++)out.push(box(`wall-${id}-upper-${row}`,[size[0],1.55,size[2]],[pos[0],B+3.3+row*1.55,pos[2]],row%2?pale:stone,{aparece:a+.2+i*.15+row*.8}));
  }else out.push(box(`wall-${id}`,size,pos,stone,extra));
 }
 // Distinct masonry courses and large crenellations read at phone size.
 for(const sx of [-1,1])for(let j=0;j<3;j++){
  const x=sx*(3.1+j*2.05),extra={};
  if(build)extra.aparece=a+2.4+j*.2;
  if(wallBuilding)extra.aparece=a+1.8+j*.2;
  if(rewind)extra.some=a+.6+(2-j)*.5;
  out.push(box(`merlon-front-${sx}-${j}`,[.93,.85,1.32],[x,top,5],pale,extra));
 }
 for(const x of [-8.2,8.2])for(const z of [-5.1,-1.1,2.8])out.push(box(`merlon-side-${x}-${z}`,[1.34,.83,.95],[x,top,z],pale,rewind?{some:a+.8+(.1*z)}:build?{aparece:a+2.1}:wallBuilding?{aparece:a+1.8}:{}));
 for(const [i,y] of [B+1.05,B+2.1,...(high?[B+3.4,B+4.8]:[])].entries())for(const sx of [-1,1])out.push(box(`joint-${i}-${sx}`,[5.85,.035,.025],[sx*5.25,y,5.61],seam,rewind?{some:a+.8+i*.25}:{}));
 const keepH=high?8.2:6.7;
 out.push(box('keep',[5.3,keepH,4.5],[0,B,-2.5],pale));
 out.push(O('keep-roof','forma',[0,B+keepH,-2.5],{tipo:'cone',tamanho:[6.8,2.8,6.8],cor:'#8b5550'}));
 out.push(box('keep-window',[.75,1.45,.04],[0,B+keepH-2.0,-.225],'#59616a'));
 out.push(...flag('castle-banner',.0,B+keepH+2.3,-2.5,blue,a,b));
 if(towers)for(const [i,x,z]of [[0,-8.2,5],[1,8.2,5],[2,-8.2,-7],[3,8.2,-7]]){
  const h=high?8.1:3.9,ex=rewind?{anim:{escala:[[a,1],[b-.25,.2]]}}:build?{aparece:a+.9+i*.18}:{};
  if(towerBuilding){out.push(cylinder(`corner-${i}`,[3.8,3.9,3.8],[x,B,z],i%2?stone:pale));out.push(cylinder(`corner-${i}-upper`,[3.8,4.2,3.8],[x,B+3.9,z],i%2?stone:pale,{aparece:a+.2+i*.22}));}
  else out.push(cylinder(`corner-${i}`,[3.8,h,3.8],[x,B,z],i%2?stone:pale,ex));
  for(let j=0;j<4;j++){const theta=j*Math.PI/2;out.push(box(`corner-${i}-merlon-${j}`,[.8,.9,.8],[x+Math.cos(theta)*1.35,B+h,z+Math.sin(theta)*1.35],stone,rewind?{some:a+.4+j*.2}:towerBuilding?{aparece:a+.9+i*.17}:build?{aparece:a+1.5}:{}));}
 }
 if(high)out.push(box('gate-lintel',[4.6,2.15,1.3],[0,B+4.25,5],stone));
 if(gate!=='absent'){
  const gateH=high?4.2:3.2;
  for(let i=0;i<8;i++){
   const x=(i-3.5)*.57,ex={};
   if(gate==='breaking'){ex.anim={eixo:'x',giro:[[a,0],[a+.8,0],[a+2.0,88]]};ex.some=a+2.2;}
   if(gate==='reforming'){ex.anim={eixo:'x',giro:[[a,88],[a+1.8,0]]};}
   if(build)ex.aparece=a+1+i*.16;
   out.push(box(`gate-plank-${i}`,[.56,gateH,.24],[x,B,5.75],wood,ex));
  }
  for(let i=0;i<(reinforced?4:2);i++)out.push(box(`gate-band-${i}`,[4.5,.16,.06],[0,B+.65+i*.83,5.91],reinforced?'#3c4447':dark,{...(gate==='breaking'?{some:a+.8}:{}),...(gate==='reforming'?{aparece:a+1.8}:{}),...(reinforced&&buildHigh?{aparece:42.3+i*.34}:{})}));
 }
 return out;
}
function moat(a,b,{dig=false,water=true,fill=false}={}){
 const out=[];
 const strips=[['front',[28.6,.08,4.4],[0,B-1.25,10.4]],['left',[4.4,.08,21],[-12.1,B-1.25,-2.3]],['back',[28.6,.08,4.4],[0,B-1.25,-15.0]],['right',[4.4,.08,21],[12.1,B-1.25,-2.3]]];
 for(let i=0;i<strips.length;i++){
  const[id,size,pos]=strips[i];out.push(box(`ditch-${id}`,size,pos,'#604b35',dig?{aparece:28+i*.23}:{}));
  if(water){const p=[...pos];p[1]=B-.95;const waterSize=id==='left'||id==='right'?[4.25,.045,21.3]:[28.4,.045,4.2];out.push(box(`water-${id}`,waterSize,p,'#438da5',{params:{tipo:'caixa',tamanho:waterSize,cor:'#438da5',brilho:true},...(fill?{aparece:29.5+i*.46}:{})}));}
 }
 // Exposed vertical earth faces establish the depth between the water and the grass surface.
 for(const [id,size,pos]of[
  ['inner-front',[19.8,1.20,.14],[0,B-1.20,8.18]],['outer-front',[28.6,1.20,.14],[0,B-1.20,12.62]],
  ['inner-back',[19.8,1.20,.14],[0,B-1.20,-12.78]],['outer-back',[28.6,1.20,.14],[0,B-1.20,-17.22]],
  ['inner-left',[.14,1.20,21],[-9.88,B-1.20,-2.3]],['inner-right',[.14,1.20,21],[9.88,B-1.20,-2.3]],
  ['outer-left',[.14,1.20,29.8],[-14.32,B-1.20,-2.3]],['outer-right',[.14,1.20,29.8],[14.32,B-1.20,-2.3]]
 ])out.push(box(`ditch-earth-face-${id}`,size,pos,'#8d6945'));
 out.push(box('ditch-bank-front',[28.6,.12,.18],[0,B-.01,12.7],'#ab8657'),box('ditch-bank-back',[28.6,.12,.18],[0,B-.01,-17.3],'#ab8657'),box('ditch-bank-left',[.18,.12,30],[-14.4,B-.01,-2.3],'#ab8657'),box('ditch-bank-right',[.18,.12,30],[14.4,B-.01,-2.3],'#ab8657'));
 if(dig)for(let i=0;i<3;i++)out.push(O(`soil-pile-${i}`,'monte',[-8+i*7,B,14.3],{material:'terra',raio:1.3,progress:1},{etapa:[[28+i*.3,.03],[31.7,.85]]}));
 return out;
}
function bridge(a,b,{build=false,lift=false,raised=false}={}){
 const out=[],rotation=raised?[[a,-82],[b,-82]]:lift?[[a,0],[49.8,0],[51.7,-82],[b,-82]]:[[a,0],[b,0]];
 for(let i=0;i<11;i++)out.push(tube(`bridge-plank-${i}`,[[-1.75,0,.28+i*.62],[1.75,0,.28+i*.62]],wood,.20,{pos:[0,B+.28,6.5],anim:{eixo:'x',giro:rotation},...(build?{aparece:34.5+i*.23}:{})}));
 for(const sx of [-1,1])out.push(tube(`bridge-stringer-${sx}`,[[sx*1.1,-.21,.1],[sx*1.1,-.21,6.9]],dark,.14,{pos:[0,B+.28,6.5],anim:{eixo:'x',giro:rotation},...(build?{aparece:34.35}:{})}));
 // Chains lead from the gate structure to the moving deck; in the lifted state they hang against it.
 for(const sx of [-1,1])out.push(tube(`bridge-chain-${sx}`,[[sx*1.65,0,.4],[sx*1.65,1.0,6.4]],'#495453',.04,{pos:[0,B+.5,6.5],anim:{eixo:'x',giro:rotation},...(build?{aparece:36.8}:{})}));
 return out;
}
const medieval=(color,held={R:'none',L:'none'})=>({top:{color,stripe:color,sleeves:'long'},bottom:{color:'#55504b',type:'pants'},shoes:'#4c382b',hair:{style:'short',color:'#47372a'},hat:{type:'none'},held});
function actor(id,pos,a,b,{side='red',clip='walk',to=null,reverse=false,held=null,expression='neutral'}={}){
 const obj={id,preset:'homem',pos,giro:side==='red'?180:0,overrides:medieval(side==='red'?red:blue,held||{R:'none',L:'none'}),acoes:[]};
 if(to)obj.movimentos=motion(a,b,...to).map(m=>({...m,clip}));
 else obj.acoes.push({clip,de:a,ate:b,expressao:expression});
 if(reverse){obj.viraPara=[{em:a,alvo:180}];obj.acoes.push({clip,de:a,ate:b,velocidade:-1});}
 return obj;
}
function army(a,b,{from=19,to=13,count=8,reverse=false,retreat=false}={}){
 const people=[],objects=[];
 for(let i=0;i<count;i++){
  const x=(i%2?1:-1)*(3.4+(Math.floor(i/2)%2)*.12),dz=Math.floor(i/2)*1.6;
  people.push(actor(`invader-${i}`,[x,B,from+dz],a,b,{to:[x,to+dz],reverse,clip:'walk'}));
  objects.push(tube(`spear-${i}`,[[0,0,0],[0,2.6,0]],dark,.04,{pos:[x+.42,B+.3,from+dz],movimentos:motion(a,b,x+.42,to+dz)}));
  objects.push(box(`shield-${i}`,[.55,.72,.11],[x-.38,B+.65,from+dz-.2],red,{movimentos:motion(a,b,x-.38,to+dz-.2)}));
 }
 return {people,objects};
}
function siegeTower(a,b,z0,z1,{reverse=false}={}){
 const out=[];const add=o=>{o.movimentos=motion(a,b,o.pos[0],o.pos[2]+z1-z0);o.viraPara=freezeYaw(a);out.push(o);};
 for(const x of [-1.5,1.5])for(const dz of [-1.5,1.5])add(box(`siege-post-${x}-${dz}`,[.28,5.3,.28],[x-4.7,B,z0+dz],wood));
 for(const h of [1.1,3.0,4.8])add(box(`siege-deck-${h}`,[3.45,.20,3.65],[-4.7,B+h,z0],dark));
 for(const x of [-1.7,1.7])for(const dz of [-1.2,1.2])add(O(`siege-wheel-${x}-${dz}`,'forma',[x-4.7,B+.43,z0+dz],{tipo:'cilindro',tamanho:[.95,.22,.95],cor:dark,apoiada:false},{anim:{eixo:'z',giro:[[a,90],[b,90]],gira:reverse?-90:90}}));
 add(box('siege-roof',[3.7,.25,3.9],[-4.7,B+5.2,z0],wood));
 add(box('siege-front-screen',[3.45,2.8,.15],[-4.7,B+1.6,z0-1.72],wood));
 for(const sx of [-1,1])add(tube(`siege-brace-${sx}`,[[0,0,0],[0,3.6,2.8]],pale,.09,{pos:[-4.7+sx*1.52,B+1.1,z0-1.4]}));
 return out;
}
function ladder(id,a,b,x,z0,z1,{raise=false,reverse=false,carried=false}={}){
 const angle=carried?[[a,78],[b,78]]:reverse?[[a,0],[b,78]]:raise?[[a,78],[a+.75,78],[a+1.8,0],[b,0]]:[[a,0],[b,0]];
 const points=[[],[]];for(const sx of [-1,1])points[(sx+1)/2]=[[sx*.46,0,0],[sx*.46,4.25,-1.3]];
 const objects=points.map((p,i)=>tube(`${id}-pole-${i}`,p,wood,.065,{pos:[x,B+.15,z0],movimentos:motion(a,b,x,z1),viraPara:freezeYaw(a),anim:{eixo:'x',giro:angle}}));
 for(let i=1;i<=8;i++)objects.push(tube(`${id}-rung-${i}`,[[-.46,i*.47,-i*.145],[.46,i*.47,-i*.145]],pale,.045,{pos:[x,B+.15,z0],movimentos:motion(a,b,x,z1),viraPara:freezeYaw(a),anim:{eixo:'x',giro:angle}}));
 return objects;
}
function ram(a,b,z0,z1,{pound=false}={}){
 const out=[],move=o=>{o.movimentos=motion(a,b,o.pos[0],o.pos[2]+z1-z0);o.viraPara=freezeYaw(a);out.push(o);};
 move(box('ram-roof',[2.8,.22,4.3],[.2,B+2.8,z0],wood));
 for(const x of [-1.0,1.4])for(const dz of [-1.6,1.6])move(box(`ram-post-${x}-${dz}`,[.16,2.8,.16],[x,B,z0+dz],dark));
 move(tube('ram-log',[[0,0,-2.25],[0,0,2.0]],dark,.30,{pos:[.2,B+1.5,z0],...(pound?{anim:{oscila:{eixo:'z',amp:.55,freq:2.0}}}:{})}));
 move(sphere('ram-head',[.7,.7,.7],[.2,B+1.5,z0-2.25],'#77817c',pound?{anim:{oscila:{eixo:'z',amp:.55,freq:2.0}}}:{}));
 return out;
}
function workers(a,b,{dig=false,x=-5,z=8,count=2}={}){
 return Array.from({length:count},(_,i)=>actor(`worker-${i}`,[x+i*3.1,B,z+(i%2)*1.2],a,b,{side:'blue',clip:dig?'dig':'hammer',held:{R:dig?'shovel':'hammer',L:'none'}}));
}
function archers(a,b,reveal=false){
 const people=[],objects=[];
 for(let i=0;i<3;i++){
  const x=-5.3+i*5.3;
  people.push(actor(`archer-${i}`,[x,B+6.4,4.4],a,b,{side:'blue',clip:'point'}));
  objects.push(tube(`bow-${i}`,[[.38,.65,.1],[.68,1.15,.1],[.38,1.6,.1]],dark,.045,{pos:[x,B+6.4,4.4],...(reveal?{aparece:a+i*.3}:{})}),tube(`bow-string-${i}`,[[.38,.65,.1],[.38,1.6,.1]],'#d7c8a2',.012,{pos:[x,B+6.4,4.4],...(reveal?{aparece:a+i*.3}:{})}));
 }
 return{people,objects};
}
function hoist(a,b){
 const f=(Math.ceil(a*.04)+.75)/a;
 return [box('wood-crane-post',[.36,7.0,.36],[5.7,B,1.2],dark),box('wood-crane-jib',[5.4,.29,.29],[3.35,B+6.6,1.2],wood),tube('wood-crane-brace',[[5.7,B+3.0,1.2],[1.4,B+6.6,1.2]],dark,.09),tube('wood-crane-rope',[[0,0,0],[0,2.3,0]],'#c9b48a',.035,{pos:[1.8,B+3.0,1.2],anim:{oscila:{eixo:'y',amp:1.0,freq:f}}}),box('hoisted-stone',[1.2,.65,.75],[1.8,B+2.4,1.2],pale,{anim:{oscila:{eixo:'y',amp:1.0,freq:f}}}),O('crane-handwheel','forma',[5.7,B+1.6,1.5],{tipo:'toro',tamanho:[1.1,.10,.10],cor:dark,apoiada:false},{anim:{gira:110,eixo:'z'}})];
}
function atmosphere(a,b,{dust=null,smoke=true}={}){
 const f=[];if(smoke)f.push(flow('fumaca',[2.2,B+8.2,-4],null,a,b,{taxa:1.3,tamanho:.12,subida:.7,vento:.4,vida:2.4}));
 if(dust)f.push(flow('poeira',dust,null,a,b,{taxa:7,tamanho:.09,subida:.3,vento:.14,vida:1.2}));
 return f;
}
function waterFlows(a,b){return[flow('agua',[-11.6,B-.89,10.1],[-7,B-.95,10.2],a,b,{taxa:16,tamanho:.055,dispersao:.2}),flow('agua',[8.4,B-.89,10.4],[12.2,B-.95,10.3],a,b,{taxa:13,tamanho:.05,dispersao:.2})];}

const limits=[0,4,8,11.5,15,18,21,24,28,32,37.4,40.5,44,47,52,56,60];
const scenes=[];
function scene(i,make){const a=limits[i],b=limits[i+1];const extra=make(a,b);scenes.push({inicio:a,fim:b,objetos:[],personagens:[],fluxos:[],textos:[],ambiente:{fundo:'campo',chao:'grama',horario:i>=13?'nublado':'tarde',nuvens:true,decoracao:false},...extra});}
scene(0,(a,b)=>{const troop=army(a,b,{from:20,to:16,count:8});return{objetos:[...land(a,b),...castle(a,b),...troop.objects,...siegeTower(a,b,20,18)],personagens:troop.people,fluxos:atmosphere(a,b,{dust:[0,B,18]}),camera:travel([18,20,53],[-1,4.8,7],[16,18.5,49],[-1,4.8,7],56),textos:[{texto:'Parece forte. Mas não é.',de:0,ate:4,estilo:'destaque'}]};});
scene(1,(a,b)=>({objetos:[...land(a,b),...castle(a,b,{build:true}),...hoist(a,b),O('wheelbarrow','carrinho_mao',[-5,B,10],{color:wood},{movimentos:motion(a,b,-3,8)})],personagens:[...workers(a,b,{x:-4,z:6}),actor('barrow-worker',[-5,B,11.2],a,b,{side:'blue',clip:'push',to:[-3,9.2]})],fluxos:[...atmosphere(a,b,{dust:[-3,B+2.8,5]}),flow('pedra',[1.8,B+3,1.2],[2.9,B+3.2,4.8],a,b,{taxa:5,tamanho:.12,arco:.3})],camera:travel([21,13,29],[1,4,2],[18,11,26],[1,4,2],47)}));
scene(2,(a,b)=>({objetos:[...land(a,b),...castle(a,b),...hoist(a,b)],personagens:[...workers(a,b,{x:-2,z:7,count:1}),actor('builder-checking',[3,B,7],a,b,{side:'blue',clip:'point'})],fluxos:atmosphere(a,b,{dust:[0,B+1,5.8]}),camera:travel([12,6.4,20],[0,3.7,5],[9,5.5,17],[0,3.5,5],46)}));
scene(3,(a,b)=>{const t=army(a,b,{from:18,to:12,count:8});return{objetos:[...land(a,b),...castle(a,b),...t.objects,...siegeTower(a,b,17,11.4),...ladder('ladder-left',a,b,5.2,18,12,{carried:true}),...ladder('ladder-right',a,b,3.0,18,12,{carried:true}),...ram(a,b,20,14)],personagens:[...t.people,actor('tower-pusher',[-6.0,B,19.3],a,b,{clip:'push',to:[-6.0,13.7]})],fluxos:atmosphere(a,b,{dust:[-4.7,B,14]}),camera:travel([3,4.8,37],[-1,3.8,11],[3,4.2,32],[-1,3.8,10],56)};});
scene(4,(a,b)=>{const t=army(a,b,{from:13,to:9.4,count:6});return{objetos:[...land(a,b),...castle(a,b),...t.objects,...siegeTower(a,b,11.4,6.9),...ladder('ladder-left',a,b,5.2,11.5,6.5,{raise:true}),...ladder('ladder-right',a,b,3.0,11.5,6.5,{raise:true}),...ram(a,b,14,9)],personagens:[...t.people,actor('tower-pusher',[-6.0,B,13.7],a,b,{clip:'push',to:[-6.0,9.2]}),actor('defender-1',[4.0,B+3.3,4.6],a,b,{side:'blue',clip:'surprised'})],fluxos:atmosphere(a,b,{dust:[-4.7,B,7.1]}),camera:travel([6,8.8,39],[-1,4,6],[7.5,8,35],[-1,4,6],54),textos:[{texto:'O ataque começa',de:a,ate:b,estilo:'destaque'}]};});
scene(5,(a,b)=>({objetos:[...land(a,b),...castle(a,b,{gate:'breaking'}),...siegeTower(a,b,6.9,6.9),...ladder('ladder-left',a,b,5.2,6.5,6.5),...ladder('ladder-right',a,b,3.0,6.5,6.5),...ram(a,b,9,7.8,{pound:true}),...Array.from({length:6},(_,i)=>sphere(`falling-stone-${i}`,[.55,.4,.4],[-2.2+i*.84,B+.3,6.3+i*.25],pale,{aparece:19.8+i*.08,anim:{gira:70,eixo:'z'}}))],personagens:[actor('ram-pusher-left',[-1.6,B,10.9],a,b,{clip:'push',to:[-1.6,9.7]}),actor('ram-pusher-right',[1.9,B,10.9],a,b,{clip:'push',to:[1.9,9.7]}),actor('defender-gate',[2.7,B,4.1],a,b,{side:'blue',clip:'surprised'})],fluxos:[...atmosphere(a,b,{dust:[0,B+1,5.7]}),flow('pedra',[0,B+3.35,5.5],[1.4,B+.1,7.6],19.8,20.95,{taxa:15,tamanho:.14,espalha:1.4})],camera:travel([6.5,4.7,16],[0,3.0,5.6],[5,4.1,13],[0,2.8,5.6],45),efeitos:[{tipo:'tremor',de:19.0,ate:19.65,intensidade:.35}]}));
scene(6,(a,b)=>({objetos:[...land(a,b),...castle(a,b,{gate:'absent'}),...siegeTower(a,b,6.9,6.9),...ladder('ladder-left',a,b,5.2,6.5,6.5),...ladder('ladder-right',a,b,3.0,6.5,6.5),...ram(a,b,7.8,7.2),...Array.from({length:6},(_,i)=>box(`gate-rubble-${i}`,[.5,.25,1.2],[-2+i*.8,B,6.2+(i%2)*.7],wood,{anim:{eixo:'z',giro:[[a,10+i*8],[b,12+i*8]]}}))],personagens:[actor('defender-run-1',[-1,B,3.4],a,b,{side:'blue',clip:'run',to:[-3,-3.5]}),actor('defender-run-2',[1.2,B,2.5],a,b,{side:'blue',clip:'run',to:[3,-3.8]}),actor('invader-through',[.0,B,8.7],a,b,{clip:'walk',to:[0,3.3]})],fluxos:atmosphere(a,b,{dust:[0,B+.4,5.5]}),camera:travel([14,12,21],[0,2.7,2],[12,10,18],[0,2.9,1],47)}));
scene(7,(a,b)=>{const t=army(a,b,{from:10,to:19,count:6,reverse:true});return{transicao:'flash',objetos:[...land(a,b),...castle(a,b,{rewind:true,gate:'reforming'}),...t.objects,...siegeTower(a,b,6.9,18,{reverse:true}),...ladder('ladder-left',a,b,5.2,6.5,16,{reverse:true}),...ladder('ladder-right',a,b,3.0,6.5,16,{reverse:true}),...ram(a,b,7.2,19),...Array.from({length:7},(_,i)=>sphere(`rewind-stone-${i}`,[.55,.4,.4],[-2.5+i*.8,B+1.6,6.8+i*.2],pale,{movimentos:motion(a,b,-2.5+i*.8,5.05),anim:{oscila:{eixo:'y',amp:1.7,freq:.08},gira:-90,eixo:'z'},some:26.8+i*.12}))],personagens:[...t.people,actor('defender-return-1',[-3,B,-3.5],a,b,{side:'blue',clip:'run',to:[-1,3.4],reverse:true}),actor('defender-return-2',[3,B,-3.8],a,b,{side:'blue',clip:'run',to:[1.2,2.5],reverse:true})],fluxos:atmosphere(a,b,{smoke:false}),camera:travel([24,17,34],[0,4,2],[27,20,39],[0,3.5,3],48),textos:[{texto:'Volte ao início',de:a,ate:b,estilo:'destaque'}]};});
scene(8,(a,b)=>({transicao:'flash',objetos:[...land(a,b),...castle(a,b,{towers:false}),...moat(a,b,{dig:true,fill:true}),O('earth-barrow','carrinho_mao',[5,B,14.1],{color:wood},{movimentos:motion(a,b,9,14.1)})],personagens:[...workers(a,b,{dig:true,x:-8,z:12.9,count:3}),actor('earth-carrier',[4.6,B,15.2],a,b,{side:'blue',clip:'push',to:[8.6,15.2]})],fluxos:[flow('terra',[-8,B+.7,12.6],[-7,B+.2,14.3],a,31.7,{taxa:20,tamanho:.09}),flow('terra',[0,B+.6,12.6],[.7,B+.4,14.3],a,31.7,{taxa:14,tamanho:.09}),flow('agua',[-14,B+.9,9.5],[-11.0,B-.95,10.3],29.5,31.9,{taxa:35,tamanho:.1,arco:.18}),...atmosphere(a,b,{dust:[-8,B,12.8]})],camera:travel([27,32,37],[0,1.7,0],[25,35,34],[0,1.7,-1],50)}));
scene(9,(a,b)=>({objetos:[...land(a,b),...castle(a,b,{towers:false}),...moat(a,b),...bridge(a,b,{build:true}),...hoist(a,b)],personagens:[actor('bridge-worker',[-2.9,B,7],a,b,{side:'blue',clip:'hammer',held:{R:'hammer',L:'none'}}),actor('plank-carrier',[5,B,8],a,b,{side:'blue',clip:'carry',to:[2.3,7]})],fluxos:[...waterFlows(a,b),...atmosphere(a,b,{dust:[0,B+1,7]})],camera:travel([21,27,33],[0,1.7,7],[15,16,27],[0,2.5,7],49)}));
scene(10,(a,b)=>({objetos:[...land(a,b),...castle(a,b,{high:true,buildHigh:true,towers:false}),...moat(a,b),...bridge(a,b),...hoist(a,b)],personagens:[...workers(a,b,{x:-4,z:6.5,count:2}),actor('wall-worker',[4,B+3.6,4.3],a,b,{side:'blue',clip:'hammer',held:{R:'hammer',L:'none'}})],fluxos:[...waterFlows(a,b),...atmosphere(a,b,{dust:[-4,B+5.5,5.3]}),flow('pedra',[1.8,B+5.3,1.2],[3,B+6.3,4.9],a,b,{taxa:5,tamanho:.1})],camera:travel([17,8,26],[0,5,3],[14,7.1,23],[0,5.5,3],48)}));
scene(11,(a,b)=>({objetos:[...land(a,b),...castle(a,b,{high:true,buildHigh:true,reinforced:true}),...moat(a,b),...bridge(a,b)],personagens:[actor('gate-carpenter',[2.8,B,6.5],a,b,{side:'blue',clip:'hammer',held:{R:'hammer',L:'none'}}),actor('tower-mason',[-6.4,B+6.4,4.5],a,b,{side:'blue',clip:'hammer',held:{R:'hammer',L:'none'}})],fluxos:[...waterFlows(a,b),...atmosphere(a,b,{dust:[-8,B+6,5]})],camera:travel([20,12,30],[0,5.4,4],[15,9,25],[0,4.5,5],47)}));
scene(12,(a,b)=>{const g=archers(a,b,true);return{objetos:[...land(a,b),...castle(a,b,{high:true,reinforced:true}),...moat(a,b),...bridge(a,b),...g.objects],personagens:g.people,fluxos:[...waterFlows(a,b),...atmosphere(a,b)],camera:travel([17,13.2,24],[0,8.1,4.4],[13.5,11.4,21],[0,7.9,4.4],48)};});
scene(13,(a,b)=>{const t=army(a,b,{from:19,to:14.7,count:8}),g=archers(a,b);return{objetos:[...land(a,b),...castle(a,b,{high:true,reinforced:true}),...moat(a,b),...bridge(a,b,{lift:true}),...g.objects,...t.objects,...siegeTower(a,49.0,18,14.6),...ladder('ladder-left',a,b,5.2,17.3,13.5,{raise:true}),...ladder('ladder-right',a,b,3.0,17.3,13.5,{raise:true}),...ram(a,b,21,15.7)],personagens:[...t.people,...g.people,actor('tower-pusher',[-6,B,20.3],a,49,{clip:'push',to:[-6,16.9]})],fluxos:[...waterFlows(a,b),...atmosphere(a,b,{dust:[-5,B,14.8]})],camera:travel([6,7.4,42],[-1,5,10],[18,17,39],[-1,4,8],54),textos:[{texto:'Agora tente passar',de:a,ate:51.7,estilo:'destaque'}]};});
scene(14,(a,b)=>{const g=archers(a,b);return{objetos:[...land(a,b),...castle(a,b,{high:true,reinforced:true}),...moat(a,b),...bridge(a,b,{raised:true}),...g.objects,...siegeTower(a,b,14.6,14.6),...ladder('ladder-left',a,b,5.2,13.5,13.5),...ladder('ladder-right',a,b,3.0,13.5,13.5),...ram(a,b,15.7,15.7)],personagens:[actor('invader-shrug',[-2.3,B,14.1],a,b,{clip:'shrug',expression:'worried'}),actor('invader-look',[4.0,B,14.2],a,b,{clip:'shake_head'}),...g.people],fluxos:[...waterFlows(a,b),...atmosphere(a,b)],camera:travel([25,26,36],[0,4.5,3],[28,28,39],[0,4.5,2],50)};});
scene(15,(a,b)=>{const t=army(a,b,{from:15.2,to:22,count:8,retreat:true}),g=archers(a,b);return{objetos:[...land(a,b),...castle(a,b,{high:true,reinforced:true}),...moat(a,b),...bridge(a,b,{raised:true}),...g.objects,...siegeTower(a,b,14.6,20.1),...ladder('ladder-left',a,b,5.2,13.5,21,{carried:true}),...ladder('ladder-right',a,b,3.0,13.5,21,{carried:true}),...ram(a,b,15.7,22),...t.objects],personagens:[...t.people,...g.people],fluxos:[...waterFlows(a,b),...atmosphere(a,b,{dust:[0,B,20]})],camera:travel([30,27,43],[0,4,1],[33,30,48],[0,4,1],50)};});

const sb={versao:1,titulo:'Como um castelo resistia a uma invasão?',formato:{largura:1080,altura:1920,fps:30},duracao:60,audio:'narracao-final.wav',palavras:'palavras.json',legendas:{ativo:false},qualidade:'alta',ambiente:{fundo:'campo',chao:'grama',horario:'tarde',nuvens:true,decoracao:false},cenas:scenes};
fs.writeFileSync(path.join(dir,'storyboard.json'),JSON.stringify(sb,null,2)+'\n');
console.log(`Plano de ${phrases.length} frases e storyboard de ${scenes.length} cenas escritos; ${scenes.reduce((s,c)=>s+c.objetos.length,0)} objetos compostos em dados nativos.`);

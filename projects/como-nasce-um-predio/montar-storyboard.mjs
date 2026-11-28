// Monta somente dados do storyboard; toda animação e renderização pertencem ao motor do pack.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
const read = n => JSON.parse(fs.readFileSync(path.join(dir,n),'utf8'));
const frases=read('frases.json'), palavras=read('palavras.json'), voz=read('voz.json');
const round=n=>+n.toFixed(3);
const duracao=round(voz.duracao+0.5);
// Primeiro: vincular cada linha do plano às frases e aos tempos reais da voz.
let row=0;
let plano=fs.readFileSync(path.join(dir,'plano-animacao.md'),'utf8').replace(/^\| (?!Frase|---)(.+)\|$/gm, line=>{
  const f=frases[row++];
  if(!f) throw Error('Há mais linhas no plano que frases no áudio.');
  const cols=line.split('|'); cols[1]=` ${f.n}. ${f.inicio.toFixed(2)}–${f.fim.toFixed(2)} s — ${f.texto} `;
  return cols.join('|');
});
if(row!==frases.length) throw Error('O plano precisa cobrir todas as frases.');
plano=plano.replace('Versão de composição: tempos serão vinculados a frases.json após a síntese local.','Tempos conferidos com frases.json, gerado pela síntese local e pelo alinhamento Whisper.');
fs.writeFileSync(path.join(dir,'plano-animacao.md'),plano);
const start=n=>n===1?0:frases[n-1].inicio;
const depois=palavras.find(w=>w.palavra.toLowerCase()==='depois' && w.inicio>=frases[6].inicio && w.inicio<frases[6].fim).inicio;
const limites=[0,start(2),start(3),start(4),start(5),start(6),depois,start(8),start(9),start(11),start(12),start(13),start(15),start(16),start(17),start(18),duracao].map(round);
limites[1]=3; limites[6]=round(limites[7]-3); limites[14]=round(limites[15]-3);
const O=(id,asset,pos,params={},extra={})=>({id,asset,pos,params,...extra});
const B=(id,tamanho,pos,cor,extra={})=>O(id,'forma',pos,{tipo:'caixa',tamanho,cor},extra);
const T=(id,pontos,cor,raio=.08,extra={})=>O(id,'tubo',[0,0,0],{pontos,cor,raio},extra);
const C=(pos,olha,fov=44)=>({tipo:'fixa',pos,olha,fov});
const bg=()=>[
  O('rua','rua_reta',[0,0,-17],{length:42,lanes:2},{giro:90}),
  O('casa-vizinha','casa_simples',[-14,0,-11],{}, {variante:'azul'}),
  O('arvore','arvore_redonda',[12,0,-11],{height:6,seed:4}),
  O('barreira','barreira',[-8,0,7],{}),O('cone','cone',[8,0,7])
];
const predio=(p=1,extra={})=>O('predio','predio_estrutura',[0,0,0],{floors:4,progress:p,concrete:'#c6cccd'},extra);
const crane=(a,b)=>O('grua','guindaste',[-11,0,-2],{height:18,jib:13},{etapa:[[a,.05],[b,.22]]});
const guia=(a,b,pos=[2.7,0,8],clip='point')=>({id:'guia',preset:'construtor',pos,giro:0,viraPara:[{em:a,alvo:'camera'}],acoes:[{clip,de:a,ate:b,expressao:'happy'},{clip:'talk',de:a,ate:b,fala:true,camada:1,mascara:['head','face','armL']}]});
const worker=(a,b,pos,clip='hammer',extra={})=>({id:'ajudante',preset:'servente',pos,giro:0,overrides:{held:{R:clip==='dig'?'shovel':clip==='hammer'?'hammer':'none'}},acoes:[{clip,de:a,ate:b}],...extra});
const engineer=(a,b,pos)=>({id:'engenheira',preset:'engenheira',pos,giro:-20,acoes:[{clip:'read_clipboard',de:a,ate:b}]});
const F=(material,origem,destino,a,b,extra={})=>({material,origem,...(destino?{destino}:{}),de:a,ate:b,taxa:30,tamanho:.10,...extra});
const foundation=(a,b,anim=false)=>{
  const arr=[O('solo-corte','corte_terreno',[0,0,4],{progress:1},{escala:.75,opacidade:.27})];
  for(const [i,x,z] of [[0,-1.8,2.6],[1,1.8,2.6],[2,-1.8,5.4],[3,1.8,5.4]]){
    arr.push(B(`sapata${i}`,[1.7,.55,1.6],[x,.18,z],'#bbc6cd',anim?{anim:{escala:[[a,.08],[b,1]]}}:{}));
    arr.push(B(`pilar-base${i}`,[.45,2.3,.45],[x,.73,z],'#b8c3ca'));
  }
  return arr;
};
const form=(a,b,montar=false)=>{
  const arr=[];
  for(const [i,x,z,s] of [[0,-1.1,7,[.16,1.8,2.3]],[1,1.1,7,[.16,1.8,2.3]],[2,0,5.9,[2.3,1.8,.16]],[3,0,8.1,[2.3,1.8,.16]]]){
    arr.push(B(`forma${i}`,s,[x,0,z],'#bc874c',{opacidade:montar?1:.32,...(montar?{anim:{escala:[[a,.1],[a+(b-a)*.65,1]]}}:{})}));
  }
  for(let i=0;i<4;i++){
    const x=i%2?.72:-.72,z=i<2?6.3:7.7;
    arr.push(O(`aco${i}`,'forma',[x,montar?.65:.16,z],{tipo:'cilindro',tamanho:[.10,2.5,.10],cor:'#4d6170',brilho:true},montar?{anim:{oscila:{eixo:'y',amp:.45,freq:.5}}}:{}));
  }
  for(let i=0;i<3;i++)arr.push(T(`estribo${i}`,[[-.72,.45+i*.55,6.3],[.72,.45+i*.55,6.3],[.72,.45+i*.55,7.7],[-.72,.45+i*.55,7.7],[-.72,.45+i*.55,6.3]],'#536774',.045));
  return arr;
};
const fachada=(a,b,instalar=false)=>{
  const arr=[];
  for(let j=0;j<4;j++){
    const y=.55+j*3.2, ini=a+(b-a)*(j*.16);
    arr.push(B(`parede${j}`,[15,3.05,.27],[0,y,5.05],'#f3d5a7',instalar?{aparece:ini,anim:{escala:[[ini,.03],[Math.min(b,ini+1.3),1]]}}:{}));
    for(const [i,x] of [[0,-4.4],[1,4.4]])arr.push(B(`janela${j}-${i}`,[2.9,1.55,.14],[x,y+.7,5.26],'#56b9d8',{...(instalar?{aparece:ini+.35,anim:{escala:[[ini+.35,.1],[Math.min(b,ini+1.5),1]]}}:{})}));
  }
  arr.push(B('parede-lateral',[.3,12.8,10],[-7.55,.5,0],'#e6b885',instalar?{aparece:a+.4}:{}));
  arr.push(B('porta',[1.8,2.2,.18],[0,.5,5.3],'#26758c',instalar?{aparece:a+1}:{}));
  arr.push(B('degrau1',[2.4,.25,1.4],[0,0,6.1],'#c7ced0'),B('degrau2',[2.2,.25,.8],[0,.25,5.9],'#c7ced0'));
  return arr;
};
const cenas=[];
function scene(i,make){const a=limites[i],b=limites[i+1];cenas.push({inicio:a,fim:b,objetos:bg(),personagens:[],fluxos:[],textos:[],...make(a,b)});}
scene(0,(a,b)=>({objetos:[...bg(),predio(1),crane(a,b)],personagens:[guia(a,b,[3,0,8],'surprised'),worker(a,b,[-4,0,7],'carry',{movimentos:[{de:a,ate:b,para:[-2,7],clip:'carry'}]})],fluxos:[{material:'luz',caminho:[[7.4,12.8,5],[7.4,3.2,5],[7.4,.25,5]],taxa:14,tamanho:.15,velocidade:7,de:a,ate:b}],camera:C([27,18,40],[0,6,0]),textos:[{texto:'COMO UM PRÉDIO NASCE?',de:a,ate:b,estilo:'titulo'}]}));
scene(1,(a,b)=>({objetos:[...bg(),predio(.12,{etapa:[[a,.12],[b,.25]]}),crane(a,b),O('tijolos','pilha_tijolos',[-3,0,7])],personagens:[guia(a,b,[1,0,8]),worker(a,b,[-2,0,6],'carry',{movimentos:[{de:a,ate:b,para:[0,6],clip:'carry'}]})],fluxos:[F('concreto',[2.4,3.3,4.7],[2.4,.55,4.7],a,b,{taxa:35,tamanho:.09})],camera:{tipo:'enquadrar',alvo:'guia',plano:'medio',angulo:0,elevacao:8,deriva:4}}));
scene(2,(a,b)=>({objetos:[...bg(),O('solo','corte_terreno',[0,0,9],{progress:1},{escala:.5}),T('tripe1',[[-.8,0,9],[0,3.5,9]],'#eebc3f',.08),T('tripe2',[[.8,0,9],[0,3.5,9]],'#eebc3f',.08),O('haste','forma',[0,.7,9],{tipo:'cilindro',tamanho:[.12,2.3,.12],cor:'#506a7e',brilho:true},{anim:{oscila:{eixo:'y',amp:.65,freq:.5}}}),O('amostra','forma',[.4,1.2,9],{tipo:'cilindro',tamanho:[.25,.65,.25],cor:'#a9754c'},{aparece:a+(b-a)*.5,anim:{escala:[[a+(b-a)*.5,.1],[b,1]]}})],personagens:[engineer(a,b,[2.8,0,10.8]),worker(a,b,[-2.6,0,11.3],'crouch')],fluxos:[F('terra',[0,1.5,9],[.5,1.2,9],a,b,{taxa:12,tamanho:.07})],camera:C([9,7,24],[.4,1.5,9.5])}));
scene(3,(a,b)=>({objetos:[...bg(),O('escavadeira','escavadeira',[1,0,0],{cor:'#f4bf3f',ciclo:3.8,fase:-a}),O('terra','monte',[-4,0,-.2],{material:'terra',raio:1.8},{etapa:[[a,.12],[b,.95]]})],personagens:[worker(a,b,[-5,0,4],'dig'),guia(a,b,[6,0,6])],fluxos:[F('terra',[-1,2.5,.4],[-4,.7,-.2],a,b,{taxa:38,espalha:.5}),F('poeira',[2,.3,4],null,a,b,{taxa:9,tamanho:.14})],camera:C([13,9,20],[0,1.7,1])}));
scene(4,(a,b)=>({objetos:[...bg(),...foundation(a,b,true)],personagens:[guia(a,b,[4,0,7]),worker(a,b,[-4,0,5],'point')],fluxos:[F('concreto',[1.8,2.5,5.4],[1.8,.5,5.4],a,a+(b-a)*.5,{taxa:40}),{material:'luz',caminho:[[-1.8,3.8,5.4],[-1.8,.6,5.4],[-3,.2,5.4]],taxa:14,tamanho:.15,velocidade:3,de:a,ate:b}],camera:C([11,8,19],[0,1.5,4])}));
scene(5,(a,b)=>({objetos:[...bg(),...form(a,b,true)],personagens:[guia(a,b,[2.6,0,8.5]),worker(a,b,[-2.4,0,7],'hammer')],fluxos:[F('poeira',[-1,.2,7],null,a,b,{taxa:5,tamanho:.07})],camera:C([7,5,19],[0,1.5,7])}));
scene(6,(a,b)=>({objetos:[...bg(),...form(a,b),O('betoneira','betoneira',[-4,0,1],{cab:'#39a7c3',drum:'#ffc746'},{giro:180,escala:.7}),T('mangueira',[[-4,1.1,4],[0,3.3,7],[0,1.8,7]],'#384b58',.14),B('concreto',[1.9,1.65,1.9],[0,.05,7],'#a8b8c2',{anim:{escala:[[a,.02],[b,1]]}})],personagens:[worker(a,b,[2.3,0,7],'point')],fluxos:[F('concreto',[0,2.8,7],[0,.55,7],a,b,{taxa:65,tamanho:.12,dispersao:.15,espalha:.6})],camera:C([11,7,23],[-1.5,1.6,5])}));
scene(7,(a,b)=>({objetos:[...bg(),predio(.12,{etapa:[[a,.12],[b,1]]}),crane(a,b)],personagens:[worker(a,b,[-4,0,7],'carry',{movimentos:[{de:a,ate:b,para:[-1,7],clip:'carry'}]}),guia(a,b,[5,0,8])],camera:{tipo:'travelling',de:{pos:[-28,19,42],olha:[0,6,0]},para:{pos:[-26,18,40],olha:[0,6,0]}} }));
scene(8,(a,b)=>({objetos:[...bg(),predio(.25),T('mangueira-agua',[[3,4.08,2],[3,5,2],[1,5,2]],'#318cc0',.09),B('umidade',[4,.025,3],[0,4.025,1.8],'#8fc9de',{opacidade:.28,anim:{escala:[[a,.05],[b,1]]}})],personagens:[worker(a,b,[2.7,4.02,2.8],'point'),guia(a,b,[4.2,4.02,3.8])],fluxos:[F('agua',[1,5,2],[-1,4.06,2],a,b,{taxa:70,tamanho:.06,dispersao:.3,espalha:1.2})],camera:C([9,10,18],[1.8,4.4,2.8])}));
scene(9,(a,b)=>({objetos:[...bg(),predio(.25),T('mangueira-agua',[[3,4.08,2],[3,5,2],[1,5,2]],'#318cc0',.09),B('umidade',[4,.025,3],[0,4.025,1.8],'#8fc9de',{opacidade:.28}),B('protecao',[4.5,.035,3.2],[0,4.06,1.8],'#b7e1e7',{opacidade:.48,anim:{escala:[[a,.05],[b,1]]}})],personagens:[worker(a,b,[2.7,4.02,2.8],'crouch')],fluxos:[F('agua',[1,5,2],[-1,4.06,2],a,b,{taxa:55,tamanho:.06,dispersao:.3,espalha:1.2})],camera:C([-4,11,15],[1.2,4.3,2.5]),textos:[{texto:'CURA DO CONCRETO',de:a,ate:b,estilo:'destaque'}]}));
scene(10,(a,b)=>({objetos:[...bg(),predio(1),B('divisoria',[4.5,3,.24],[0,.55,3.6],'#d67a4c',{anim:{escala:[[a,.04],[b,1]]}}),T('agua',[[-2,.5,4.1],[-2,2.5,4.1],[1,2.5,4.1]],'#278ec9',.10,{opacidade:.5,aparece:a+.25}),T('fio',[[2,.5,4.1],[2,2.7,4.1],[.3,2.7,4.1]],'#f9bd3b',.055,{aparece:a+.65})],personagens:[worker(a,b,[-3,0,4.7],'hammer'),engineer(a,b,[3.6,0,6.1])],fluxos:[{material:'agua',caminho:[[-2,.5,4.1],[-2,2.5,4.1],[1,2.5,4.1]],taxa:22,tamanho:.07,velocidade:2,de:a,ate:b},{material:'eletricidade',caminho:[[2,.5,4.1],[2,2.7,4.1],[.3,2.7,4.1]],taxa:14,tamanho:.065,velocidade:3,de:a,ate:b}],camera:C([8,5,16],[0,1.8,3.7])}));
scene(11,(a,b)=>({objetos:[...bg(),predio(1),B('vedacao',[4.5,3,.26],[3.5,.55,4.8],'#d77e50',{anim:{escala:[[a,.08],[a+(b-a)*.6,1]]}}),O('tijolos','pilha_tijolos',[1,0,7]),B('bloco',[.7,.3,.26],[2.8,3.55,4.8],'#c46940',{aparece:a+(b-a)*.6})],personagens:[guia(a,b,[6,0,7]),worker(a,b,[1.2,0,5.8],'hammer')],fluxos:[{material:'luz',caminho:[[2.6,3.4,4.7],[7.45,3.4,4.7],[7.45,.3,4.7]],taxa:16,tamanho:.13,velocidade:4,de:a,ate:b}],camera:C([13,5.5,19],[4.5,1.9,4.7])}));
scene(12,(a,b)=>({objetos:[...bg(),predio(1),...fachada(a,b,true),B('rolo-pintura',[.7,.15,.2],[4,1.2,5.5],'#eaf1e4',{anim:{oscila:{eixo:'y',amp:.65,freq:.8}}})],personagens:[worker(a,b,[4,0,6.4],'point'),guia(a,b,[-4,0,8])],camera:C([21,16,40],[0,6.2,0])}));
scene(13,(a,b)=>({objetos:[...bg(),predio(1),...fachada(a,b),T('teste-agua',[[-1,0,8.2],[-1,1.6,8.2],[.5,1.6,8.2],[.5,1.2,8.2]],'#2698ce',.10,{opacidade:.5}),T('teste-fio',[[1,0,8.2],[1,2.5,8.2],[0,2.5,8.2]],'#eab73c',.055),O('lampada','forma',[0,2.35,8.2],{tipo:'esfera',tamanho:[.35,.35,.35],cor:'#fff1a8',emissivo:true},{aparece:a+(b-a)*.35})],personagens:[engineer(a,b,[2,0,9]),worker(a,b,[-2,0,9],'crouch')],fluxos:[{material:'agua',caminho:[[-1,.1,8.2],[-1,1.6,8.2],[.5,1.6,8.2],[.5,1.2,8.2]],taxa:24,tamanho:.065,velocidade:2,de:a,ate:b},{material:'eletricidade',caminho:[[1,.1,8.2],[1,2.5,8.2],[0,2.5,8.2]],taxa:14,tamanho:.07,velocidade:3,de:a,ate:b}],camera:C([5.5,4.5,19],[0,1.6,8.2])}));
scene(14,(a,b)=>({objetos:[...bg(),...foundation(a,b)],personagens:[guia(a,b,[4,0,7]),worker(a,b,[-3.8,0,6],'point')],fluxos:[{material:'luz',caminho:[[1.8,4,5.4],[1.8,.7,5.4],[3,.3,5.4]],taxa:22,tamanho:.18,velocidade:3,de:a,ate:b}],camera:{tipo:'travelling',de:{pos:[10,7,18],olha:[0,1.5,4]},para:{pos:[8,6,16],olha:[0,1.3,4]}},textos:[{texto:'DA LAJE AO SOLO',de:a,ate:b,estilo:'destaque'}]}));
scene(15,(a,b)=>({objetos:[...bg(),predio(1),...fachada(a,b)],personagens:[guia(a,b,[0,0,9],'wave'),worker(a,b,[-1.5,0,8],'cheer'),{id:'moradora',preset:'mulher',pos:[1.2,0,7.8],movimentos:[{de:a,ate:b,para:[2,7.8],clip:'walk'}]}],camera:C([.8,3.2,18],[.2,1.3,8]),textos:[{texto:'Qual etapa você gostaria de ver por dentro?',de:a,ate:b,estilo:'pergunta'}]}));
const sb={versao:1,titulo:'Como nasce um prédio',formato:{largura:1080,altura:1920,fps:30},duracao,audio:voz.audio,palavras:'palavras.json',legendas:{ativo:true,palavrasPorBloco:1,posicaoY:.69,tamanho:.9},ambiente:{fundo:'cidade',chao:'terra',horario:'dia',nuvens:true,decoracao:false},qualidade:'alta',cenas};
fs.writeFileSync(path.join(dir,'storyboard.json'),JSON.stringify(sb,null,2)+'\n');
console.log(JSON.stringify({duracao,cenas:cenas.length,tempos:cenas.map(c=>[c.inicio,c.fim])}));

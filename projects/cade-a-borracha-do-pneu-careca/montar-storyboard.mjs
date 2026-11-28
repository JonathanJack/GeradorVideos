// Somente composição de dados para o motor existente do pack.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const frases=JSON.parse(fs.readFileSync(path.join(dir,'frases.json')));
const ideias=[
 ['dois pneus, um com sulcos e outro liso','fragmentos se afastam do contato','resíduos pretos junto ao pneu','fragmentos aparecem depois de dois segundos','narrador externo','rua urbana; comparação frontal em três quartos'],
 ['pneu em uso','carro atravessa a rua com rodas girando','resíduos ficam no trajeto','rastro cresce atrás do contato','motorista e pedestre','plano baixo lateral, aproximação da roda'],
 ['atrito no contato','roda gira e raios evidenciam o giro','fragmentos saem do contato com o asfalto','novos fragmentos aparecem','observador aponta','close baixo do pneu e pista'],
 ['perda gradual de material','aro gira e fragmentos seguem pela pista','resíduos pretos se separam da borracha','pequenos fragmentos são revelados','observador agachado','macro do contato, novo ângulo'],
 ['ampliação didática','câmera se aproxima do fragmento','resíduos menores continuam passando','partícula protagonista aumenta visualmente','narrador externo','macro sobre asfalto claro'],
 ['mistura com poeira','protagonista desliza entre grãos','resíduos pretos e poeira se cruzam','mistura fica visível','observador agachado','pista e sarjeta, plano de detalhe'],
 ['resíduos na pista e solo','fragmentos alcançam borda e gramado','parte segue para o solo lateral','resíduos se acumulam na borda','pedestre olha para baixo','lateral da rua, plano baixo'],
 ['fração no ar','pedestre caminha e carro passa','poeira sobe a partir do contato','nuvem de resíduos aparece','pedestre','plano baixo voltado à rua e céu'],
 ['chegada da chuva','gotas caem e carro continua rodando','chuva e água iniciam escoamento','película molhada e poças surgem','pedestre','rua chuvosa, plano baixo com brilho'],
 ['parte é carregada','partícula se desloca na lâmina de água','água e resíduos percorrem asfalto','poças e faixas úmidas se revelam','narrador externo','macro rente ao chão molhado'],
 ['água busca o ponto mais baixo','protagonista vai até a sarjeta','água segue a borda da rua','caminho molhado se completa','pedestre ao fundo','travelling baixo até o meio-fio'],
 ['seguir a partícula','protagonista avança pela sarjeta','água e resíduos a acompanham','pontos de brilho mudam com a câmera','narrador externo','travelling que acompanha o fragmento'],
 ['entrada pelo bueiro','fragmento avança sob a grade','água e partículas entram na abertura','fragmento some atrás da grade','observador agachado','close do bueiro e corte para drenagem'],
 ['possível ligação da rede ao rio','mesmo fragmento atravessa cano em corte','água e resíduos percorrem o tubo','transparência revela o caminho interno','observador aponta','corte didático da drenagem urbana'],
 ['um dos caminhos possíveis','fragmento sai do cano e flutua na água','água segue ao canal','revelação gradual da margem','narrador externo','saída de drenagem perto do rio'],
 ['nem todas as partículas chegam aos rios','carro segue e pedestre caminha','resíduos permanecem no solo e ar','novos resíduos ficam na borda','pedestre','volta breve à rua e solo'],
 ['material disperso no ambiente','carro afasta e partículas seguem destinos diferentes','resíduos no ar, pista e drenagem','rastro mostra dispersão','pedestre','plano geral urbano'],
 ['rio e pergunta final','partícula deriva; câmera sobe revelando o rio','corrente de água continua em movimento','revelação do rio e painel da pergunta','guia e pedestre na margem','plano baixo para grande plano do rio']
];
if(frases.length!==ideias.length)throw Error('Plano e frases precisam ter a mesma quantidade.');
let plano='# Plano de animação — Cadê a borracha do pneu careca?\n\nTempos do áudio final em frases.json. As partículas são ampliadas para visualização. O percurso até o rio é um caminho possível; não representa o destino de toda a borracha. O corte da drenagem é uma simplificação espacial.\n\n| Frase e tempo | A ideia vira | O que se move | O que flui | O que se transforma | Quem faz | Cenário e plano |\n|---|---|---|---|---|---|---|\n';
frases.forEach((f,i)=>plano+=`| ${f.n}. ${f.inicio.toFixed(2)}–${f.fim.toFixed(2)} s: ${f.texto} | ${ideias[i].join(' | ')} |\n`);
plano+='\nLimites do pack: anim.pos está indisponível; são usados movimentos XZ, rotação, escala, oscilação, aparecimento e fluxos nativos. Brilho e reflexo de ambiente em película/poças representam o asfalto molhado; não há reflexo espelhado de veículos. Nenhuma alteração em engine/ ou assets/.\n';
fs.writeFileSync(path.join(dir,'plano-animacao.md'),plano);
const O=(id,asset,pos,params={},extra={})=>({id,asset,pos,params,...extra});
const B=(id,size,pos,cor,extra={})=>O(id,'forma',pos,{tipo:'caixa',tamanho:size,cor},extra);
const sphere=(id,size,pos,cor,extra={})=>O(id,'forma',pos,{tipo:'esfera',tamanho:size,cor,apoiada:false},extra);
const tube=(id,pontos,cor,raio=.08,extra={})=>O(id,'tubo',[0,0,0],{pontos,cor,raio},extra);
const C=(pos,olha,fov=44)=>({tipo:'fixa',pos,olha,fov});
const flow=(material,origem,destino,a,b,extra={})=>({material,origem,...(destino?{destino}:{}),de:a,ate:b,taxa:30,tamanho:.06,...extra});
const pathFlow=(material,caminho,a,b,extra={})=>({material,caminho,de:a,ate:b,taxa:30,tamanho:.05,velocidade:1.3,...extra});
const rua=()=>[
 O('rua','rua_reta',[0,0,0],{length:42,lanes:2,laneWidth:3.4,sidewalk:2.2},{giro:90}),
 O('casa-azul','casa_simples',[-8,0,-10],{}, {variante:'azul'}),
 O('casa-verde','casa_simples',[2,0,-10],{}, {variante:'verde'}),
 O('arvore','arvore_redonda',[11,0,-7],{height:5,seed:4}),
 O('poste','poste_luz',[7,.2,4.8],{height:5})
];
const wet=(a,b)=>[
 B('pista-molhada',[24,.012,6.5],[0,.065,0],'#435765',{opacidade:.8}),
 ...[[-1.2,1.8,.8],[1.1,2.5,1.1],[4.1,1.6,.7]].map(([x,z,r],i)=>O(`poca${i}`,'forma',[x,.08,z],{tipo:'cilindro',tamanho:[r*2,.016,r*2],cor:'#7292a1',brilho:true},{opacidade:.6,anim:{pulsa:.015}})),
 B('reflexo-raso',[.10,.012,2.2],[.6,.10,1.6],'#c5dfdf',{opacidade:.32,anim:{oscila:{eixo:'x',amp:.05,freq:.5}}})
];
// Folha molhada brilhante usa apenas material disponível no pack.
function setGloss(objects){for(const o of objects)if(o.id==='pista-molhada')o.params.brilho=true;return objects;}
const pneu=(id,x,z,novo=true,gira=0)=>{
 const y=id==='novo'?1.0125:(novo?.99:.96),arr=[];
 arr.push(O(`${id}-borracha`,'forma',[x,y,z],{tipo:'toro',tamanho:[1.4,1.4,.4],cor:novo?'#343b43':'#24282f',apoiada:false},{anim:gira?{gira,eixo:'z'}:{pulsa:.003}}));
 if(id==='novo')for(let j=0;j<16;j++){const theta=j*Math.PI/8,angle=j*22.5-90;arr.push(O(`${id}-taco${j}`,'forma',[x+Math.cos(theta)*.92,y+Math.sin(theta)*.92,z],{tipo:'caixa',tamanho:[.26,.065,.44],cor:'#10151a',apoiada:false},{anim:{eixo:'z',giro:[[0,angle],[60,angle]]}}));}
 if(novo && id!=='novo')for(const [j,dz] of [[0,-.14],[1,0],[2,.14]])arr.push(O(`${id}-sulco${j}`,'forma',[x,y,z+dz],{tipo:'toro',tamanho:[1.7,1.7,.16],cor:'#101419',apoiada:false},{anim:gira?{gira,eixo:'z'}:{pulsa:.003}}));
 arr.push(O(`${id}-aro`,'forma',[x,y,z+.27],{tipo:'cilindro',tamanho:[.95,.065,.95],cor:'#bacbd4',brilho:true,apoiada:false},{anim:{giro:[[0,90],[60,90]],eixo:'x'}}));
 for(let j=0;j<2;j++)arr.push(B(`${id}-raio${j}`,[.12,1.02,.06],[x,y-.51,z+.33],'#5b6a78',{anim:{gira,eixo:'z',giro:[[0,j*90],[60,j*90]]},params:{tipo:'caixa',tamanho:[.12,1.02,.06],cor:'#5b6a78',apoiada:false},pos:[x,y,z+.33]}));
 return arr;
};
const part=(a,b,from,to,extra={})=>sphere('particula',[.22,.15,.26],from,'#181b20',{movimentos:[{de:a,ate:b,para:to}],anim:{oscila:{eixo:'y',amp:.012,freq:1.8}},...extra});
const person=(a,b,pos=[2,.2,4.5],clip='point',id='guia')=>({id,preset:id==='guia'?'motorista':'mulher',pos,giro:0,acoes:[{clip,de:a,ate:b}],viraPara:[{em:a,alvo:'camera'}]});
const walking=(a,b,pos,to)=>({id:'pedestre',preset:'mulher',pos,movimentos:[{de:a,ate:b,para:to,clip:'walk'}]});
const car=(a,b,from=[-6,0,0],to=[6,0])=>O('carro','carro_hatch',from,{color:'#299bc2'},{movimentos:[{de:a,ate:b,para:to}]});
const microPatch=()=>[B('asfalto-detalhe',[5,.015,3],[0,.065,1],'#7b8589'),...[[.7,.8],[-.4,1.3],[1.2,1.7],[-1.1,.4]].map(([x,z],i)=>sphere(`grao${i}`,[.045,.018,.035],[x,.09,z],'#bbc3c5'))];
const gutter=(a,b,molhado=true)=>[
 ...rua(),...(molhado?setGloss(wet(a,b)):[]),
 B('sarjeta',[22,.035,.55],[0,.08,3.08],'#8e9ca3'),
 O('bueiro','bueiro',[5,.08,3.08]),
 ...[1.7,3.0,4.5].map((x,i)=>sphere(`residuo-parado${i}`,[.055,.025,.065],[x,.13,3.04],'#24282e'))
];
const waterGutter=(a,b)=>[
 pathFlow('agua',[[-8,.14,3.07],[5,.14,3.07]],a,b,{taxa:65,tamanho:.055,velocidade:2.4}),
 pathFlow('asfalto',[[-8,.16,3.08],[5,.16,3.08]],a,b,{taxa:8,tamanho:.025,velocidade:1.3})
];
const river=()=>[
 B('agua-rio',[9,.09,36],[7,.03,0],'#399fbd',{params:{tipo:'caixa',tamanho:[9,.09,36],cor:'#399fbd',brilho:true}}),
 B('margem-esquerda',[7,.16,36],[-1,.0,0],'#81b267'),B('margem-direita',[5,.18,36],[14,0,0],'#75ab60'),
 O('ponte','ponte_viga',[7,0,-9],{length:22,height:2.7,river:false}),
 O('arvore-rio1','arvore_redonda',[-1,0,-4],{height:5,seed:4}),
 O('arvore-rio2','arvore_redonda',[13,0,2],{height:6,seed:8}),
 O('arvore-rio3','arvore_redonda',[14,0,-7],{height:5,seed:1}),
 O('casa-rio','casa_simples',[-7,0,-8],{}, {variante:'azul'}),
 tube('saida-drenagem',[[-5,.39,3],[1.8,.39,3],[2.5,.39,3]],'#a4b6b9',.28,{opacidade:.42})
];
const corrente=(a,b)=>[
 pathFlow('agua',[[2.5,.24,3],[4,.15,3],[5,.15,8]],a,b,{taxa:40,tamanho:.06,velocidade:1.3}),
 pathFlow('agua',[[8,.15,-12],[8,.15,14]],a,b,{taxa:22,tamanho:.045,velocidade:1.6})
];
const limites=[0,3.52,7.2,10.74,14.06,17.58,20.58,23.58,26.58,29.8,33.02,36.02,39.02,42.02,46.26,51.18,54.46,60];
const cenas=[];
function S(i,build){const a=limites[i],b=limites[i+1];cenas.push({inicio:a,fim:b,objetos:[],personagens:[],fluxos:[],textos:[],...build(a,b)});}
S(0,(a,b)=>({objetos:[...rua(),...pneu('novo',-1.2,0,true),...pneu('careca',1.2,0,false),sphere('lasca',[.12,.06,.13],[-1.2,.13,.25],'#171b20',{aparece:2.05,movimentos:[{de:2.05,ate:b,para:[-.3,.8]}]})],fluxos:[flow('asfalto',[-1.2,.18,0],[-.6,.10,.6],2.05,b,{taxa:14,tamanho:.04})],camera:C([2.4,2.8,11],[0,.9,0],43),textos:[{texto:'O pneu se desgasta',de:0,ate:b,estilo:'titulo'}]}));
S(1,(a,b)=>({objetos:[...rua(),car(a,b,[-5,0,1],[4,1])],personagens:[walking(a,b,[-1,.2,4.8],[1,4.8])],fluxos:[flow('asfalto',{ancora:'carro',desloca:[-.9,.11,-1.2]},{ancora:'carro',desloca:[-.9,.10,-2.1]},a,b,{taxa:22,tamanho:.035})],camera:{tipo:'travelling',de:{pos:[3,1.25,9],olha:[-1,.65,1]},para:{pos:[5,1,7],olha:[2,.5,1]}}}));
S(2,(a,b)=>({objetos:[...rua(),...microPatch(),...pneu('roda',0,1,true,-170),B('lateral-carro',[3,.8,1],[0,1.8,.4],'#299bc2')],personagens:[person(a,b,[2.2,.06,1.1],'crouch')],fluxos:[flow('asfalto',[0,.10,1],[1.6,.12,1.8],a,b,{taxa:35,tamanho:.05,dispersao:.07,espalha:.28})],camera:{tipo:'travelling',de:{pos:[2.4,.7,5],olha:[0,.5,1]},para:{pos:[1.4,.32,3.3],olha:[0,.22,1]}}}));
S(3,(a,b)=>({objetos:[...rua(),...microPatch(),...pneu('roda',0,1,true,-170),B('lateral-carro',[3,.8,1],[0,1.8,.4],'#299bc2'),sphere('lasca-proxima',[.11,.05,.13],[.2,.13,1.2],'#14191d',{aparece:a+.2,movimentos:[{de:a+.2,ate:b,para:[1.4,1.65]}]})],personagens:[person(a,b,[1.9,.06,.5],'point')],fluxos:[flow('asfalto',[0,.10,1],[1.2,.11,1.6],a,b,{taxa:30,tamanho:.065,arco:.18,espalha:.2})],camera:C([1,.22,3.1],[.1,.2,1],42)}));
S(4,(a,b)=>({objetos:[...rua(),...microPatch(),part(a,b,[.1,.08,1.3],[.5,1.45],{params:{tipo:'esfera',tamanho:[.22,.15,.26],cor:'#181b20',apoiada:true},anim:{escala:[[a,.2],[a+(b-a)*.5,1]]}})],fluxos:[flow('asfalto',[-1,.11,1],[1.6,.11,1.6],a,b,{taxa:12,tamanho:.022})],camera:{tipo:'travelling',de:{pos:[1.5,.7,4],olha:'particula'},para:{pos:[.9,.32,2.6],olha:'particula'}}}));
S(5,(a,b)=>({objetos:[...gutter(a,b,false),part(a,b,[.1,.16,2.65],[.8,3.05])],personagens:[],fluxos:[flow('asfalto',[-1,.15,2.5],[1.5,.13,3.1],a,b,{taxa:17,tamanho:.04}),flow('poeira',[.3,.12,2.7],null,a,b,{taxa:10,tamanho:.08,subida:.15,vento:.25})],camera:C([3.4,1.4,7],[.6,.35,3],42)}));
S(6,(a,b)=>({objetos:[...rua(),B('solo-lateral',[5,.025,2],[0,.2,5.6],'#8aa86f'),part(a,b,[0,.16,3.15],[.7,3.3]),...[-1,0,1].map((x,i)=>sphere(`solo-residuo${i}`,[.09,.04,.11],[x,.25,5.1],'#272a2d',{aparece:a+i*.45}))],personagens:[person(a,b,[1.8,.225,4.7],'point')],fluxos:[flow('asfalto',[-.5,.18,3.2],[.5,.31,5.1],a,b,{taxa:15,tamanho:.045,arco:.18})],camera:C([4,2.3,9],[.3,.7,4],42)}));
S(7,(a,b)=>({objetos:[...rua(),car(a,b,[-5,0,0],[4,0])],personagens:[walking(a,b,[.4,.2,4.7],[2.3,4.7])],fluxos:[flow('poeira',[0,.12,1],null,a,b,{taxa:16,tamanho:.09,subida:.6,vento:.5}),flow('asfalto',[0,.10,1],[1.5,.1,1.8],a,b,{taxa:12,tamanho:.025})],camera:C([5,1.3,9],[.4,.95,1.8],42)}));
S(8,(a,b)=>({ambiente:{clima:'chuva',fundo:'cidade',chao:'concreto',horario:'dia'},objetos:[...gutter(a,b),car(a,b,[-5,0,.5],[3,.5])],personagens:[walking(a,b,[-.5,.2,4.8],[1,4.8])],fluxos:[...waterGutter(a,b),flow('agua',[1,.2,.8],[2,.1,2.9],a,b,{taxa:35,tamanho:.04})],camera:C([4,.36,8],[.4,.13,2.5],43),textos:[{texto:'A chuva carrega',de:a,ate:b,estilo:'titulo'}]}));
S(9,(a,b)=>({ambiente:{clima:'chuva'},objetos:[...gutter(a,b),part(a,b,[-2,.17,1.7],[-.7,2.5])],fluxos:[...waterGutter(a,b),pathFlow('agua',[[-3,.13,1],[-1,.13,2.1],[0,.13,3.05]],a,b,{taxa:55,tamanho:.045,velocidade:1.5})],camera:{tipo:'travelling',de:{pos:[.2,.55,4.5],olha:'particula'},para:{pos:[1.1,.6,4.4],olha:'particula'}}}));
S(10,(a,b)=>({ambiente:{clima:'chuva'},objetos:[...gutter(a,b),part(a,b,[-.7,.17,2.5],[.2,3.05])],personagens:[walking(a,b,[2.7,.2,4.8],[3.4,4.8])],fluxos:[...waterGutter(a,b),pathFlow('agua',[[-1.5,.13,2.25],[-.5,.13,2.75],[.5,.13,3.05]],a,b,{taxa:55,tamanho:.045})],camera:{tipo:'travelling',de:{pos:[1.3,.65,4.6],olha:'particula'},para:{pos:[1.8,.65,4.7],olha:'particula'}}}));
S(11,(a,b)=>({ambiente:{clima:'chuva'},objetos:[...gutter(a,b),part(a,b,[.2,.17,3.05],[3.7,3.05])],fluxos:waterGutter(a,b),camera:{tipo:'travelling',de:{pos:[1.2,.65,4.6],olha:'particula'},para:{pos:[4.7,.65,4.6],olha:'particula'}}}));
S(12,(a,b)=>({ambiente:{clima:'chuva'},objetos:[...gutter(a,b),part(a,b,[3.7,.17,3.05],[5.2,3.05],{some:b-.35})],personagens:[person(a,b,[7.4,.2,4.5],'crouch')],fluxos:[...waterGutter(a,b),pathFlow('agua',[[4,.14,3.05],[5,.1,3.05],[5,-.35,3.05]],a,b,{taxa:65,tamanho:.06,velocidade:1.3}),pathFlow('asfalto',[[4,.18,3.05],[5,.1,3.05],[5,-.3,3.05]],a,b,{taxa:8,tamanho:.04})],camera:{tipo:'travelling',de:{pos:[5.3,.78,4.9],olha:'particula'},para:{pos:[5.8,1.05,4.9],olha:[5,.08,3.05]}}}));
S(13,(a,b)=>({ambiente:{clima:'chuva',chao:'concreto'},objetos:[...rua().filter(o=>o.id!=='rua'),B('solo-em-corte',[9,1.15,.8],[0,0,-.9],'#c5ab82',{opacidade:.75}),O('grade-corte','bueiro',[-3,1.2,0]),tube('drenagem',[[-3,1.2,0],[-3,.58,0],[4.6,.58,0]],'#a1b7c0',.31,{opacidade:.32}),part(a,b,[-3,.58,0],[4.5,0]),B('agua-alem',[4,.08,7],[6,.25,0],'#55b4cc',{params:{tipo:'caixa',tamanho:[4,.08,7],cor:'#55b4cc',brilho:true}})],personagens:[person(a,b,[-1.8,0,-2],'point')],fluxos:[pathFlow('agua',[[-3,1.2,0],[-3,.58,0],[4.6,.58,0]],a,b,{taxa:55,tamanho:.065,velocidade:2.2}),pathFlow('asfalto',[[-3,1.2,0],[-3,.58,0],[4.6,.58,0]],a,b,{taxa:5,tamanho:.03,velocidade:1.8})],camera:{tipo:'travelling',de:{pos:[-3,2,6.5],olha:'particula'},para:{pos:[4.5,1.8,6],olha:'particula'}},textos:[{texto:'Da rua ao rio',de:a,ate:b,estilo:'titulo'}]}));
S(14,(a,b)=>({ambiente:{clima:'chuva',fundo:'cidade',chao:'grama'},objetos:[...river(),part(a,b,[2.6,.21,3],[4.2,4.3])],fluxos:[...corrente(a,b),pathFlow('asfalto',[[-1,.39,3],[2.5,.39,3],[4,.19,4.2]],a,b,{taxa:5,tamanho:.03,velocidade:1.2})],camera:{tipo:'travelling',de:{pos:[4.7,.65,7],olha:'particula'},para:{pos:[6.1,1.1,9],olha:'particula'}}}));
S(15,(a,b)=>({ambiente:{clima:'limpo',fundo:'cidade',chao:'grama',horario:'tarde'},objetos:[...rua(),car(a,b,[-4,0,0],[5,0]),B('borda-verde',[7,.025,2],[1,.2,5.8],'#8aaf6d'),...[-.6,.2,1.0].map((x,i)=>sphere(`resto${i}`,[.085,.035,.10],[x,.25,5.3],'#20252a',{aparece:a+i*.35}))],personagens:[walking(a,b,[2.5,.225,4.8],[4,4.8])],fluxos:[flow('asfalto',[0,.12,1],[1,.33,5.2],a,b,{taxa:13,tamanho:.03}),flow('poeira',[0,.13,1],null,a,b,{taxa:10,tamanho:.07,subida:.5,vento:.4})],camera:C([7,3,10],[.8,.6,2.4],42)}));
S(16,(a,b)=>({ambiente:{clima:'limpo',fundo:'cidade',chao:'grama',horario:'tarde'},objetos:[...river(),part(a,b,[4.2,.21,4.3],[5.2,6.3])],personagens:[{...person(a,b,[1,.16,4.8],'point'),acoes:[{clip:'point',de:a,ate:b},{clip:'talk',de:a,ate:b,fala:true,camada:1,mascara:['head','face','armL']}]},walking(a,b,[-1,.16,6.5],[.5,6.5])],fluxos:corrente(a,b),camera:{tipo:'travelling',de:{pos:[14,8,21],olha:[6,.8,0]},para:{pos:[20,13,26],olha:[6,.8,-2]}},textos:[{texto:'Antes de ver o vídeo, onde você achava que essa borracha ia parar?',de:a,ate:b,estilo:'pergunta'}]}));
for(const c of cenas){
 for(const f of c.fluxos||[]){if(f.material==='agua'){f.tamanho=Math.min(f.tamanho??.025,.025);f.dispersao=.018;f.espalha=.035;}if(f.material==='asfalto'){f.tamanho=Math.min(f.tamanho??.025,.035);if(f.caminho)f.dispersao=.015;}}
 if(c.objetos.some(o=>o.id==='sarjeta')){const p=c.objetos.find(o=>o.id==='particula');if(p)p.pos[1]=.205;}
}
cenas[0].elementos=[{tipo:'etiqueta',texto:'NOVO',pos:[.25,.64],tamanho:.85,de:0,ate:3.52},{tipo:'etiqueta',texto:'CARECA',pos:[.75,.64],tamanho:.85,de:0,ate:3.52}];
const sb={versao:1,titulo:'Cadê a borracha do pneu careca?',formato:{largura:1080,altura:1920,fps:30},duracao:60,audio:'narracao-mix.wav',palavras:'palavras.json',legendas:{ativo:false},ambiente:{fundo:'cidade',chao:'concreto',horario:'dia',clima:'limpo',decoracao:false,nuvens:true},qualidade:'alta',cenas};
fs.writeFileSync(path.join(dir,'storyboard.json'),JSON.stringify(sb,null,2)+'\n');
console.log(`Plano de ${frases.length} frases e storyboard de ${cenas.length} cenas prontos; 60 s; sem legendas ou setas.`);

// Assets adicionais low-poly. Origem no chão, frente +Z; medidas em metros.
import { register, bx, cyl, gableRoof, tris } from '../scenery/kit.js';

register('barraca_campo', {
  category:'casas', label:'Barraca de campo', description:'Barraca estilizada de duas águas com entrada frontal; 3 × 2,4 m.',
  params:{cor:['#788e63','cor da lona']}, variants:{medica:{cor:'#f1eee0'}, desgastada:{cor:'#958c6b'}},
  make(g,p) {
    tris(g,p.cor,[[[-1.5,0,-1.2],[-1.5,1.7,0],[-1.5,0,1.2]],[[1.5,0,-1.2],[1.5,1.7,0],[1.5,0,1.2]]]);
    gableRoof(g,{roof:p.cor,wall:p.cor,l:3,s:2.4,h:1.7,y:0,over:0.05,t:0.08});
    bx(g,'#414d3f',0.9,1.1,0.04,0,0,1.21,0.01);
    for(const x of [-1.35,1.35]) bx(g,'#d0c4a0',0.07,1.7,0.07,x,0,0,0.01);
  }
});
register('cancela_entrada', {
  category:'objetos', label:'Cancela de entrada', description:'Poste e braço de cancela agrupados; braço pode ser levantado pelo parâmetro angulo.',
  params:{angulo:[0,'ângulo do braço em graus']}, variants:{aberta:{angulo:70}},
  make(g,p) {
    bx(g,'#535b5c',0.35,1.05,0.45,-1.15,0,0,0.03);
    const arm=bx(g,'#f1eee4',2.5,0.14,0.14,0.1,0.78,0,0.01);
    // Gira em torno da extremidade esquerda mantendo todas as listras juntas.
    const pivot=arm.parent.clone(false); pivot.position.set(-1.15,0.85,0); g.add(pivot); g.remove(arm); arm.position.set(1.25,0,0); pivot.add(arm);
    for(let i=0;i<5;i++) bx(pivot,'#e04b3f',0.25,0.15,0.15,0.35+i*0.45,-0.075,0,0.01);
    pivot.rotation.z=(p.angulo||0)*Math.PI/180;
  }
});
register('barricada_madeira', {
  category:'objetos',label:'Barricada de madeira',description:'Cavalete baixo com tábuas cruzadas, 2 m.',params:{},
  make(g){for(const x of [-0.75,0.75]){bx(g,'#745039',0.12,1.1,0.5,x,0,0,0.02);} for(let i=0;i<3;i++){const b=bx(g,i===1?'#bd8c57':'#a87646',2,0.23,0.12,0,0.2+i*0.31,0,0.02);b.rotation.z=(i-1)*0.08;}}
});
register('sacos_areia', {
  category:'objetos',label:'Barreira de sacos de areia',description:'Sacos empilhados, 1,7 m de largura.',params:{},
  make(g){for(let r=0;r<3;r++)for(let i=0;i<3;i++)bx(g,r%2?'#c9b582':'#d3c39b',0.58,0.2,0.4,(i-1)*0.54+(r%2)*0.1,r*0.2,0,0.08);}
});
register('bloco_concreto', {
  category:'objetos',label:'Bloqueio de concreto',description:'Barreira modular baixa de concreto, 1,8 m.',params:{},
  make(g){bx(g,'#a9aeaa',1.8,0.18,0.65,0,0,0,0.04);bx(g,'#c2c6c1',1.65,0.6,0.4,0,0.18,0,0.04);}
});
register('entulho_obra', {
  category:'objetos',label:'Entulho de obra',description:'Fragmentos estilizados de concreto e tijolo; composição estática.',params:{},
  make(g){const a=[[-.5,0,-.1,.5,.18,.4],[-.15,.03,.15,.48,.22,.35],[.35,0,-.1,.6,.15,.42],[.12,.2,-.15,.4,.16,.3]];a.forEach((v,i)=>{const o=bx(g,i===1?'#bc7054':'#aaa9a1',v[3],v[4],v[5],v[0],v[1],v[2],0.03);o.rotation.y=i*.6;});}
});
register('tambor_descarte', {
  category:'objetos',label:'Tambor de descarte',description:'Tambor com faixa amarela e símbolo de alerta simplificado.',params:{cor:['#d9ba42','cor do tambor']},variants:{azul:{cor:'#568eae'}},
  make(g,p){cyl(g,p.cor,.3,.3,.9,0,0,0,12);cyl(g,'#596266',.31,.31,.07,0,.82,0,12);bx(g,'#253338',.36,.32,.025,0,.35,.3,.01);bx(g,'#f3d757',.08,.18,.03,0,.43,.32,.01);bx(g,'#f3d757',.08,.06,.03,0,.36,.32,.01);}
});
register('maca_medica', {
  category:'objetos',label:'Maca médica',description:'Maca simples com colchão e pernas, 2 m.',params:{},
  make(g){bx(g,'#dae8e4',1.9,.15,.75,0,.75,0,.06);for(const x of [-.75,.75])for(const z of [-.28,.28])bx(g,'#7a898b',.07,.75,.07,x,0,z,.01);bx(g,'#7a898b',2.1,.06,.08,0,.68,.35,.01);}
});
register('kit_medico', {
  category:'objetos',label:'Kit médico',description:'Caixa de primeiros socorros com cruz.',params:{},
  make(g){bx(g,'#f1eee5',.6,.4,.3,0,0,0,.04);bx(g,'#d94c44',.1,.25,.025,0,.08,.16,.01);bx(g,'#d94c44',.25,.09,.025,0,.16,.165,.01);bx(g,'#596968',.25,.06,.08,0,.4,0,.02);}
});
register('galao_agua', {
  category:'objetos',label:'Galão de água',description:'Galão estilizado com tampa e alça.',params:{cor:['#77b7d1','cor']},variants:{opaco:{cor:'#e1e6d9'}},
  make(g,p){bx(g,p.cor,.42,.55,.3,0,0,0,.05);cyl(g,'#e9f2f2',.07,.07,.08,0,.55,0,8);bx(g,'#486c7a',.2,.04,.06,0,.48,-.13,.01);}
});

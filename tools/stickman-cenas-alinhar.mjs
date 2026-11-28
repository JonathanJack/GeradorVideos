import fs from 'node:fs';
import path from 'node:path';
const p=process.argv[2];
if(!p) throw Error('Informe a pasta do projeto.');
const read=f=>JSON.parse(fs.readFileSync(path.join(p,f),'utf8'));
const sb=read('storyboard.json'), voz=read('voz.json'), frases=read('frases.json');
if(sb.motor!=='stickman'||!voz.audio||!Number.isFinite(voz.duracao)||voz.duracao<=0)throw Error('Projeto ou voz inválidos.');
const fps=sb.formato.fps, dur=Math.ceil(voz.duracao*fps)/fps;
const expected=sb.cenas.at(-1).frases.at(-1);
let indice=n=>n-1;
if(frases.length!==expected){
 const paragrafos=fs.readFileSync(path.join(p,'narracao.txt'),'utf8').trim().split(/\r?\n\s*\r?\n/);
 const counts=paragrafos.map(t=>t.split(/[.!?…]+(?:\s|$)/).filter(x=>x.trim()).length);
 if(paragrafos.length!==expected||counts.reduce((a,b)=>a+b,0)!==frases.length)throw Error(`Não foi possível alinhar ${expected} blocos com ${frases.length} frases sem adivinhar.`);
 const offsets=counts.map((_,i)=>counts.slice(0,i).reduce((a,b)=>a+b,0));
 indice=n=>offsets[n-1];
}
const starts=sb.cenas.map((c,i)=>i===0?0:Math.round(frases[indice(c.frases[0])].inicio*fps)/fps);
const bounds=[...starts,dur];
if(bounds.some((v,i)=>!Number.isFinite(v)||(i>0&&v<=bounds[i-1]))) throw Error('Tempos inválidos em frases.json.');
for(const [i,c] of sb.cenas.entries()){
 const oldStart=c.inicio, oldLen=c.fim-c.inicio, start=bounds[i], end=bounds[i+1];
 const map=v=>start+(v-oldStart)/oldLen*(end-start);
 for(const a of [...(c.textos||[]),...(c.personagens||[]).flatMap(p=>p.acoes||[])]){
  if(a.de!==undefined)a.de=map(a.de);
  if(a.ate!==undefined)a.ate=map(a.ate);
 }
 c.inicio=start;c.fim=end;
}
sb.duracao=dur;sb.audio=voz.audio;sb.palavras='palavras.json';
fs.writeFileSync(path.join(p,'storyboard.json'),JSON.stringify(sb,null,2));
console.log(`${sb.cenas.length} cenas sincronizadas; duração ${dur.toFixed(2)} segundos.`);

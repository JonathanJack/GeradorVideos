import {execFileSync} from 'node:child_process';
import {capitulos} from './parques-capitulos.mjs';
for(const cap of capitulos){try{execFileSync(process.execPath,['tools/stickman-documentos.mjs','projects/'+cap.slug],{stdio:'inherit'});}catch{console.warn('Fotos pendentes em '+cap.slug+'; as ilustrações permanecem disponíveis.');}}

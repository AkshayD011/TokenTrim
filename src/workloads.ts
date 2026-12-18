import {modelById,tasks,qualities} from './catalog';
import type {Line} from './schema';
export const defaultLine:Line={model:'gpt-6.3-astra',requests:40000,input:2000,output:300,task:'Chat',quality:'Good enough is fine',prefix:40,batch:10,inferred:[]};
export const exampleLines:Line[]=[{...defaultLine,requests:150000,input:3800,output:450,prefix:50,batch:10},{...defaultLine,model:'claude-opus-5.5',requests:220000,input:900,output:100,task:'Classification / extraction',quality:'Cheapest that works',prefix:25,batch:100}];
// Lightweight check for browser drafts and live previews. The full Zod schema
// is loaded on submission; server-side validation remains authoritative.
const numeric=(v:unknown,min:number,max:number,whole=false):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max&&(!whole||Number.isInteger(v));
const fieldNames=['model','requests','input','output','task','quality','prefix','batch'];
export function isDraftLine(value:unknown):value is Line {
 if(!value||typeof value!=='object')return false;
 const l=value as Partial<Line>;
 const model=typeof l.model==='string'?modelById(l.model):undefined;
 return !!model&&numeric(l.requests,1,100000000,true)&&numeric(l.input,1,100000,true)&&numeric(l.output,1,32000,true)&&l.input+l.output<=model.context&&l.output<=model.maxOutput&&tasks.includes(l.task!)&&qualities.includes(l.quality!)&&numeric(l.prefix,0,100)&&numeric(l.batch,0,100)&&Array.isArray(l.inferred)&&l.inferred.length<=fieldNames.length&&l.inferred.every(f=>fieldNames.includes(f))&&Object.keys(l).every(k=>fieldNames.includes(k)||k==='inferred');
}
export function isDraft(value:unknown):value is Line[]{return Array.isArray(value)&&value.length>=1&&value.length<=8&&value.every(isDraftLine);}

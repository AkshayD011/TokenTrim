import {models,modelById,tierFor, type Model,CHECKED} from './catalog';
import type {Line} from './schema';
export const LEVERS=['Model switch','Routing','Prompt caching','Batch processing'] as const;
export type Lever=typeof LEVERS[number];
export const money=(n:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:n>=100?0:2}).format(n);
const eligible=(l:Line,m:Model)=>l.input+l.output<=m.context&&l.output<=m.maxOutput;
export const baseCost=(l:Line,m:Model,fraction=1)=>l.requests*fraction*(l.input*m.input+l.output*m.output)/1e6;
type Segment={model:Model;share:number};
const cacheCost=(l:Line,m:Model,share:number)=>{
 const base=baseCost(l,m,share),prefix=l.input*l.prefix/100;
 if(m.cache===undefined||prefix<(m.minCache??1024)||l.requests*share<2)return base;
 // 80% repeated-prefix hits, 20% writes/misses; cache write rates explicit when charged.
 const effective=.8*m.cache+.2*(m.write??m.input);
 return base-l.requests*share*prefix*Math.max(0,m.input-effective)/1e6;
};
const cost=(l:Line,s:Segment[],stage:'list'|'cache'|'batch')=>s.reduce((sum,{model:m,share})=>{
 const b=baseCost(l,m,share),c=cacheCost(l,m,share);
 if(stage==='list')return sum+b;
 if(stage==='cache')return sum+c;
 // Don't assume stacked discounts. Pick the cheaper of cache-only and batch-only on eligible traffic.
 const async=Math.min(c,b*(m.batch??1));
 return sum+c*(1-l.batch/100)+async*l.batch/100;
},0);
export function optimizeLine(l:Line){
 const current=modelById(l.model)!;
 const floor=l.quality==='Must stay frontier'?3:l.quality==='Good enough is fine'?2:1;
 const minTier=floor; // keep remains available, but alternatives must meet the stated floor
 const pool=models.filter(m=>eligible(l,m)&&tierFor(m,l.task)>=minTier).sort((a,b)=>baseCost(l,a)-baseCost(l,b)||a.id.localeCompare(b.id));
 const initial=[{model:current,share:1}];
 const baseline=cost(l,initial,'list');
 // Compare replacement and routing as mutually exclusive strategies. No full downgrade + routing credit.
 const plans:{segments:Segment[];kind:'keep'|'switch'|'route'}[]=[{segments:initial,kind:'keep'}];
 for(const m of pool) if(m.id!==current.id&&baseCost(l,m)<baseline)plans.push({segments:[{model:m,share:1}],kind:'switch'});
 const easy=l.task==='Classification / extraction'?.6:l.task==='Chat'||l.task==='Summarisation'||l.task==='RAG / Q&A'?.3:.15;
 // A strict frontier requirement cannot route to an economy model.
 const routeFloor=l.quality==='Must stay frontier'?3:Math.max(1,minTier-1);
 for(const m of models.filter(m=>eligible(l,m)&&tierFor(m,l.task)>=routeFloor&&m.id!==current.id&&baseCost(l,m)<baseline))
  plans.push({segments:[{model:current,share:1-easy},{model:m,share:easy}],kind:'route'});
 const chosen=plans.sort((a,b)=>cost(l,a.segments,'batch')-cost(l,b.segments,'batch')||cost(l,a.segments,'list')-cost(l,b.segments,'list'))[0];
 const list=cost(l,chosen.segments,'list'),cached=cost(l,chosen.segments,'cache'),optimized=cost(l,chosen.segments,'batch');
 const delta=Math.max(0,baseline-list);
 const savings:Record<Lever,number>={'Model switch':chosen.kind==='switch'?delta:0,'Routing':chosen.kind==='route'?delta:0,'Prompt caching':Math.max(0,list-cached),'Batch processing':Math.max(0,cached-optimized)};
 const options=pool.slice(0,3).map(m=>({id:m.id,name:m.name,provider:m.provider,price:baseCost(l,m),tier:tierFor(m,l.task),note:m.note,input:m.input,output:m.output,source:m.source,evidence:m.evidence}));
 const target=chosen.segments.map(s=>({id:s.model.id,name:s.model.name,share:s.share,provider:s.model.provider}));
 return {line:{...l,inferred:[]},current:current.name,provider:current.provider,baseline,optimized,savings,monthlySavings:baseline-optimized,kind:chosen.kind,target,options,
  reason:chosen.kind==='switch'?'Lower list-price model meets the task-specific quality floor; verify on your own eval set.':chosen.kind==='route'? `Route ${Math.round(easy*100)}% of assumed easy requests to a cheaper model, retaining the current model for harder requests; validate the split.`:'Keeping the current model is the best evaluated plan; use eligible pricing levers only.'};
}
export function analyze(lines:Line[]){
 const rows=lines.map(optimizeLine),current=rows.reduce((s,r)=>s+r.baseline,0),optimized=rows.reduce((s,r)=>s+r.optimized,0);
 const monthly=current-optimized,committed=optimized*.2;
 const levers=Object.fromEntries(LEVERS.map(k=>[k,rows.reduce((s,r)=>s+r.savings[k],0)])) as Record<Lever,number>;
 return {version:CHECKED,rows,current,optimized,monthly,annual:monthly*12,percent:current?monthly/current*100:0,committed,withMeterline:optimized-committed,levers};
}
export type Report=ReturnType<typeof analyze>;

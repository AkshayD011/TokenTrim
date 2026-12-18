import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyze,baseCost,optimizeLine,LEVERS} from '../src/engine';
import {modelById,tierFor} from '../src/catalog';
import {defaultLine,exampleLines} from '../src/schema';
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
test('baseline uses requests × billed input/output counts',()=>{close(baseCost({...defaultLine,requests:1000,input:2000,output:500},modelById('gpt-6.3-astra')!),36);});
test('switch and routing never overlap for a workload',()=>{for(const l of exampleLines){const r=optimizeLine(l);assert.ok(r.savings['Model switch']===0||r.savings.Routing===0);}});
test('all levers telescope exactly to baseline minus optimized, no double counting',()=>{for(const l of [...exampleLines,{...defaultLine,batch:100,prefix:100,input:10000}]){const r=optimizeLine(l);close(LEVERS.reduce((s,k)=>s+r.savings[k],0),r.baseline-r.optimized);assert.ok(r.optimized>=0);}});
test('frontier choices satisfy task-specific frontier floor',()=>{const l={...defaultLine,quality:'Must stay frontier' as const};const r=optimizeLine(l);for(const s of r.target)assert.equal(tierFor(modelById(s.id)!,l.task),3);});
test('cache minimum prevents small prefixes claiming savings',()=>{const l={...defaultLine,input:100,prefix:100,batch:0};assert.equal(optimizeLine(l).savings['Prompt caching'],0);});
test('batch does not add a second discount to already cheaper cached traffic',()=>{const l={...defaultLine,model:'ministral-3b',task:'Code generation' as const,quality:'Cheapest that works' as const,requests:100000,input:2000,output:1000,prefix:0,batch:100};const r=optimizeLine(l);close(r.optimized,r.baseline*.5);});
test('zero eligible discount yields no fabricated savings on cheap stack',()=>{const l={...defaultLine,model:'ministral-3b',quality:'Cheapest that works' as const,prefix:0,batch:0};const r=optimizeLine(l);close(r.baseline,r.optimized);});
test('multi-line totals and committed capacity separate',()=>{const r=analyze(exampleLines);close(r.current,r.rows.reduce((s,x)=>s+x.baseline,0));close(r.annual,r.monthly*12);close(r.committed,r.optimized*.2);close(r.withMeterline,r.optimized*.8);});
test('candidate context fits input plus output',()=>{const l={...defaultLine,input:100000,output:32000};const r=optimizeLine(l);for(const o of r.options)assert.ok(modelById(o.id)!.context>=132000);});
test('routing can beat full replacement on mixed complexity without double counting',()=>{
 const l={...defaultLine,quality:'Good enough is fine' as const,task:'Chat' as const,model:'mistral-small-4',input:1000,output:100,prefix:0,batch:0};
 const r=optimizeLine(l);
 assert.equal(r.kind,'route');assert.equal(r.savings['Model switch'],0);assert.ok(r.savings.Routing>0);close(r.target.reduce((s,t)=>s+t.share,0),1);
});
test('cached and batch traffic use best standalone price rather than multiplying discounts',()=>{
 const l={...defaultLine,model:'gpt-6-luna',quality:'Must stay frontier' as const,task:'Chat' as const,input:10000,output:100,requests:10000,prefix:100,batch:100};
 const r=optimizeLine(l);
 const expected=10000*(10000*(.8*.01+.2*.125)+100*.5)/1e6;
 close(r.optimized,expected);close(r.savings['Batch processing'],0);
});

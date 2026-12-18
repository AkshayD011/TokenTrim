export const tasks = ['Chat','Classification / extraction','Summarisation','Code generation','RAG / Q&A','Agentic / multi-step'] as const;
export const qualities = ['Must stay frontier','Good enough is fine','Cheapest that works'] as const;
export type Task = typeof tasks[number];
export type Quality = typeof qualities[number];
export type Tier = 1|2|3;
export type Model = {id:string; name:string; provider:string; input:number; output:number; cache?:number; write?:number; batch?:number; minCache?:number; context:number; maxOutput:number; tiers:readonly Tier[]; source:string; evidence:string; note:string};
const open='https://developers.openai.com/api/docs/pricing', claude='https://platform.claude.com/docs/en/about-claude/pricing', google='https://aistudio.google.com/docs/pricing', mistral='https://docs.mistral.ai/inference/pricing', deep='https://api-docs.deepseek.com/quick_start/pricing/', together='https://docs.together.ai/docs/serverless/models';
const mk=(id:string,name:string,provider:string,input:number,output:number,cache:number|undefined,write:number|undefined,batch:number|undefined,minCache:number,context:number,maxOutput:number,tiers:readonly Tier[],source:string,evidence:string,note:string):Model=>({id,name,provider,input,output,cache,write,batch,minCache,context,maxOutput,tiers,source,evidence,note});
export const models:Model[]=[
 mk('gpt-6.3-astra','GPT-6.3 Astra','OpenAI',8,40,.4,10,.5,1024,1050000,128000,[3,3,3,3,3,3],open,'https://developers.openai.com/api/docs/models/gpt-6.3-astra','Flagship reasoning; higher cost and latency.'),
 mk('gpt-6.2-sol','GPT-6.2 Sol','OpenAI',2,10,.1,2.5,.5,1024,1050000,128000,[2,3,3,2,2,2],open,'https://developers.openai.com/api/docs/models/gpt-6.2-sol','General-purpose workhorse; test difficult coding and agent loops.'),
 mk('gpt-6-luna','GPT-6 Luna','OpenAI',.1,.5,.01,.125,.5,1024,1050000,128000,[1,2,1,1,1,1],open,'https://developers.openai.com/api/docs/models/gpt-6-luna','Economical for narrow tasks; validate ambiguous inputs.'),
 mk('gpt-5.2','GPT-5.2','OpenAI',1.75,14,.175,undefined,.5,1024,400000,128000,[3,3,3,3,3,3],open,'https://developers.openai.com/api/docs/models/gpt-5.2','Earlier flagship; reasoning tokens can increase cost.'),
 mk('claude-fable-5.2','Claude Fable 5.2','Anthropic',8,40,.2,10,.5,4096,1000000,128000,[3,3,3,3,3,3],claude,'https://platform.claude.com/docs/en/models/overview','Long-horizon reasoning; premium.'),
 mk('claude-opus-5.5','Claude Opus 5.5','Anthropic',4,20,.2,5,.5,4096,1000000,128000,[3,3,3,3,3,3],claude,'https://platform.claude.com/docs/en/models/overview','Strong agentic coding and knowledge work.'),
 mk('claude-sonnet-5.5','Claude Sonnet 5.5','Anthropic',2,10,.1,2.5,.5,4096,1000000,128000,[2,3,3,2,2,2],claude,'https://platform.claude.com/docs/en/models/overview','Balanced speed and intelligence.'),
 mk('claude-haiku-5.5','Claude Haiku 5.5','Anthropic',.1,.5,.01,.125,.5,4096,1000000,128000,[1,2,1,1,1,1],claude,'https://platform.claude.com/docs/en/models/overview','High-volume classification; short-context rate.'),
 mk('gemini-4-carbon','Gemini 4 Carbon','Google',4,20,.2,undefined,.5,1024,1000000,128000,[3,3,3,3,3,3],google,'https://aistudio.google.com/docs/models/gemini-4-carbon','Advanced reasoning and coding.'),
 mk('gemini-4-neon','Gemini 4 Neon','Google',3,15,.15,undefined,.5,1024,1000000,128000,[2,3,3,3,2,3],google,'https://aistudio.google.com/docs/models/gemini-4-neon','Fast frontier-level reasoning; validate specific tasks.'),
 mk('gemini-3.1-flash-lite','Gemini 3.1 Flash-Lite','Google',.25,1.5,.025,undefined,.5,1024,1000000,64000,[1,2,1,1,1,1],google,'https://aistudio.google.com/docs/models/gemini-3.1-flash-lite','High-volume simple processing; implicit cache only.'),
 mk('mistral-large-4','Mistral Large 4','Mistral',.7,2.1,.07,undefined,.5,1024,1000000,128000,[2,3,2,2,2,2],mistral,'https://docs.mistral.ai/models/mistral-large-4-0','Hybrid reasoning and multilingual tasks.'),
 mk('mistral-small-4','Mistral Small 4','Mistral',.15,.6,undefined,undefined,.5,1024,256000,64000,[2,2,2,2,2,1],mistral,'https://docs.mistral.ai/models/mistral-small-4-0-26-03/','Hybrid instruct/reasoning; complex agents need evaluation.'),
 mk('ministral-3b','Ministral 3 3B','Mistral',.1,.1,undefined,undefined,.5,1024,256000,32000,[1,1,1,1,1,1],mistral,'https://docs.mistral.ai/models/ministral-3-3b-25-12','Compact model for tightly scoped tasks.'),
 mk('deepseek-v4-pro','DeepSeek V4 Pro','DeepSeek',1.32,3.96,.044,undefined,undefined,1024,1000000,128000,[2,3,2,3,2,3],deep,'https://api-docs.deepseek.com/quick_start/pricing/','Peak pricing; advanced thinking mode.'),
 mk('deepseek-flash-thinking','DeepSeek Flash · thinking','DeepSeek',.3,1.2,.006,undefined,undefined,1024,1000000,128000,[2,2,2,2,2,2],deep,'https://api-docs.deepseek.com/guides/thinking_mode/','Flash with reasoning enabled; include thinking tokens.'),
 mk('deepseek-flash','DeepSeek Flash · non-thinking','DeepSeek',.3,1.2,.006,undefined,undefined,1024,1000000,128000,[1,2,1,1,1,1],deep,'https://api-docs.deepseek.com/guides/thinking_mode/','Same Flash model, reasoning disabled; peak rates.'),
 mk('muse-spark','Muse Spark Open 816B','Together AI',1.25,4.25,.15,undefined,undefined,1024,1048576,64000,[2,2,2,2,2,2],together,together,'Hosted open model; validate tool reliability.'),
 mk('muse-glimmer','Muse Glimmer 30B','Together AI',.35,1.5,.04,undefined,undefined,1024,131072,32000,[1,2,1,1,1,1],together,'https://dev.meta.ai/models/muse-glimmer','Compact hosted model; promising agentic benchmarks, validate hosted quality.'),
 mk('minimax-m3.1-flash','MiniMax M3.1 Flash','Together AI',.15,.6,.015,undefined,undefined,1024,1048576,64000,[1,2,1,1,1,1],together,together,'Lower-cost hosted model; use for narrow, evaluated tasks.')
];
export const providers=[...new Set(models.map(m=>m.provider))];
export const modelById=(id:string)=>models.find(m=>m.id===id);
export const tierFor=(m:Model,task:Task)=>m.tiers[tasks.indexOf(task)];
export const tierLabel=(tier:Tier)=>['','Economy','Balanced','Frontier'][tier];
export const CHECKED='2026-12-18';

import express from 'express';
import {randomUUID,createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {Resvg} from '@resvg/resvg-js';
import {z} from 'zod';
import {workloadSchema,leadSchema} from '../src/schema';
import {analyze,money} from '../src/engine';
import {initDb,reserve,saveReport,getReport,saveLead} from './db';
import {parseIntake,RESERVATION_CENTS} from './intake';
const app=express();
const port=Number(process.env.PORT??3000);
const dev=process.argv.includes('--dev');
const configuredUrl=process.env.PUBLIC_URL||process.env.RENDER_EXTERNAL_URL;
const base=(configuredUrl||`http://localhost:${port}`).replace(/\/$/,'');
if(process.env.NODE_ENV==='production'&&!configuredUrl)throw new Error('PUBLIC_URL or RENDER_EXTERNAL_URL is required in production.');
app.disable('x-powered-by');
if(process.env.TRUST_PROXY==='1')app.set('trust proxy',1);
app.use(express.json({limit:'24kb'}));
app.use((_req,res,next)=>{res.set({'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()'});next();});
await initDb();
const ipKey=(req:express.Request)=>createHash('sha256').update((process.env.RATE_SALT??'dev-local')+(req.ip??'unknown')).digest('hex');
const limit=(kind:string,cap:number)=>async(req:express.Request,res:express.Response,next:express.NextFunction)=>{
 const bucket=new Date().toISOString().slice(0,13);
 if(!await reserve(`${kind}:${bucket}:${ipKey(req)}`,1,cap)){res.status(429).json({error:'Too many requests. Please try again later.'});return;} next();
};
app.get('/api/health',(_req,res)=>res.json({ok:true,aiConfigured:!!process.env.OPENAI_API_KEY,emailConfigured:!!process.env.RESEND_API_KEY}));
app.post('/api/intake',limit('intake',8),async(req,res)=>{
 const input=z.object({description:z.string().trim().min(10).max(4000)}).strict().safeParse(req.body);
 if(!input.success||Buffer.byteLength(input.data.description,'utf8')>6000){res.status(400).json({error:'Describe your workload in 10–4,000 characters (max 6KB).'});return;}
 if(!process.env.OPENAI_API_KEY){res.status(503).json({error:'AI intake is not configured. Use the manual form or sample below.'});return;}
 const day=new Date().toISOString().slice(0,10);
 if(!await reserve('ai-budget:'+day,RESERVATION_CENTS,500)){res.status(429).json({error:'Today’s AI budget is used up. Manual calculation still works.'});return;}
 try{res.json(await parseIntake(input.data.description,process.env.OPENAI_API_KEY));}catch{res.status(502).json({error:'AI could not extract a valid workload. Please use the manual form.'});}
});
app.post('/api/reports',limit('report',40),async(req,res)=>{
 const parsed=workloadSchema.safeParse(req.body?.lines);
 if(!parsed.success){res.status(400).json({error:parsed.error.issues[0].message});return;}
 const id=randomUUID(),report=analyze(parsed.data);
 await saveReport(id,report);
 res.status(201).json({id,report});
});
const uuid=z.string().uuid();
app.get('/api/reports/:id',async(req,res)=>{if(!uuid.safeParse(req.params.id).success){res.status(404).json({error:'Report not found.'});return;}const report=await getReport(req.params.id);if(!report){res.status(404).json({error:'Report not found.'});return;}res.json({id:req.params.id,report});});
app.post('/api/leads',limit('lead',5),async(req,res)=>{
 const parsed=leadSchema.safeParse(req.body);
 if(!parsed.success){res.status(400).json({error:'Check your email and optional details.'});return;}
 const lead=parsed.data,report=await getReport(lead.reportId);
 if(!report){res.status(404).json({error:'Report not found.'});return;}
 if(lead.purpose==='call'&&report.monthly<=1000){res.status(400).json({error:'Call requests are offered for larger savings.'});return;}
 const id=randomUUID();await saveLead(id,lead);
 let emailSent=false;
 if(process.env.RESEND_API_KEY&&process.env.EMAIL_FROM){
  try{const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':id},body:JSON.stringify({from:process.env.EMAIL_FROM,to:[lead.email],subject:'Your TokenTrim report',text:`Your estimated monthly savings: ${money(report.monthly)}. View your report: ${base}/report/${lead.reportId}\n${lead.purpose==='call'?'Your request for a Meterline conversation was recorded.':lead.purpose==='alerts'?'Your price-alert preference was recorded.':'Thanks for trying TokenTrim.'}`}),signal:AbortSignal.timeout(10000)});emailSent=response.ok;}catch{/* lead remains saved */}
 }
 res.status(201).json({saved:true,emailSent});
});
app.get('/og/:id.png',async(req,res)=>{
 if(!uuid.safeParse(req.params.id).success){res.sendStatus(404);return;}
 const r=await getReport(req.params.id);if(!r){res.sendStatus(404);return;}
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#103b32"/><rect x="65" y="65" width="1070" height="500" rx="32" fill="#164a3e" stroke="#52816d"/><text x="115" y="145" font-size="42" font-weight="bold" fill="#e8f8ed" font-family="sans-serif">TokenTrim / Meterline</text><text x="115" y="255" font-size="30" fill="#b9ddd0" font-family="sans-serif">ESTIMATED ANNUAL SAVINGS</text><text x="115" y="375" font-size="92" font-weight="bold" fill="#b9f5a8" font-family="sans-serif">${money(r.annual)}</text><text x="115" y="470" font-size="32" fill="#fff" font-family="sans-serif">${r.percent.toFixed(1)}% lower estimated LLM spend</text><rect x="115" y="510" width="970" height="15" rx="7" fill="#48766a"/><rect x="115" y="510" width="${970*r.percent/100}" height="15" rx="7" fill="#b9f5a8"/></svg>`;
 res.set({'Content-Type':'image/png','Cache-Control':'public, max-age=86400'}).send(new Resvg(svg).render().asPng());
});
const vite=dev?await (await import('vite')).createServer({server:{middlewareMode:true},appType:'custom'}):undefined;
if(vite)app.use(vite.middlewares);else{
 app.use('/assets',express.static(resolve('dist/assets'),{immutable:true,maxAge:'1y',index:false}));
 app.use(express.static(resolve('dist'),{index:false,maxAge:'1h'}));
}
app.get(['/', '/report/:id'],async(req,res)=>{
 let html=await readFile(dev?'index.html':'dist/index.html','utf8');
 if(req.params.id){
  const id=String(req.params.id);
  const r=uuid.safeParse(id).success?await getReport(id):undefined;
  if(!r){res.status(404);}
  else{
   const title=`${money(r.annual)} estimated annual LLM savings | TokenTrim`,url=`${base}/report/${id}`,image=`${base}/og/${id}.png`;
   html=html.replace('<meta property="og:title" content="TokenTrim — Cut your LLM costs">','').replace('<meta property="og:description" content="A free LLM cost optimizer by Meterline.">','').replace('<!--REPORT_META-->',`<meta property="og:title" content="${title}"><meta property="og:description" content="Explore this workload’s model and pricing opportunities."><meta property="og:url" content="${url}"><meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:image" content="${image}">`).replace('<title>TokenTrim — LLM Cost Optimizer</title>',`<title>${title}</title>`);
  }
 }
 if(vite)html=await vite.transformIndexHtml(req.originalUrl,html);
 res.type('html').send(html);
});
app.use('/api',(_req,res)=>res.status(404).json({error:'Not found.'}));
app.use((_req,res)=>res.sendStatus(404));
app.use((err:unknown,_req:express.Request,res:express.Response,_next:express.NextFunction)=>{console.error(err instanceof Error?err.name:'Unknown error');res.status(500).json({error:'Something went wrong. Try again.'});});
app.listen(port,'0.0.0.0',()=>console.log(`TokenTrim running at http://localhost:${port}`));

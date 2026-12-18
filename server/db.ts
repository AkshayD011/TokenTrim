import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import {Pool} from 'pg';
import type {Report} from '../src/engine';
import {z} from 'zod';
import {leadSchema} from '../src/schema';

const url=process.env.DATABASE_URL;
const pool=url?new Pool({connectionString:url}):undefined;
if(process.env.NODE_ENV==='production'&&!pool) throw new Error('DATABASE_URL is required in production.');
let sqlite:DatabaseSync|undefined;
if(!pool){mkdirSync('data',{recursive:true});sqlite=new DatabaseSync(process.env.SQLITE_PATH??'data/local.sqlite');sqlite.exec('PRAGMA journal_mode=WAL;');}
const tables=[
 'CREATE TABLE IF NOT EXISTS reports (id TEXT PRIMARY KEY, payload TEXT NOT NULL, created_at TEXT NOT NULL)',
 'CREATE TABLE IF NOT EXISTS leads (id TEXT PRIMARY KEY, report_id TEXT NOT NULL, email TEXT NOT NULL, company TEXT, role TEXT, spend TEXT, purpose TEXT NOT NULL, created_at TEXT NOT NULL)',
 'CREATE TABLE IF NOT EXISTS quotas (key TEXT PRIMARY KEY, used INTEGER NOT NULL)'
];
export async function initDb(){for(const s of tables){if(pool)await pool.query(s);else sqlite!.exec(s);}}
async function execute(sql:string,args:(string|number|null)[]=[]){
 if(pool){let i=0;return (await pool.query(sql.replace(/\?/g,()=>'$'+(++i)),args)).rows;}
 return sqlite!.prepare(sql).all(...args);
}
export async function reserve(key:string,amount:number,cap:number){
 if(!Number.isSafeInteger(amount)||amount<1||amount>cap)return false;
 // Single atomic conditional upsert, including concurrent workers.
 const rows=await execute('INSERT INTO quotas(key,used) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET used=quotas.used+excluded.used WHERE quotas.used+excluded.used<=? RETURNING used',[key,amount,cap]);
 return rows.length===1;
}
export async function saveReport(id:string,report:Report){await execute('INSERT INTO reports(id,payload,created_at) VALUES(?,?,?) RETURNING id',[id,JSON.stringify(report),new Date().toISOString()]);}
export async function getReport(id:string):Promise<Report|undefined>{const rows=await execute('SELECT payload FROM reports WHERE id=?',[id]);return rows[0]?JSON.parse(String(rows[0].payload)):undefined;}
export async function saveLead(id:string,lead:z.infer<typeof leadSchema>){await execute('INSERT INTO leads(id,report_id,email,company,role,spend,purpose,created_at) VALUES(?,?,?,?,?,?,?,?) RETURNING id',[id,lead.reportId,lead.email,lead.company??null,lead.role??null,lead.spend??null,lead.purpose,new Date().toISOString()]);}

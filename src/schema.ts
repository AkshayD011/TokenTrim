import {z} from 'zod';
import {models,modelById,tasks,qualities} from './catalog';
export const fields=['model','requests','input','output','task','quality','prefix','batch'] as const;
const percentage=z.number().min(0).max(100);
export const lineSchema=z.object({
 model:z.enum(models.map(m=>m.id) as [string,...string[]]),
 requests:z.number().int().min(1).max(100000000),
 input:z.number().int().min(1).max(100000),
 output:z.number().int().min(1).max(32000),
 task:z.enum(tasks),quality:z.enum(qualities),prefix:percentage,batch:percentage,
 inferred:z.array(z.enum(fields)).max(fields.length).default([])
}).strict().superRefine((l,ctx)=>{const m=modelById(l.model)!;if(l.input+l.output>m.context||l.output>m.maxOutput)ctx.addIssue({code:'custom',path:['input'],message:'Input/output exceeds model context limits.'});});
export const workloadSchema=z.array(lineSchema).min(1).max(8);
export const intakeSchema=z.object({lines:workloadSchema}).strict();
export type Line=z.infer<typeof lineSchema>;
export const leadSchema=z.object({reportId:z.string().uuid(),email:z.email().max(254),company:z.string().trim().max(100).optional(),role:z.string().trim().max(80).optional(),spend:z.enum(['','Under $500','$500–$2,000','$2,000–$10,000','$10,000+']).optional(),purpose:z.enum(['report','alerts','call']),website:z.string().max(0).optional()}).strict();
export {defaultLine,exampleLines} from './workloads';

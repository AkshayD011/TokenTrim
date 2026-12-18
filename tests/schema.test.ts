import {test} from 'node:test';
import assert from 'node:assert/strict';
import {intakeSchema,defaultLine,workloadSchema,leadSchema} from '../src/schema';
import {exampleLines,isDraft} from '../src/workloads';
test('valid inferred AI fields are retained',()=>{const result=intakeSchema.parse({lines:[{...defaultLine,inferred:['input','model']}]});assert.deepEqual(result.lines[0].inferred,['input','model']);});
test('rejects invented models and negative token counts',()=>{assert.equal(intakeSchema.safeParse({lines:[{...defaultLine,model:'invented',input:-1}]}).success,false);});
test('rejects strings, unknown fields and too many lines',()=>{assert.equal(intakeSchema.safeParse({lines:[{...defaultLine,requests:'40000'}]}).success,false);assert.equal(intakeSchema.safeParse({lines:[{...defaultLine,price:1}]}).success,false);assert.equal(workloadSchema.safeParse(Array(9).fill(defaultLine)).success,false);});
test('rejects invalid email and bot-filled honeypot',()=>{assert.equal(leadSchema.safeParse({reportId:'bad',email:'wrong',purpose:'report',website:'spam'}).success,false);});
test('browser draft validation agrees with the full schema for persisted draft cases',()=>{for(const draft of [exampleLines,[defaultLine],[],Array(9).fill(defaultLine),[{...defaultLine,requests:0}],[{...defaultLine,prefix:101}],[{...defaultLine,inferred:['bogus']}],[{...defaultLine,model:'bogus'}],[{...defaultLine,task:'unknown'}],[{...defaultLine,price:1}]])assert.equal(isDraft(draft),workloadSchema.safeParse(draft).success);});

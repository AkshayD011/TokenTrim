import {test} from 'node:test';
import assert from 'node:assert/strict';
import {intakeSchema,defaultLine,workloadSchema,leadSchema} from '../src/schema';
test('valid inferred AI fields are retained',()=>{const result=intakeSchema.parse({lines:[{...defaultLine,inferred:['input','model']}]});assert.deepEqual(result.lines[0].inferred,['input','model']);});
test('rejects invented models and negative token counts',()=>{assert.equal(intakeSchema.safeParse({lines:[{...defaultLine,model:'invented',input:-1}]}).success,false);});
test('rejects strings, unknown fields and too many lines',()=>{assert.equal(intakeSchema.safeParse({lines:[{...defaultLine,requests:'40000'}]}).success,false);assert.equal(intakeSchema.safeParse({lines:[{...defaultLine,price:1}]}).success,false);assert.equal(workloadSchema.safeParse(Array(9).fill(defaultLine)).success,false);});
test('rejects invalid email and bot-filled honeypot',()=>{assert.equal(leadSchema.safeParse({reportId:'bad',email:'wrong',purpose:'report',website:'spam'}).success,false);});

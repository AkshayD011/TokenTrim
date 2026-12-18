import {test} from 'node:test';
import assert from 'node:assert/strict';
process.env.SQLITE_PATH=':memory:';
delete process.env.DATABASE_URL;
const {initDb,reserve}=await import('../server/db');
test('daily LLM quota is atomic and fails closed at 33 reservations',async()=>{
 await initDb();
 const reservations=await Promise.all(Array.from({length:100},()=>reserve('daily-intake',15,500)));
 assert.equal(reservations.filter(Boolean).length,33);
 assert.equal(await reserve('daily-intake',15,500),false);
 assert.equal(await reserve('oversize',501,500),false);
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {app} from '../src/app.js';
test('health endpoint',async()=>{
 const server=app.listen(0,'127.0.0.1');
 try {
  await new Promise(resolve=>server.once('listening',resolve));
  const response=await fetch('http://127.0.0.1:'+server.address().port+'/health');
  assert.equal(response.status,200);
  assert.deepEqual(await response.json(),{status:'ok'});
 } finally {server.close();}
});

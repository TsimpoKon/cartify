import {test} from 'node:test';
import assert from 'node:assert/strict';
const base='http://localhost:8080/api';
async function request(path,method='GET',body,token){
 const r=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body===undefined?undefined:JSON.stringify(body)});
 return {status:r.status,data:await r.json()};
}
test('transactional checkout, ownership and inventory',async()=>{
 const register=async(email)=>{const r=await request('/auth/register','POST',{email,password:'Integration-password-123'});assert.equal(r.status,201);return r.data.token;};
 const a=await register('integration-a@example.com'),b=await register('integration-b@example.com');
 const catalog=await request('/products');const p=catalog.data.find(p=>p.name==='Travel Bottle');
 assert.ok(p.stock>=2);
 assert.equal((await request('/admin/products','GET',undefined,a)).status,403);
 assert.equal((await request('/orders','POST',{items:[{id:p.id,quantity:99}]},a)).status,409);
 const order=await request('/orders','POST',{items:[{id:p.id,quantity:2,price_cents:1}]},a);
 assert.equal(order.status,201);assert.equal(order.data.total_cents,p.price_cents*2);
 assert.equal((await request('/orders','GET',undefined,b)).data.length,0);
 assert.equal((await request('/orders','GET',undefined,a)).data[0].id,order.data.id);
 assert.equal((await request('/products')).data.find(x=>x.id===p.id).stock,p.stock-2);
});

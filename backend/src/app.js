import express from 'express';
import helmet from 'helmet';
import {pool} from './db.js';
import {hash,verify,token,auth,admin} from './security.js';
import {normalizeCart} from './checkout.js';
export const app=express();
app.use(helmet());
app.use(express.json({limit:'100kb'}));
app.get('/health',(_req,res)=>res.json({status:'ok'}));
const attempts=new Map();
function limit(req,res,next){
 const now=Date.now();
 for(const [key,value] of attempts)if(value.until<=now)attempts.delete(key);
 const key=req.ip;
 if(!attempts.has(key)&&attempts.size>=10000)return res.sendStatus(429);
 const entry=attempts.get(key)||{count:0,until:now+60000};
 if(++entry.count>10)return res.status(429).json({error:'Try again in one minute'});
 attempts.set(key,entry);next();
}
function credentials(req,res,next){
 const {email,password}=req.body||{};
 if(typeof email!=='string'||email.length>254||!/^\S+@\S+\.\S+$/.test(email)||typeof password!=='string'||password.length<12||password.length>128)return res.status(400).json({error:'Valid email and password of 12–128 characters required'});
 req.body.email=email.trim().toLowerCase();next();
}
app.post('/auth/register',limit,credentials,async(req,res)=>{
 const {email,password}=req.body;
 const result=await pool.query("INSERT INTO users(email,password) VALUES($1,$2) ON CONFLICT(email) DO NOTHING RETURNING id,email,role",[email,hash(password)]);
 if(!result.rowCount)return res.status(409).json({error:'Email already registered'});
 const user=result.rows[0];res.status(201).json({token:token(user),user});
});
app.post('/auth/login',limit,credentials,async(req,res)=>{
 const {email,password}=req.body;
 const user=(await pool.query('SELECT * FROM users WHERE email=$1',[email])).rows[0];
 if(!user||!verify(password,user.password))return res.status(401).json({error:'Invalid credentials'});
 res.json({token:token(user),user:{id:user.id,email:user.email,role:user.role}});
});
app.get('/products',async(_req,res)=>res.json((await pool.query('SELECT * FROM products WHERE active ORDER BY id')).rows));
app.get('/orders',auth,async(req,res)=>res.json((await pool.query('SELECT * FROM orders WHERE user_id=$1 ORDER BY id DESC',[req.user.id])).rows));
app.post('/orders',auth,async(req,res)=>{
 let cart;try{cart=normalizeCart(req.body?.items);}catch(e){return res.status(400).json({error:e.message});}
 const db=await pool.connect();
 try{
 await db.query('BEGIN');
 const items=[];let total=0;
 for(const [id,quantity] of cart){
 const product=(await db.query('SELECT * FROM products WHERE id=$1 AND active FOR UPDATE',[id])).rows[0];
 if(!product||product.stock<quantity){await db.query('ROLLBACK');return res.status(409).json({error:'Product unavailable or insufficient stock'});}
 total+=product.price_cents*quantity;items.push({...product,quantity});
 }
 if(total>2147483647){await db.query('ROLLBACK');return res.status(400).json({error:'Order exceeds limit'});}
 const order=(await db.query('INSERT INTO orders(user_id,total_cents) VALUES($1,$2) RETURNING *',[req.user.id,total])).rows[0];
 for(const item of items){
 await db.query('UPDATE products SET stock=stock-$1 WHERE id=$2',[item.quantity,item.id]);
 await db.query('INSERT INTO order_items(order_id,product_id,name,quantity,price_cents) VALUES($1,$2,$3,$4,$5)',[order.id,item.id,item.name,item.quantity,item.price_cents]);
 }
 await db.query('COMMIT');res.status(201).json(order);
 }catch(e){await db.query('ROLLBACK');throw e;}finally{db.release();}
});
app.get('/admin/products',auth,admin,async(_req,res)=>res.json((await pool.query('SELECT * FROM products ORDER BY id')).rows));
app.get('/admin/orders',auth,admin,async(_req,res)=>res.json((await pool.query('SELECT orders.*,users.email FROM orders JOIN users ON users.id=orders.user_id ORDER BY orders.id DESC')).rows));
function productInput(req,res,next){
 const p=req.body||{};
 if(!['name','description','category'].every(k=>typeof p[k]==='string'&&p[k].trim().length>0&&p[k].length<=500)||!Number.isInteger(p.price_cents)||p.price_cents<1||p.price_cents>10000000||!Number.isInteger(p.stock)||p.stock<0||p.stock>100000||typeof p.active!=='boolean')return res.status(400).json({error:'Invalid product'});
 next();
}
app.post('/admin/products',auth,admin,productInput,async(req,res)=>{
 const p=req.body;res.status(201).json((await pool.query('INSERT INTO products(name,description,category,price_cents,stock,active) VALUES($1,$2,$3,$4,$5,$6) RETURNING *',[p.name,p.description,p.category,p.price_cents,p.stock,p.active])).rows[0]);
});
app.put('/admin/products/:id',auth,admin,productInput,async(req,res)=>{
 const p=req.body;const result=await pool.query('UPDATE products SET name=$1,description=$2,category=$3,price_cents=$4,stock=$5,active=$6 WHERE id=$7 RETURNING *',[p.name,p.description,p.category,p.price_cents,p.stock,p.active,req.params.id]);
 if(!result.rowCount)return res.sendStatus(404);res.json(result.rows[0]);
});
app.use((err,_req,res,_next)=>{if(err.code==='23505')return res.status(409).json({error:'Duplicate value'});if(err.status===400)return res.status(400).json({error:'Invalid request'});console.error(err.message);res.status(500).json({error:'Server error'});});

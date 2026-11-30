import {readFile} from 'node:fs/promises';
import {pool} from './db.js';
import {hash} from './security.js';
try{
 await pool.query(await readFile(new URL('../schema.sql',import.meta.url),'utf8'));
 if(process.env.ADMIN_EMAIL&&process.env.ADMIN_PASSWORD){
 if(process.env.ADMIN_PASSWORD.length<12)throw Error('Admin password must have at least 12 characters');
 await pool.query("INSERT INTO users(email,password,role) VALUES($1,$2,'admin') ON CONFLICT(email) DO NOTHING",[process.env.ADMIN_EMAIL.toLowerCase(),hash(process.env.ADMIN_PASSWORD)]);
 }
}finally{await pool.end();}

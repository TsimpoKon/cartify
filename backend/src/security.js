import {scryptSync,randomBytes,timingSafeEqual} from 'node:crypto';
import jwt from 'jsonwebtoken';
export function hash(password){const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(password,salt,64).toString('hex');}
export function verify(password,stored){const [salt,digest]=stored.split(':');return timingSafeEqual(Buffer.from(digest,'hex'),scryptSync(password,salt,64));}
function secret(){const s=process.env.JWT_SECRET;if(!s||s.length<32)throw Error('JWT_SECRET must be at least 32 characters');return s;}
export function token(user){return jwt.sign({role:user.role},secret(),{subject:String(user.id),issuer:'cartify',expiresIn:'1h',algorithm:'HS256'});}
export function auth(req,res,next){try{const value=req.headers.authorization;if(!value?.startsWith('Bearer '))throw Error();const claims=jwt.verify(value.slice(7),secret(),{algorithms:['HS256'],issuer:'cartify'});req.user={id:Number(claims.sub),role:claims.role};next();}catch{res.status(401).json({error:'Authentication required'});}}
export function admin(req,res,next){if(req.user.role!=='admin')return res.status(403).json({error:'Admin access required'});next();}

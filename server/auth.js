import {createHash,createHmac,randomBytes,scryptSync,timingSafeEqual} from 'node:crypto';
import {HttpError} from './validation.js';
const hash=v=>createHash('sha256').update(v).digest('hex');
const equal=(a,b)=>timingSafeEqual(Buffer.from(hash(a),'hex'),Buffer.from(hash(b),'hex'));
export function getConfig(env=process.env){
 const email=(env.ADMIN_EMAIL||'').trim().toLowerCase();
 const password=env.ADMIN_PASSWORD||'';
 const passwordHash=env.ADMIN_PASSWORD_HASH||'';
 const validHash=/^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/.test(passwordHash);
 return {email,password,passwordHash,configured:Boolean(email&&email.includes('@')&&(validHash||(!passwordHash&&password.length>=16))),secret:env.APP_SECRET||passwordHash||password||'unconfigured-public-request'};
}
export function hashPassword(password){const salt=randomBytes(16).toString('hex');return 'scrypt$'+salt+'$'+scryptSync(password,salt,64).toString('hex');}
export function verifyPassword(config,password){
 if(typeof password!=='string'||password.length>512)return false;
 if(config.passwordHash){const [,salt,expected]=config.passwordHash.split('$');if(!salt||!expected||!config.configured)return false;return timingSafeEqual(scryptSync(password,salt,64),Buffer.from(expected,'hex'));}
 return equal(config.password,password);
}
const secure=req=>new URL(req.url).protocol==='https:'||process.env.VERCEL==='1';
const cookieName=req=>secure(req)?'__Host-vg_session':'vg_session';
const cookie=(req,token,seconds)=>cookieName(req)+'='+token+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+seconds+(secure(req)?'; Secure':'');
function readCookie(req){const name=cookieName(req);return (req.headers.get('cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.slice(name.length+1)||'';}
export function assertOrigin(req){const origin=req.headers.get('origin');if(!origin||origin!==new URL(req.url).origin)throw new HttpError(403,'Request origin not permitted.');}
export async function rateLimit(db,req,config,kind,max,minutes=15){
 const ip=(req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-forwarded-for')||'local').split(',')[0].trim().slice(0,128);
 const duration=minutes*60000;const window=Math.floor(Date.now()/duration);
 const digest=createHmac('sha256',config.secret).update(ip).digest('hex');
 const bucket=kind+':'+digest+':'+window;
 const expiry=new Date((window+1)*duration).toISOString();
 const {rows}=await db.query('INSERT INTO vg_limits(bucket,count,expires_at) VALUES($1,1,$2) ON CONFLICT(bucket) DO UPDATE SET count=vg_limits.count+1 RETURNING count',[bucket,expiry]);
 if(rows[0].count>max)throw new HttpError(429,'Too many requests. Please try again later.');
 await db.query("DELETE FROM vg_limits WHERE expires_at<now()-interval '1 day'");
}
export async function login(db,req,config,body){
 if(!config.configured)throw new HttpError(503,'Administrator access has not been configured.');
 await rateLimit(db,req,config,'login',5,15);
 // Check password even for the wrong email, avoiding an account-dependent timing shortcut.
 const valid=verifyPassword(config,body.password);
 if(typeof body.email!=='string'||!equal(body.email.trim().toLowerCase(),config.email)||!valid)throw new HttpError(401,'Incorrect email or password.');
 const token=randomBytes(32).toString('hex');const expires=new Date(Date.now()+8*3600000);
 await db.query('DELETE FROM vg_sessions WHERE expires_at<now() OR email<>$1',[config.email]);
 await db.query('INSERT INTO vg_sessions(token_hash,email,expires_at) VALUES($1,$2,$3)',[hash(token),config.email,expires]);
 return {cookie:cookie(req,token,28800),email:config.email};
}
export async function session(db,req,config){
 if(!config.configured)throw new HttpError(503,'Administrator access has not been configured.');
 const token=readCookie(req);if(!/^[a-f0-9]{64}$/.test(token))throw new HttpError(401,'Sign in required.');
 const {rows}=await db.query('SELECT email FROM vg_sessions WHERE token_hash=$1 AND expires_at>now() AND email=$2',[hash(token),config.email]);
 if(!rows.length)throw new HttpError(401,'Session expired. Sign in again.');return rows[0];
}
export async function logout(db,req){const token=readCookie(req);if(/^[a-f0-9]{64}$/.test(token))await db.query('DELETE FROM vg_sessions WHERE token_hash=$1',[hash(token)]);return cookie(req,'',0);}

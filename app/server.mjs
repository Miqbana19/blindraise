import http from 'node:http';import crypto from 'node:crypto';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
let raise={id:'BR-1',token:'$SEALED',target:100,deadline:Date.now()+7*864e5,status:'open',contribs:[]};
const band=t=>t>=100?100:t>=75?75:t>=50?50:t>=25?25:0;
const total=()=>raise.contribs.filter(c=>!c.refunded).reduce((s,c)=>s+c.amount,0);
const pub=()=>({id:raise.id,token:raise.token,status:raise.status,progressBand:band(total()/raise.target*100),contributors:raise.contribs.length,deadline:raise.deadline,commitments:raise.contribs.map(c=>({commitment:c.commitment,refunded:!!c.refunded}))});
const send=(r,c,o)=>{r.writeHead(c,{'content-type':'application/json'});r.end(JSON.stringify(o))};
const body=q=>new Promise(res=>{let d='';q.on('data',c=>d+=c);q.on('end',()=>res(JSON.parse(d||'{}')))});
export const handler=async(q,r)=>{const u=new URL(q.url,'http://x');
 if(u.pathname==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(html)}
 if(u.pathname==='/api/health')return send(r,200,{ok:true,app:'BlindRaise'});
 if(u.pathname==='/api/raise'&&q.method==='GET')return send(r,200,pub());
 if(u.pathname==='/api/contribute'&&q.method==='POST'){const b=await body(q);if(raise.status!=='open')return send(r,409,{error:'raise closed'});
  const amount=Number(b.amount);if(!(amount>0))return send(r,400,{error:'amount>0'});
  const salt=crypto.randomBytes(16).toString('hex');const commitment=crypto.createHash('sha256').update(amount+':'+salt).digest('hex');
  const code=crypto.randomBytes(8).toString('hex');raise.contribs.push({amount,salt,commitment,codeHash:crypto.createHash('sha256').update(code).digest('hex')});
  if(total()>=raise.target)raise.status='funded-launch-ready';
  return send(r,200,{commitment,refundCode:code,progressBand:pub().progressBand,status:raise.status})}
 if(u.pathname==='/api/close'&&q.method==='POST'){if(total()<raise.target){raise.status='failed-refunding';raise.contribs.forEach(c=>c.refunded=true)}return send(r,200,pub())}
 if(u.pathname==='/api/refund'&&q.method==='POST'){const b=await body(q);const h=crypto.createHash('sha256').update(b.code||'').digest('hex');
  const c=raise.contribs.find(x=>x.codeHash===h);if(!c)return send(r,403,{error:'bad code'});
  return send(r,200,{refunded:!!c.refunded,amount:c.amount,commitment:c.commitment,verified:crypto.createHash('sha256').update(c.amount+':'+c.salt).digest('hex')===c.commitment})}
 send(r,404,{error:'not found'})};
if(process.argv[1]===fileURLToPath(import.meta.url))http.createServer(handler).listen(process.env.PORT||3000);

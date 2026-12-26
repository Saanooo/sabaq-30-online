// سباق الثلاثين ثانية – أونلاين | Cloudflare Worker + D1
import Q from './questions.js';
const COUNTRIES={SY:{name:'سوريا',cur:'ل.س',factor:0.18,rate:2500},EG:{name:'مصر',cur:'ج.م',factor:0.35,rate:54},JO:{name:'الأردن',cur:'د.أ',factor:0.6,rate:0.77},LB:{name:'لبنان',cur:'ل.ل',factor:0.25,rate:95000},IQ:{name:'العراق',cur:'د.ع',factor:0.4,rate:1450},MA:{name:'المغرب',cur:'د.م.',factor:0.45,rate:10.8},DZ:{name:'الجزائر',cur:'د.ج',factor:0.4,rate:145},TN:{name:'تونس',cur:'د.ت',factor:0.45,rate:3.4},SA:{name:'السعودية',cur:'ر.س',factor:1,rate:4.1},AE:{name:'الإمارات',cur:'د.إ',factor:1,rate:4},QA:{name:'قطر',cur:'ر.ق',factor:1,rate:4},KW:{name:'الكويت',cur:'د.ك',factor:1,rate:0.34},DE:{name:'ألمانيا',cur:'€',factor:1,rate:1},EU:{name:'أوروبا',cur:'€',factor:1,rate:1},US:{name:'أمريكا',cur:'$',factor:1.1,rate:1.08},TR:{name:'تركيا',cur:'₺',factor:0.5,rate:38}};
const ITEMS=[
{id:'phoenix',type:'avatar',name:'العنقاء النارية',icon:'phoenix',rarity:'أسطوري',eur:4.99},
{id:'dragon',type:'avatar',name:'التنين الذهبي',icon:'dragon',rarity:'أسطوري',eur:4.99},
{id:'lion',type:'avatar',name:'الأسد الملك',icon:'lion',rarity:'ملحمي',eur:2.99},
{id:'wolf',type:'avatar',name:'ذئب الليل',icon:'wolf',rarity:'ملحمي',eur:2.99},
{id:'falcon',type:'avatar',name:'الصقر الحر',icon:'falcon',rarity:'نادر',eur:1.99},
{id:'knight',type:'avatar',name:'الفارس',icon:'knight',rarity:'نادر',eur:1.99},
{id:'astronaut',type:'avatar',name:'رائد الفضاء',icon:'astronaut',rarity:'ملحمي',eur:2.99},
{id:'emperor',type:'avatar',name:'الإمبراطور',icon:'emperor',rarity:'أسطوري',eur:5.99},
{id:'frame-gold',type:'frame',name:'إطار ذهبي متوهج',icon:'gold',rarity:'ملحمي',eur:1.99},
{id:'frame-fire',type:'frame',name:'إطار اللهب',icon:'fire',rarity:'أسطوري',eur:3.99},
{id:'frame-ice',type:'frame',name:'إطار الجليد',icon:'ice',rarity:'نادر',eur:0.99},
{id:'title-king',type:'title',name:'ملك المعلومات',icon:'👑',rarity:'أسطوري',eur:2.99},
{id:'title-fast',type:'title',name:'سريع البديهة',icon:'⚡',rarity:'نادر',eur:0.99},
{id:'title-legend',type:'title',name:'أسطورة الثلاثين',icon:'🏆',rarity:'أسطوري',eur:3.99},
{id:'pack-1000',type:'pack',name:'حزمة 1000 نجمة',icon:'⭐',rarity:'حزمة',eur:1,stars:1000},
{id:'pack-5500',type:'pack',name:'حزمة 5500 نجمة',icon:'🌟',rarity:'حزمة',eur:5,stars:5500},
];
const MODES=[['know','ماذا تعرف؟'],['auction','المزاد'],['bell','الجرس'],['picture','الصورة والكلمة'],['tf','صح أم خطأ'],['order','رتّبها'],['quote','من القائل؟'],['proverb','أكمل المثل'],['category','تحدي الفئة'],['golden','الجولة الذهبية']];
const ROUNDS={know:1,auction:3,bell:5,picture:4,tf:5,order:3,quote:4,proverb:4,category:4,golden:3};

const now=()=>Date.now();
async function hash(p){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('sabaq30:'+p));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const token=()=>[...crypto.getRandomValues(new Uint8Array(24))].map(x=>x.toString(16).padStart(2,'0')).join('');
function priceFor(item,country){const c=COUNTRIES[country]||COUNTRIES.EU;let v=item.eur*c.factor*c.rate;v=c.rate>=100?Math.round(v/500)*500:Math.round(v*100)/100;return{amount:v,currency:c.cur,eur:item.eur,stars:Math.round(item.eur*1000)}}
function pubUser(u){return{id:u.id,username:u.username,name:u.name,country:u.country,stars:u.stars,points:u.points,games:u.games,wins:u.wins,avatar:u.avatar,frame:u.frame,title:u.title,dev:!!u.dev,level:1+Math.floor(u.points/500)}}
const json=(code,obj)=>new Response(JSON.stringify(obj),{status:code,headers:{'Content-Type':'application/json; charset=utf-8'}});
let DB;
const one=async(sql,...a)=>DB.prepare(sql).bind(...a).first();
const all=async(sql,...a)=>(await DB.prepare(sql).bind(...a).all()).results;
const run=async(sql,...a)=>DB.prepare(sql).bind(...a).run();
const owned=async uid=>(await all('SELECT item FROM purchases WHERE user_id=?',uid)).map(r=>r.item);
async function auth(req){const t=(req.headers.get('authorization')||'').replace('Bearer ','');if(!t)return null;const s=await one('SELECT user_id FROM sessions WHERE token=?',t);if(!s)return null;return one('SELECT * FROM users WHERE id=?',s.user_id)}
async function getRoom(code){const r=await one('SELECT * FROM rooms WHERE code=?',code);if(!r)return null;r.state=JSON.parse(r.state);return r}
const saveRoom=r=>run('UPDATE rooms SET state=? WHERE code=?',JSON.stringify(r.state),r.code);
async function playersOf(st){const out=[];for(const id of st.players){const u=await one('SELECT * FROM users WHERE id=?',id);if(u)out.push({...pubUser(u),score:st.scores[id]||0,ready:!!st.ready?.[id]})}return out}
function newQuestion(mode,cat){
  if(mode==='tf'){const[q,a]=Q.pick(Q.tf);return{cat:'صح أم خطأ',q,options:['صح','خطأ'],answer:a?0:1}}
  if(mode==='quote'){const[q,a,w]=Q.pick(Q.quotes);return Q.mcq('من القائل؟',q,a,w)}
  if(mode==='proverb'){const[q,a,w]=Q.pick(Q.proverbs);return Q.mcq('أكمل المثل',q,a,w)}
  if(mode==='picture'){const[e,a,w]=Q.pick(Q.picture);return Q.mcq('الصورة والكلمة',e+'  ماذا تعني هذه الصور؟',a,w)}
  if(mode==='order'){const[q,items]=Q.pick(Q.orders);return{cat:'رتّبها',q,items:Q.shuffle(items),correct:items}}
  if(mode==='auction'){const[topic,good,bad]=Q.pick(Q.auctions);return{cat:'المزاد',q:topic,options:Q.shuffle([...good,...bad]),good}}
  return Q.genQuestion(mode==='category'?cat:null);
}
function startRound(st){
  const mode=st.modes[st.modeIndex];
  st.mode=mode;st.phase='question';st.answers={};st.buzz=null;st.bids={};st.passed={};st.currentBid=0;st.bidder=null;st.picks=[];st.reveal=null;st.auctionPicking=false;st.knowFlash=null;st.knowWinner=null;
  st.question=newQuestion(mode,st.category);
  st.deadline=now()+(mode==='auction'?20000:mode==='know'?KNOW_TIME:30000);
  if(mode==='know'){st.knowErrors={};st.players.forEach(id=>st.knowErrors[id]=0);st.knowTurn=st.players[0]}
  if(mode==='category'&&st.round===0&&!st.category){st.phase='pickcat';st.deadline=now()+15000;st.catPicks={}}
}

const KNOW_TIME=10000,KNOW_MAX_ERRORS=3,KNOW_WIN_POINTS=30;
function knowAlive(st){return st.players.filter(id=>(st.knowErrors?.[id]||0)<KNOW_MAX_ERRORS)}
function knowNext(st){
  const alive=knowAlive(st);
  if(alive.length<=1){const w=alive[0]||null;if(w)st.scores[w]=(st.scores[w]||0)+KNOW_WIN_POINTS;st.knowWinner=w;st.phase='reveal';st.reveal={correctText:'نقطة الجولة للفائز',answer:null,knowWinner:w};st.deadline=now()+3000;return}
  let i=st.players.indexOf(st.knowTurn);
  do{i=(i+1)%st.players.length}while((st.knowErrors[st.players[i]]||0)>=KNOW_MAX_ERRORS);
  st.knowTurn=st.players[i];st.question=newQuestion('know');st.answers={};st.knowFlash=null;st.phase='question';st.deadline=now()+KNOW_TIME;
}
function knowJudge(st,choice){
  const pid=st.knowTurn,correct=choice!==null&&choice!==undefined&&choice===st.question.answer;
  if(!correct)st.knowErrors[pid]=(st.knowErrors[pid]||0)+1;
  st.knowFlash={player:pid,choice:choice??null,correct,answer:st.question.answer,correctText:st.question.options[st.question.answer],timeout:choice===null||choice===undefined,errors:st.knowErrors[pid]};
  st.phase='knowflash';st.deadline=now()+800;
  return st.knowFlash;
}
async function finishMatch(st){
  st.phase='finished';
  const sorted=[...st.players].sort((a,b)=>(st.scores[b]||0)-(st.scores[a]||0));
  st.winner=sorted[0];
  for(const id of st.players){const bonus=id===st.winner?50:0;await run('UPDATE users SET points=points+?,stars=stars+?,games=games+1,wins=wins+? WHERE id=?',st.scores[id]||0,(st.scores[id]||0)+bonus,id===st.winner?1:0,id)}
}
async function advance(st){
  st.round++;
  if(st.round>=ROUNDS[st.modes[st.modeIndex]]){st.modeIndex++;st.round=0;st.category=null;
    if(st.modeIndex>=st.modes.length)return finishMatch(st);}
  startRound(st);
}
function reveal(st){
  const mode=st.mode,q=st.question;let correctText='';
  if(mode==='auction'){
    const good=st.picks.filter(p=>q.good.includes(p)).length;
    const pts=st.bidder&&good>=st.currentBid?30:0;
    if(st.bidder)st.scores[st.bidder]=(st.scores[st.bidder]||0)+(pts||-10);
    correctText=`أصاب ${good} من ${st.currentBid}`;
  }else if(mode==='order'){
    for(const id of st.players){const a=st.answers[id];if(a&&JSON.stringify(a)===JSON.stringify(q.correct))st.scores[id]=(st.scores[id]||0)+20}
    correctText=q.correct.join(' ← ');
  }else{
    const base=mode==='golden'?30:mode==='category'?20:10;
    for(const id of st.players){const a=st.answers[id];if(a&&a.choice===q.answer){const speed=Math.max(0,Math.round((st.deadline-a.at)/3000));st.scores[id]=(st.scores[id]||0)+base+speed}else if(mode==='bell'&&a&&a.choice!==undefined)st.scores[id]=(st.scores[id]||0)-5}
    correctText=q.options[q.answer];
  }
  st.phase='reveal';st.reveal={correctText,answer:q.answer};st.deadline=now()+3500;
}
async function tick(st){
  if(!st||st.phase==='lobby'||st.phase==='finished')return;
  if(now()<st.deadline){
    if(st.phase==='question'&&st.mode!=='auction'&&st.mode!=='bell'&&st.mode!=='know'){
      const answered=st.players.filter(id=>st.answers[id]).length;
      if(answered>=st.players.length)reveal(st);
    }
    return;
  }
  if(st.phase==='knowflash'){knowNext(st);return}
  if(st.phase==='question'&&st.mode==='know'){knowJudge(st,null);return}
  if(st.phase==='pickcat'){const picks=Object.values(st.catPicks||{});st.category=picks[0]||'جغرافيا';st.question=Q.genQuestion(st.category);st.phase='question';st.deadline=now()+30000;return}
  if(st.phase==='question'){
    if(st.mode==='auction'&&st.bidder&&!st.auctionPicking){st.auctionPicking=true;st.deadline=now()+30000;return}
    reveal(st);return;
  }
  if(st.phase==='reveal')await advance(st);
}
const api={
 async register(b){const{username,password,name,country}=b;if(!username||!password)return json(400,{error:'أدخل اسم المستخدم وكلمة السر'});
  if(await one('SELECT id FROM users WHERE username=?',username))return json(400,{error:'اسم المستخدم مستخدم'});
  const info=await run('INSERT INTO users(username,pass,name,country,created) VALUES(?,?,?,?,?)',username,await hash(password),name||username,COUNTRIES[country]?country:'SY',now());
  const t=token();await run('INSERT INTO sessions VALUES(?,?)',t,info.meta.last_row_id);
  return json(200,{token:t,user:pubUser(await one('SELECT * FROM users WHERE id=?',info.meta.last_row_id))})},
 async login(b){const u=await one('SELECT * FROM users WHERE username=? AND pass=?',b.username,await hash(b.password||''));if(!u)return json(401,{error:'بيانات الدخول غير صحيحة'});
  const t=token();await run('INSERT INTO sessions VALUES(?,?)',t,u.id);return json(200,{token:t,user:pubUser(u)})},
 async me(b,u){return json(200,{user:pubUser(u),owned:await owned(u.id),items:ITEMS.map(i=>({...i,price:priceFor(i,u.country)})),countries:Object.entries(COUNTRIES).map(([k,v])=>({code:k,name:v.name})),modes:MODES})},
 async setcountry(b,u){if(COUNTRIES[b.country])await run('UPDATE users SET country=? WHERE id=?',b.country,u.id);return json(200,{ok:true})},
 async developer(b,u){if(b.code!=='BO-HASSAN-2026')return json(403,{error:'كود غير صحيح'});await run('UPDATE users SET dev=1 WHERE id=?',u.id);
  for(const i of ITEMS)if(i.type!=='pack')await run('INSERT OR IGNORE INTO purchases VALUES(?,?)',u.id,i.id);return json(200,{ok:true})},
 async buy(b,u){const item=ITEMS.find(i=>i.id===b.item);if(!item)return json(404,{error:'عنصر غير موجود'});
  const stars=Math.round(item.eur*1000);
  if(!u.dev&&u.stars<stars)return json(400,{error:'نجومك لا تكفي'});
  if(!u.dev)await run('UPDATE users SET stars=stars-? WHERE id=?',stars,u.id);
  if(item.type==='pack')await run('UPDATE users SET stars=stars+? WHERE id=?',item.stars,u.id);
  else await run('INSERT OR IGNORE INTO purchases VALUES(?,?)',u.id,item.id);
  return json(200,{ok:true})},
 async equip(b,u){const item=ITEMS.find(i=>i.id===b.item);if(!item||item.type==='pack')return json(400,{error:'لا يمكن تجهيزه'});
  if(!u.dev&&!(await owned(u.id)).includes(item.id)&&!(item.type==='avatar'&&item.id==='phoenix'))return json(403,{error:'لا تملك هذا العنصر'});
  const col=item.type==='avatar'?'avatar':item.type==='frame'?'frame':'title';
  await run(`UPDATE users SET ${col}=? WHERE id=?`,item.type==='title'?item.name:item.id,u.id);return json(200,{ok:true})},
 async checkout(b,u){const item=ITEMS.find(i=>i.id===b.item);if(!item)return json(404,{error:'عنصر غير موجود'});
  const p=priceFor(item,u.country);
  await run('INSERT INTO orders(user_id,item,amount,currency,method,status,created) VALUES(?,?,?,?,?,?,?)',u.id,item.id,p.amount,p.currency,b.method||'card','pending_setup',now());
  return json(200,{ok:true,message:'الدفع الحقيقي سيُفعّل عند ربط حساب التاجر (PayPal/Stripe). لم يُخصم أي مبلغ.'})},
 async search(b,u){const rows=await all('SELECT * FROM users WHERE username LIKE ? AND id!=? LIMIT 20','%'+(b.q||'')+'%',u.id);return json(200,{users:rows.map(pubUser)})},
 async friend(b,u){if(b.action==='request')await run('INSERT OR IGNORE INTO friends VALUES(?,?,?)',u.id,b.id,'pending');
  else if(b.action==='accept')await run("UPDATE friends SET status='accepted' WHERE a=? AND b=?",b.id,u.id);
  else if(b.action==='reject'||b.action==='remove')await run('DELETE FROM friends WHERE (a=? AND b=?) OR (a=? AND b=?)',u.id,b.id,b.id,u.id);
  return json(200,{ok:true})},
 async friends(b,u){const rows=await all('SELECT * FROM friends WHERE a=? OR b=?',u.id,u.id);const out=[];
  for(const r of rows){const other=r.a===u.id?r.b:r.a;const ou=await one('SELECT * FROM users WHERE id=?',other);out.push({user:pubUser(ou),status:r.status,incoming:r.b===u.id&&r.status==='pending'})}
  return json(200,{friends:out})},
 async leaderboard(b,u){const rows=await all('SELECT * FROM users ORDER BY points DESC LIMIT 20');return json(200,{users:rows.map(pubUser)})},
 async createroom(b,u){let code;do{code=String(Math.floor(1000+Math.random()*9000))}while(await getRoom(code));
  const st={host:u.id,players:[u.id],modes:['know','auction','bell'],phase:'lobby',scores:{[u.id]:0},modeIndex:0,round:0};
  await run('INSERT INTO rooms VALUES(?,?,?,?)',code,u.id,JSON.stringify(st),now());return json(200,{code})},
 async joinroom(b,u){const r=await getRoom(b.code);if(!r)return json(404,{error:'الغرفة غير موجودة'});
  if(!r.state.players.includes(u.id)){if(r.state.players.length>=4)return json(400,{error:'الغرفة ممتلئة (4 لاعبين)'});if(r.state.phase!=='lobby')return json(400,{error:'المباراة بدأت'});r.state.players.push(u.id);r.state.scores[u.id]=0;await saveRoom(r)}
  return json(200,{code:b.code})},
 async room(b,u){const r=await getRoom(b.code);if(!r)return json(404,{error:'الغرفة غير موجودة'});await tick(r.state);await saveRoom(r);
  const st={...r.state};if(st.question&&st.phase!=='reveal'){const q={...st.question};delete q.answer;delete q.good;delete q.correct;st.question=q}
  return json(200,{code:r.code,state:st,players:await playersOf(r.state),serverNow:now()})},
 async setmodes(b,u){const r=await getRoom(b.code);if(!r||r.state.host!==u.id)return json(403,{error:'المضيف فقط'});
  let modes=(b.modes||[]).filter(m=>MODES.some(x=>x[0]===m));if(!modes.length)modes=['know'];
  modes=modes.filter(m=>m!=='golden');if((b.modes||[]).includes('golden'))modes.push('golden');
  r.state.modes=modes;await saveRoom(r);return json(200,{ok:true})},
 async start(b,u){const r=await getRoom(b.code);if(!r||r.state.host!==u.id)return json(403,{error:'المضيف فقط'});
  if(r.state.players.length<2)return json(400,{error:'تحتاج لاعبين على الأقل'});
  r.state.scores={};r.state.players.forEach(id=>r.state.scores[id]=0);r.state.modeIndex=0;r.state.round=0;r.state.category=null;startRound(r.state);await saveRoom(r);return json(200,{ok:true})},
 async answer(b,u){const r=await getRoom(b.code);if(!r)return json(404,{error:'الغرفة غير موجودة'});const st=r.state;await tick(st);
  if(st.phase==='question'&&st.mode==='know'){
    if(st.knowTurn!==u.id){await saveRoom(r);return json(400,{error:'مو دورك، انتظر سؤالك'})}
    const flash=knowJudge(st,b.choice);await saveRoom(r);return json(200,{ok:true,flash})}
  else if(st.phase==='pickcat'){st.catPicks[u.id]=b.choice}
  else if(st.phase==='question'){
    if(st.mode==='bell'){if(st.buzz&&st.buzz!==u.id)return json(400,{error:'سبقك لاعب آخر'});st.buzz=u.id;st.answers[u.id]={choice:b.choice,at:now()};reveal(st)}
    else if(st.mode==='order'){st.answers[u.id]=b.choice}
    else if(st.mode!=='auction'){st.answers[u.id]={choice:b.choice,at:now()}}
  }
  await tick(st);await saveRoom(r);return json(200,{ok:true})},
 async buzz(b,u){const r=await getRoom(b.code);if(!r)return json(404,{error:'الغرفة غير موجودة'});const st=r.state;
  if(st.phase==='question'&&st.mode==='bell'&&!st.buzz){st.buzz=u.id;st.deadline=Math.min(st.deadline,now()+10000)}await saveRoom(r);return json(200,{ok:true,buzz:st.buzz})},
 async bid(b,u){const r=await getRoom(b.code);if(!r)return json(404,{error:'الغرفة غير موجودة'});const st=r.state;
  if(st.phase==='question'&&st.mode==='auction'&&!st.auctionPicking){
    if(b.pass){st.passed[u.id]=true;if(st.players.every(id=>st.passed[id]||id===st.bidder)&&st.bidder){st.auctionPicking=true;st.deadline=now()+30000}else if(st.players.every(id=>st.passed[id]))reveal(st)}
    else if(!st.passed[u.id]&&st.bidder!==u.id&&b.amount>st.currentBid&&b.amount<=Math.min(10,(st.question.options||[]).length||10)){st.currentBid=b.amount;st.bidder=u.id;st.deadline=now()+12000}
  }await saveRoom(r);return json(200,{ok:true,currentBid:st.currentBid,bidder:st.bidder,passed:st.passed,auctionPicking:st.auctionPicking,deadline:st.deadline,serverNow:now()})},
 async picks(b,u){const r=await getRoom(b.code);if(!r)return json(404,{error:'الغرفة غير موجودة'});const st=r.state;
  if(st.mode==='auction'&&st.bidder===u.id){st.picks=b.picks||[];if(b.done)reveal(st)}await saveRoom(r);return json(200,{ok:true})},
 async leave(b,u){const r=await getRoom(b.code);if(r){r.state.players=r.state.players.filter(id=>id!==u.id);await saveRoom(r)}return json(200,{ok:true})},
};
export default{
 async fetch(req,env){
  DB=env.DB;
  const url=new URL(req.url);
  if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
  const name=url.pathname.slice(5);const fn=api[name];
  if(!fn)return json(404,{error:'غير موجود'});
  let b={};
  if(req.method==='POST'){try{b=await req.json()}catch{b={}}}else b=Object.fromEntries(url.searchParams);
  try{
    if(name==='register'||name==='login')return await fn(b);
    const u=await auth(req);if(!u)return json(401,{error:'سجّل دخولك أولًا'});
    return await fn(b,u);
  }catch(e){console.error(e);return json(500,{error:'خطأ في الخادم'})}
 }
};

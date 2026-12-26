const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const {DatabaseSync}=require('node:sqlite');
const Q=require('./questions');
const PORT=process.env.PORT||8790;
const db=new DatabaseSync(path.join(__dirname,'game.db'));
db.exec(`CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,username TEXT UNIQUE,pass TEXT,name TEXT,country TEXT,stars INTEGER DEFAULT 500,points INTEGER DEFAULT 0,games INTEGER DEFAULT 0,wins INTEGER DEFAULT 0,avatar TEXT DEFAULT 'phoenix',frame TEXT DEFAULT 'gold',title TEXT DEFAULT 'لاعب جديد',dev INTEGER DEFAULT 0,created INTEGER);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id INTEGER);
CREATE TABLE IF NOT EXISTS friends(a INTEGER,b INTEGER,status TEXT,PRIMARY KEY(a,b));
CREATE TABLE IF NOT EXISTS rooms(code TEXT PRIMARY KEY,host INTEGER,state TEXT,created INTEGER);
CREATE TABLE IF NOT EXISTS purchases(user_id INTEGER,item TEXT,PRIMARY KEY(user_id,item));
CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY,user_id INTEGER,item TEXT,amount REAL,currency TEXT,method TEXT,status TEXT,created INTEGER);`);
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
const ROUNDS={know:5,auction:3,bell:5,picture:4,tf:5,order:3,quote:4,proverb:4,category:4,golden:3};
const hash=p=>crypto.createHash('sha256').update('sabaq30:'+p).digest('hex');
const now=()=>Date.now();
function priceFor(item,country){const c=COUNTRIES[country]||COUNTRIES.EU;let v=item.eur*c.factor*c.rate;v=c.rate>=100?Math.round(v/500)*500:Math.round(v*100)/100;return{amount:v,currency:c.cur,eur:item.eur,stars:Math.round(item.eur*1000)}}
function pubUser(u){return{id:u.id,username:u.username,name:u.name,country:u.country,stars:u.stars,points:u.points,games:u.games,wins:u.wins,avatar:u.avatar,frame:u.frame,title:u.title,dev:!!u.dev,level:1+Math.floor(u.points/500)}}
function owned(uid){return db.prepare('SELECT item FROM purchases WHERE user_id=?').all(uid).map(r=>r.item)}
function auth(req){const t=(req.headers.authorization||'').replace('Bearer ','');if(!t)return null;const s=db.prepare('SELECT user_id FROM sessions WHERE token=?').get(t);if(!s)return null;return db.prepare('SELECT * FROM users WHERE id=?').get(s.user_id)}
function send(res,code,obj){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(obj))}
function body(req){return new Promise(r=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>{try{r(JSON.parse(d||'{}'))}catch{r({})}})})}
function getRoom(code){const r=db.prepare('SELECT * FROM rooms WHERE code=?').get(code);if(!r)return null;r.state=JSON.parse(r.state);return r}
function saveRoom(r){db.prepare('UPDATE rooms SET state=? WHERE code=?').run(JSON.stringify(r.state),r.code)}
function playersOf(st){return st.players.map(id=>{const u=db.prepare('SELECT * FROM users WHERE id=?').get(id);return u?{...pubUser(u),score:st.scores[id]||0,ready:!!st.ready?.[id]}:null}).filter(Boolean)}
function newQuestion(mode,cat){
  if(mode==='tf'){const [q,a]=Q.pick(Q.tf);return{cat:'صح أم خطأ',q,options:['صح','خطأ'],answer:a?0:1}}
  if(mode==='quote'){const [q,a,w]=Q.pick(Q.quotes);return Q.mcq('من القائل؟',q,a,w)}
  if(mode==='proverb'){const [q,a,w]=Q.pick(Q.proverbs);return Q.mcq('أكمل المثل',q,a,w)}
  if(mode==='picture'){const [e,a,w]=Q.pick(Q.picture);return Q.mcq('الصورة والكلمة',e+'  ماذا تعني هذه الصور؟',a,w)}
  if(mode==='order'){const [q,items]=Q.pick(Q.orders);return{cat:'رتّبها',q,items:Q.shuffle(items),correct:items}}
  if(mode==='auction'){const [topic,good,bad]=Q.pick(Q.auctions);return{cat:'المزاد',q:topic,options:Q.shuffle([...good,...bad]),good}}
  return Q.genQuestion(mode==='category'?cat:null);
}
function startRound(st){
  const mode=st.modes[st.modeIndex];
  st.mode=mode;st.phase='question';st.answers={};st.buzz=null;st.bids={};st.passed={};st.currentBid=0;st.bidder=null;st.picks=[];st.reveal=null;
  st.question=newQuestion(mode,st.category);
  st.deadline=now()+(mode==='auction'?20000:30000);
  if(mode==='category'&&st.round===0&&!st.category){st.phase='pickcat';st.deadline=now()+15000;st.catPicks={}}
}
function finishMatch(st){
  st.phase='finished';
  const sorted=[...st.players].sort((a,b)=>(st.scores[b]||0)-(st.scores[a]||0));
  st.winner=sorted[0];
  for(const id of st.players){const bonus=id===st.winner?50:0;db.prepare('UPDATE users SET points=points+?,stars=stars+?,games=games+1,wins=wins+? WHERE id=?').run(st.scores[id]||0,(st.scores[id]||0)+bonus,id===st.winner?1:0,id)}
}
function advance(st){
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
function tick(st){
  if(!st||st.phase==='lobby'||st.phase==='finished')return;
  if(now()<st.deadline){
    if(st.phase==='question'&&st.mode!=='auction'&&st.mode!=='bell'){
      const answered=st.players.filter(id=>st.answers[id]).length;
      if(answered>=st.players.length)reveal(st);
    }
    return;
  }
  if(st.phase==='pickcat'){const picks=Object.values(st.catPicks||{});st.category=picks[0]||'جغرافيا';st.question=Q.genQuestion(st.category);st.phase='question';st.deadline=now()+30000;return}
  if(st.phase==='question'){
    if(st.mode==='auction'&&st.bidder&&!st.auctionPicking){st.auctionPicking=true;st.deadline=now()+30000;return}
    reveal(st);return;
  }
  if(st.phase==='reveal')advance(st);
}
const api={
 async register(req,res,b){const{username,password,name,country}=b;if(!username||!password)return send(res,400,{error:'أدخل اسم المستخدم وكلمة السر'});
  if(db.prepare('SELECT id FROM users WHERE username=?').get(username))return send(res,400,{error:'اسم المستخدم مستخدم'});
  const info=db.prepare('INSERT INTO users(username,pass,name,country,created) VALUES(?,?,?,?,?)').run(username,hash(password),name||username,COUNTRIES[country]?country:'SY',now());
  const token=crypto.randomBytes(24).toString('hex');db.prepare('INSERT INTO sessions VALUES(?,?)').run(token,info.lastInsertRowid);
  send(res,200,{token,user:pubUser(db.prepare('SELECT * FROM users WHERE id=?').get(info.lastInsertRowid))})},
 async login(req,res,b){const u=db.prepare('SELECT * FROM users WHERE username=? AND pass=?').get(b.username,hash(b.password||''));if(!u)return send(res,401,{error:'بيانات الدخول غير صحيحة'});
  const token=crypto.randomBytes(24).toString('hex');db.prepare('INSERT INTO sessions VALUES(?,?)').run(token,u.id);send(res,200,{token,user:pubUser(u)})},
 async me(req,res,b,u){send(res,200,{user:pubUser(u),owned:owned(u.id),items:ITEMS.map(i=>({...i,price:priceFor(i,u.country)})),countries:Object.entries(COUNTRIES).map(([k,v])=>({code:k,name:v.name})),modes:MODES})},
 async setcountry(req,res,b,u){if(COUNTRIES[b.country])db.prepare('UPDATE users SET country=? WHERE id=?').run(b.country,u.id);send(res,200,{ok:true})},
 async developer(req,res,b,u){if(b.code!=='BO-HASSAN-2026')return send(res,403,{error:'كود غير صحيح'});db.prepare('UPDATE users SET dev=1 WHERE id=?').run(u.id);
  for(const i of ITEMS)if(i.type!=='pack')db.prepare('INSERT OR IGNORE INTO purchases VALUES(?,?)').run(u.id,i.id);send(res,200,{ok:true})},
 async buy(req,res,b,u){const item=ITEMS.find(i=>i.id===b.item);if(!item)return send(res,404,{error:'عنصر غير موجود'});
  const stars=Math.round(item.eur*1000);
  if(!u.dev&&u.stars<stars)return send(res,400,{error:'نجومك لا تكفي'});
  if(!u.dev)db.prepare('UPDATE users SET stars=stars-? WHERE id=?').run(stars,u.id);
  if(item.type==='pack')db.prepare('UPDATE users SET stars=stars+? WHERE id=?').run(item.stars,u.id);
  else db.prepare('INSERT OR IGNORE INTO purchases VALUES(?,?)').run(u.id,item.id);
  send(res,200,{ok:true})},
 async equip(req,res,b,u){const item=ITEMS.find(i=>i.id===b.item);if(!item||item.type==='pack')return send(res,400,{error:'لا يمكن تجهيزه'});
  if(!u.dev&&!owned(u.id).includes(item.id)&&!(item.type==='avatar'&&item.id==='phoenix'))return send(res,403,{error:'لا تملك هذا العنصر'});
  const col=item.type==='avatar'?'avatar':item.type==='frame'?'frame':'title';
  db.prepare(`UPDATE users SET ${col}=? WHERE id=?`).run(item.type==='title'?item.name:item.id,u.id);send(res,200,{ok:true})},
 async checkout(req,res,b,u){const item=ITEMS.find(i=>i.id===b.item);if(!item)return send(res,404,{error:'عنصر غير موجود'});
  const p=priceFor(item,u.country);
  db.prepare('INSERT INTO orders(user_id,item,amount,currency,method,status,created) VALUES(?,?,?,?,?,?,?)').run(u.id,item.id,p.amount,p.currency,b.method||'card','pending_setup',now());
  send(res,200,{ok:true,message:'الدفع الحقيقي سيُفعّل عند ربط حساب التاجر (PayPal/Stripe). لم يُخصم أي مبلغ.'})},
 async search(req,res,b,u){const rows=db.prepare('SELECT * FROM users WHERE username LIKE ? AND id!=? LIMIT 20').all('%'+(b.q||'')+'%',u.id);send(res,200,{users:rows.map(pubUser)})},
 async friend(req,res,b,u){if(b.action==='request'){db.prepare('INSERT OR IGNORE INTO friends VALUES(?,?,?)').run(u.id,b.id,'pending')}
  else if(b.action==='accept'){db.prepare("UPDATE friends SET status='accepted' WHERE a=? AND b=?").run(b.id,u.id)}
  else if(b.action==='reject'||b.action==='remove'){db.prepare('DELETE FROM friends WHERE (a=? AND b=?) OR (a=? AND b=?)').run(u.id,b.id,b.id,u.id)}
  send(res,200,{ok:true})},
 async friends(req,res,b,u){const rows=db.prepare('SELECT * FROM friends WHERE a=? OR b=?').all(u.id,u.id);
  const out=rows.map(r=>{const other=r.a===u.id?r.b:r.a;const ou=db.prepare('SELECT * FROM users WHERE id=?').get(other);return{user:pubUser(ou),status:r.status,incoming:r.b===u.id&&r.status==='pending'}});
  send(res,200,{friends:out})},
 async leaderboard(req,res,b,u){const rows=db.prepare('SELECT * FROM users ORDER BY points DESC LIMIT 20').all();send(res,200,{users:rows.map(pubUser)})},
 async createroom(req,res,b,u){let code;do{code=String(Math.floor(1000+Math.random()*9000))}while(getRoom(code));
  const st={host:u.id,players:[u.id],modes:['know','auction','bell'],phase:'lobby',scores:{[u.id]:0},modeIndex:0,round:0};
  db.prepare('INSERT INTO rooms VALUES(?,?,?,?)').run(code,u.id,JSON.stringify(st),now());send(res,200,{code})},
 async joinroom(req,res,b,u){const r=getRoom(b.code);if(!r)return send(res,404,{error:'الغرفة غير موجودة'});
  if(!r.state.players.includes(u.id)){if(r.state.players.length>=4)return send(res,400,{error:'الغرفة ممتلئة (4 لاعبين)'});if(r.state.phase!=='lobby')return send(res,400,{error:'المباراة بدأت'});r.state.players.push(u.id);r.state.scores[u.id]=0;saveRoom(r)}
  send(res,200,{code:b.code})},
 async room(req,res,b,u){const r=getRoom(b.code);if(!r)return send(res,404,{error:'الغرفة غير موجودة'});tick(r.state);saveRoom(r);
  const st={...r.state};if(st.question&&st.phase!=='reveal'){const q={...st.question};delete q.answer;delete q.good;delete q.correct;st.question=q}
  send(res,200,{code:r.code,state:st,players:playersOf(r.state),serverNow:now()})},
 async setmodes(req,res,b,u){const r=getRoom(b.code);if(!r||r.state.host!==u.id)return send(res,403,{error:'المضيف فقط'});
  let modes=(b.modes||[]).filter(m=>MODES.some(x=>x[0]===m));if(!modes.length)modes=['know'];
  modes=modes.filter(m=>m!=='golden');if((b.modes||[]).includes('golden'))modes.push('golden');
  r.state.modes=modes;saveRoom(r);send(res,200,{ok:true})},
 async start(req,res,b,u){const r=getRoom(b.code);if(!r||r.state.host!==u.id)return send(res,403,{error:'المضيف فقط'});
  if(r.state.players.length<2)return send(res,400,{error:'تحتاج لاعبين على الأقل'});
  r.state.scores={};r.state.players.forEach(id=>r.state.scores[id]=0);r.state.modeIndex=0;r.state.round=0;r.state.category=null;startRound(r.state);saveRoom(r);send(res,200,{ok:true})},
 async answer(req,res,b,u){const r=getRoom(b.code);if(!r)return send(res,404,{error:'الغرفة غير موجودة'});const st=r.state;tick(st);
  if(st.phase==='pickcat'){st.catPicks[u.id]=b.choice}
  else if(st.phase==='question'){
    if(st.mode==='bell'){if(st.buzz&&st.buzz!==u.id)return send(res,400,{error:'سبقك لاعب آخر'});st.buzz=u.id;st.answers[u.id]={choice:b.choice,at:now()};reveal(st)}
    else if(st.mode==='order'){st.answers[u.id]=b.choice}
    else if(st.mode!=='auction'){st.answers[u.id]={choice:b.choice,at:now()}}
  }
  tick(st);saveRoom(r);send(res,200,{ok:true})},
 async buzz(req,res,b,u){const r=getRoom(b.code);if(!r)return send(res,404,{error:'الغرفة غير موجودة'});const st=r.state;
  if(st.phase==='question'&&st.mode==='bell'&&!st.buzz){st.buzz=u.id;st.deadline=Math.min(st.deadline,now()+10000)}saveRoom(r);send(res,200,{ok:true,buzz:st.buzz})},
 async bid(req,res,b,u){const r=getRoom(b.code);if(!r)return send(res,404,{error:'الغرفة غير موجودة'});const st=r.state;
  if(st.phase==='question'&&st.mode==='auction'&&!st.auctionPicking){
    if(b.pass){st.passed[u.id]=true;if(st.players.every(id=>st.passed[id]||id===st.bidder)&&st.bidder){st.auctionPicking=true;st.deadline=now()+30000}else if(st.players.every(id=>st.passed[id]))reveal(st)}
    else if(b.amount>st.currentBid&&b.amount<=10){st.currentBid=b.amount;st.bidder=u.id;st.deadline=now()+15000}
  }saveRoom(r);send(res,200,{ok:true})},
 async picks(req,res,b,u){const r=getRoom(b.code);if(!r)return send(res,404,{error:'الغرفة غير موجودة'});const st=r.state;
  if(st.mode==='auction'&&st.bidder===u.id){st.picks=b.picks||[];if(b.done)reveal(st)}saveRoom(r);send(res,200,{ok:true})},
 async leave(req,res,b,u){const r=getRoom(b.code);if(r){r.state.players=r.state.players.filter(id=>id!==u.id);saveRoom(r)}send(res,200,{ok:true})},
};
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://x');
  if(url.pathname.startsWith('/api/')){
    const name=url.pathname.slice(5);const fn=api[name];
    if(!fn)return send(res,404,{error:'غير موجود'});
    const b=req.method==='POST'?await body(req):Object.fromEntries(url.searchParams);
    if(name==='register'||name==='login')return fn(req,res,b);
    const u=auth(req);if(!u)return send(res,401,{error:'سجّل دخولك أولًا'});
    try{await fn(req,res,b,u)}catch(e){console.error(e);send(res,500,{error:'خطأ في الخادم'})}
    return;
  }
  let file=url.pathname==='/'?'index.html':url.pathname.slice(1);
  const fp=path.join(__dirname,'public',file);
  if(!fp.startsWith(path.join(__dirname,'public'))||!fs.existsSync(fp)){res.writeHead(404);return res.end('404')}
  res.writeHead(200,{'Content-Type':file.endsWith('.html')?'text/html; charset=utf-8':'text/plain; charset=utf-8'});
  res.end(fs.readFileSync(fp));
});
server.listen(PORT,()=>console.log('Sabaq30 on http://localhost:'+PORT));

const http = require('node:http')
const {DatabaseSync} = require('node:sqlite')
const {randomBytes,scryptSync,timingSafeEqual} = require('node:crypto')
const {readFileSync} = require('node:fs')
const html = readFileSync(__dirname+'/index.html')
const token = () => randomBytes(24).toString('hex')
const hash = (password,salt) => scryptSync(password,salt,64)
function check(valid,message='Données invalides',status=400){
  if(!valid) throw Object.assign(new Error(message),{status})
}
function name(s){
  check(typeof s==='string' && s.trim() && s.length<=40)
  return s.trim().normalize()
}
function createServer(file,password){
  const db = new DatabaseSync(file)
  const one = (sql,...args)=>db.prepare(sql).get(...args)
  const all = (sql,...args)=>db.prepare(sql).all(...args)
  const run = (sql,...args)=>db.prepare(sql).run(...args)
  db.exec(`
    PRAGMA foreign_keys=ON;
    PRAGMA busy_timeout=3000;
    PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,login TEXT UNIQUE COLLATE NOCASE,salt TEXT,digest BLOB,role TEXT);
    CREATE TABLE IF NOT EXISTS sessions(key TEXT PRIMARY KEY,uid INTEGER REFERENCES users,expires INTEGER);
    CREATE TABLE IF NOT EXISTS drinks(id INTEGER PRIMARY KEY,name TEXT UNIQUE COLLATE NOCASE,goal INTEGER CHECK(goal BETWEEN 1 AND 20));
    INSERT OR IGNORE INTO drinks VALUES(1,'Café',10);
    CREATE TABLE IF NOT EXISTS customers(id INTEGER PRIMARY KEY,name TEXT,secret TEXT UNIQUE);
    CREATE TABLE IF NOT EXISTS cards(id INTEGER PRIMARY KEY,customer INTEGER REFERENCES customers,drink INTEGER REFERENCES drinks,
      points INTEGER DEFAULT 0,version INTEGER DEFAULT 0,UNIQUE(customer,drink));
    CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY,card INTEGER REFERENCES cards,actor INTEGER REFERENCES users,
      kind TEXT,before INTEGER,created INTEGER,reversal INTEGER UNIQUE REFERENCES events);
  `)
  function user(login,pw,role){
    check(typeof pw==='string' && pw.length>=12 && pw.length<=128,'Mot de passe requis (12 à 128 caractères)')
    const salt=token()
    run('INSERT INTO users(login,salt,digest,role) VALUES(?,?,?,?)',name(login),salt,hash(pw,salt),role)
  }
  if(!one('SELECT id FROM users')) user('admin',password,'admin')
  const cards = id=>all(`SELECT c.id,c.version,c.points,c.drink,d.name,d.goal FROM cards c
    JOIN drinks d ON d.id=c.drink WHERE customer=? ORDER BY c.id`,id)
  const attempts=new Map()
  function api(path,b,req,res){
    const key=req.headers.cookie?.match(/(?:^|; *)power=([a-f0-9]{48})(?:;|$)/)?.[1] || ''
    const cookie=(value,age)=>res.setHeader('Set-Cookie','power='+value+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age+(process.env.SECURE_COOKIE==='1'?'; Secure':''))
    if(path==='/member'){
      check(typeof b.secret==='string')
      const p=one('SELECT id FROM customers WHERE secret=?',b.secret)
      check(p,'Lien invalide',404)
      return {id:p.id,cards:cards(p.id)}
    }
    if(path==='/login'){
      const ip=req.socket.remoteAddress
      const now=Date.now()
      for(const [address,a] of attempts) if(a.until<=now) attempts.delete(address)
      const a=attempts.get(ip)||{until:now+60000,n:0}
      check(a.n<10,'Réessayez dans une minute',429)
      a.n++
      attempts.set(ip,a)
      const u=one('SELECT * FROM users WHERE login=?',name(b.login))
      check(typeof b.password==='string' && b.password.length<=128)
      const digest=hash(b.password,u?.salt||'unknown')
      check(u && timingSafeEqual(digest,u.digest),'Identifiants incorrects',401)
      attempts.delete(ip)
      const sid=token()
      run('DELETE FROM sessions WHERE expires<=? OR key=?',now,key)
      run('INSERT INTO sessions VALUES(?,?,?)',sid,u.id,now+28800000)
      cookie(sid,28800)
      return {}
    }
    const u=one('SELECT id,login,role FROM users JOIN sessions ON uid=id WHERE key=? AND expires>?',key,Date.now())
    check(u,'Connexion requise',401)
    const admin=()=>check(u.role==='admin','Accès réservé au responsable',403)
    if(path==='/logout'){
      run('DELETE FROM sessions WHERE key=?',key)
      cookie('',0)
      return {}
    }
    if(path==='/state'){
      const result={user:u,people:all('SELECT id,name FROM customers ORDER BY id DESC'),drinks:all('SELECT * FROM drinks ORDER BY id')}
      if(u.role==='admin'){
        result.staff=all('SELECT login FROM users ORDER BY id')
        result.stats=one(`SELECT count(*) FILTER(WHERE kind='buy') buys,count(*) FILTER(WHERE kind='gift') gifts
          FROM events WHERE id NOT IN (SELECT reversal FROM events WHERE reversal IS NOT NULL)`)
      }
      const id=b.id??result.people[0]?.id
      if(id!=null){
        check(Number.isSafeInteger(id))
        result.person=one('SELECT * FROM customers WHERE id=?',id)
        check(result.person,'Client introuvable',404)
        result.cards=cards(id)
        result.history=all(`SELECT e.id,e.created,e.kind,d.name,u.login,
          EXISTS(SELECT 1 FROM events x WHERE x.reversal=e.id) cancelled
          FROM events e JOIN cards c ON c.id=e.card JOIN drinks d ON d.id=c.drink JOIN users u ON u.id=e.actor
          WHERE c.customer=? ORDER BY e.id DESC LIMIT 20`,id)
      }
      return result
    }
    if(path==='/staff'){
      admin()
      user(b.login,b.password,'cashier')
    } else if(path==='/drink'){
      admin()
      check(Number.isInteger(b.goal)&&b.goal>=1&&b.goal<=20)
      run('INSERT INTO drinks(name,goal) VALUES(?,?)',name(b.name),b.goal)
    } else if(path==='/coffee'){
      admin()
      check(Number.isInteger(b.goal)&&b.goal>=1&&b.goal<=20)
      check(!one('SELECT id FROM cards LIMIT 1'),'Seuil déjà utilisé',409)
      run('UPDATE drinks SET goal=? WHERE id=1',b.goal)
    } else if(path==='/customer'){
      const id=run('INSERT INTO customers(name,secret) VALUES(?,?)',name(b.name),token()).lastInsertRowid
      run('INSERT INTO cards(customer,drink) VALUES(?,1)',id)
      return {id}
    } else if(path==='/card'){
      check(Number.isSafeInteger(b.id)&&Number.isSafeInteger(b.drink))
      run('INSERT INTO cards(customer,drink) VALUES(?,?)',b.id,b.drink)
    } else if(path==='/rotate'){
      check(Number.isSafeInteger(b.id))
      run('UPDATE customers SET secret=? WHERE id=?',token(),b.id)
    } else if(path==='/buy'||path==='/gift'){
      check(Number.isSafeInteger(b.card))
      const c=one('SELECT c.*,d.goal FROM cards c JOIN drinks d ON d.id=c.drink WHERE c.id=?',b.card)
      check(c && b.version===c.version,'Carte modifiée, vérifiez son solde',409)
      const gift=path==='/gift'
      check(gift?c.points===c.goal:c.points<c.goal,'Opération impossible',409)
      run('UPDATE cards SET points=?,version=version+1 WHERE id=?',gift?0:c.points+1,c.id)
      run('INSERT INTO events(card,actor,kind,before,created) VALUES(?,?,?,?,?)',c.id,u.id,path.slice(1),c.points,Date.now())
    } else if(path==='/undo'){
      check(Number.isSafeInteger(b.id))
      const e=one(`SELECT e.*,c.points FROM events e JOIN cards c ON c.id=e.card
        WHERE c.customer=? ORDER BY e.id DESC LIMIT 1`,b.id)
      check(e && e.id===b.event && e.kind!=='undo','Opération déjà modifiée',409)
      run('UPDATE cards SET points=?,version=version+1 WHERE id=?',e.before,e.card)
      run("INSERT INTO events(card,actor,kind,before,created,reversal) VALUES(?,?,'undo',?,?,?)",e.card,u.id,e.points,Date.now(),e.id)
    } else check(false,'Route inconnue',404)
    return {}
  }
  const server=http.createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
    if(req.method==='GET' && req.url==='/'){
      res.setHeader('Content-Type','text/html; charset=utf-8')
      return res.end(html)
    }
    res.setHeader('Content-Type','application/json')
    try{
      check(req.method==='POST' && req.url.startsWith('/api/'),'Route inconnue',404)
      check(req.headers['content-type']==='application/json' && req.headers['x-power']==='1','Requête refusée',403)
      const chunks=[]
      let size=0
      for await(const chunk of req){
        size+=chunk.length
        check(size<=4096,'Requête trop longue',413)
        chunks.push(chunk)
      }
      const b=JSON.parse(Buffer.concat(chunks).toString())
      check(b && typeof b==='object' && !Array.isArray(b))
      db.exec('BEGIN IMMEDIATE')
      let result
      try{
        result=api(req.url.slice(4),b,req,res)
        db.exec('COMMIT')
      }catch(err){db.exec('ROLLBACK');throw err}
      res.end(JSON.stringify(result))
    }catch(err){
      const conflict=err.errcode===2067||err.errcode===787
      res.statusCode=err.status||(conflict?409:err instanceof SyntaxError?400:500)
      if(res.statusCode===500) console.error(err)
      res.end(JSON.stringify({error:err.status?err.message:conflict?'Doublon ou référence inconnue':'Erreur de traitement'}))
    }
  })
  server.on('close',()=>db.close())
  return server
}
module.exports=createServer
if(require.main===module){
  const server=createServer(process.env.DB_PATH||'power.sqlite',process.env.ADMIN_PASSWORD)
  server.listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1',()=>console.log('Power Coffee',server.address()))
}

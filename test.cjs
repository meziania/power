const assert=require('node:assert/strict')
const {test}=require('node:test')
const {mkdtempSync,rmSync}=require('node:fs')
const createServer=require('./server.cjs')
test('Two tills and a read-only member',async t=>{
  const dir=mkdtempSync('./test-db-')
  const file=dir+'/test.sqlite'
  const password='only-for-tests'
  let server,url
  async function start(){
    server=createServer(file,password)
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
    url='http://127.0.0.1:'+server.address().port
  }
  const stop=()=>new Promise(resolve=>server.close(resolve))
  t.after(async()=>{if(server.listening)await stop();rmSync(dir,{recursive:true})})
  await start()
  function browser(){
    let cookie=''
    return async (path,data={},status=200)=>{
      const r=await fetch(url+'/api/'+path,{method:'POST',headers:{cookie,'Content-Type':'application/json','X-Power':'1'},body:JSON.stringify(data)})
      if(r.headers.has('set-cookie')) cookie=r.headers.get('set-cookie').split(';')[0]
      const body=await r.json()
      if(!status)return r.status
      assert.equal(r.status,status,JSON.stringify(body))
      return body
    }
  }
  const admin=browser(),cash=browser(),guest=browser()
  assert.match(await (await fetch(url)).text(),/Connexion à la caisse/)
  assert.equal((await fetch(url+'/power.sqlite')).status,404)
  await guest('state',{},401)
  await admin('login',{login:'admin',password:'invalid'},401)
  await admin('login',{login:'admin',password})
  await admin('coffee',{goal:2})
  await admin('staff',{login:'caisse',password})
  await cash('login',{login:'caisse',password})
  await cash('drink',{name:'Jus',goal:5},403)
  await admin('drink',{name:'Jus',goal:5})
  const {id}=await cash('customer',{name:'Aya'})
  await admin('coffee',{goal:1},409)
  await cash('card',{id,drink:2})
  await cash('card',{id,drink:2},409)
  const {person,cards}=await cash('state',{id})
  const secret=person.secret
  const card=cards[0].id
  await guest('buy',{card,version:0},401)
  await cash('gift',{card,version:0},409)
  await cash('buy',{card,version:0})
  await admin('buy',{card,version:1})
  await cash('buy',{card:cards[1].id,version:0})
  const member=await guest('member',{secret})
  assert.deepEqual(Object.keys(member),['id','cards'])
  assert.deepEqual(member.cards.map(c=>c.points),[2,1])
  const codes=await Promise.all([admin,cash].map(send=>send('gift',{card,version:2},0)))
  assert.deepEqual(codes.sort(),[200,409])
  const after=await cash('state',{id})
  assert.deepEqual(after.cards.map(c=>c.points),[0,1])
  await cash('undo',{id,event:after.history[0].id})
  await cash('undo',{id,event:after.history[0].id},409)
  await admin('rotate',{id})
  await guest('member',{secret},404)
  const other=await cash('customer',{name:'Adam'})
  assert.deepEqual((await cash('state',other)).cards.map(c=>c.points),[0])
  await stop()
  await start()
  const restored=await admin('state',{id})
  assert.deepEqual(restored.cards.map(c=>c.points),[2,1])
  assert.deepEqual(restored.stats,{buys:3,gifts:0})
  await cash('logout')
  await cash('state',{},401)
})

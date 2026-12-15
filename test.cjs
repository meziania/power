// Exercise application handlers with a minimal DOM substitute.
const assert = require('node:assert/strict')
const vm = require('node:vm')
const source = require('node:fs').readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
const data = new Map()
function node(){
  return {children:[], firstChild:{}, add(){}, append(n){this.children.push(n)},
    replaceChildren(){this.children=[]},showModal(){},close(){}}
}
function load(){
  const elements={}
  vm.runInNewContext(source,{
    document:{getElementById:id=>elements[id]??=node(),createElement:node},
    localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},
    Option:function(){},confirm:()=>true
  })
  return elements
}
let ui=load()
function submit(){ui.entry.onsubmit({preventDefault(){}})}
function customer(name){
  ui.add.onclick()
  ui.person.value=name
  ui.limit.value=2
  submit()
}
function click(i){ui.cards.children[i].children.at(-1).onclick()}
function check(...values){
  assert.deepEqual(ui.cards.children.map(c=>c.children[0].children[1].textContent),values)
}
customer('Aya')
ui.newCard.onclick()
submit()
click(0)
click(1)
click(0)
check('2 / 2','1 / 5')
click(0)
check('0 / 2','1 / 5')
ui.undo.onclick()
ui=load()
check('2 / 2','1 / 5')
customer('Adam')
check('0 / 2')
ui.clients.onchange({target:{value:'0'}})
check('2 / 2','1 / 5')

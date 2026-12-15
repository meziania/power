'use client'
import {useEffect,useState,useRef} from 'react'
import dynamic from 'next/dynamic'
import {drinks,shop} from './content'
const Stage=dynamic(()=>import('./Stage'),{ssr:false})
const links=['Our Coffee','Menu','Experience','Power Club']
const slug=(s:string)=>'#'+s.toLowerCase().replace(' ','-')
function Arrow({up=false}:{up?:boolean}){
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden style={{transform:up?'rotate(-45deg)':undefined}}><path d="M3 12h17m-7-7 7 7-7 7"/></svg>
}
function Logo(){return <a className="logo" href="#top"><img src="/bolt.svg" alt="" width="30" height="40"/>POWER</a>}
function Seal(){
  return <a className="seal" aria-label="Discover Power Club" href="#power-club">
    <svg viewBox="0 0 120 120" aria-hidden>
      <defs><path id="ring" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1 -92 0"/></defs>
      <circle cx="60" cy="60" r="36" fill="none" stroke="currentColor" strokeWidth=".6"/>
      <text fill="currentColor"><textPath href="#ring" textLength="286">POWER CLUB  ✦  SPECIALTY COFFEE  ✦  </textPath></text>
    </svg>
    <img width="30" height="44" src="/bolt.svg" alt=""/>
  </a>
}
const tasting=[
  ['First sip','Dark cocoa','A short double espresso opens with the bittersweet edge of dark chocolate.'],
  ['Mid-palate','Toasted nuts','Give the cup a swirl. As the crema settles, look for a round, roasted hazelnut note.'],
  ['Finish','Caramel','Let the last sip cool for a moment. The sweetness lingers like the edge of a caramel crust.']
]
function Tasting(){
  const [step,select]=useState(0)
  return <div className="tasting">
    <div className="steps">{tasting.map(([label],i)=><button key={label} aria-pressed={i===step} onClick={()=>select(i)}>{label}</button>)}</div>
    <div aria-live="polite"><p key={step}><em>{tasting[step][1]}</em>{tasting[step][2]}</p></div>
  </div>
}
function Menu(){
  const [category,pick]=useState<keyof typeof drinks>('Espresso')
  const [index,expand]=useState(-1)
  return <section id="menu" className="panel">
    <div className="menu-art" aria-hidden>
      <img loading="lazy" src="/drinks.webp" alt="" style={{transform:'translateX(-'+Object.keys(drinks).indexOf(category)*100/3+'%)'}}/>
      <div className="caption">Nº 0{Object.keys(drinks).indexOf(category)+1} &nbsp; / &nbsp; {category}</div>
    </div>
    <div className="menu-copy"><div className="kicker">At the bar</div><h2>THE MENU<span>.</span></h2>
    <div className="tabs">{(Object.keys(drinks) as (keyof typeof drinks)[]).map(c=>
      <button key={c} aria-pressed={category===c} onClick={()=>{pick(c);expand(-1)}}>{c}</button>)}</div>
    <div aria-live="polite">{drinks[category].map(([title,price,description,info],i)=>
      <div key={title} className="drink">
        <button aria-expanded={index===i} onClick={()=>expand(index===i?-1:i)}>{title}<small>{price} MAD</small><span>{index===i?'−':'+'}</span></button>
        {index===i&&<p>{description}<br/><strong>{info}</strong></p>}
      </div>)}</div>
    {shop.sample&&<p className="note">Sample menu · Items and prices to be confirmed.</p>}</div>
  </section>
}
export default function Home(){
  const [open,toggle]=useState(false)
  const [motion,setMotion]=useState(false)
  const [paused,pause]=useState(false)
  const [ready,show]=useState(false)
  const [club,flip]=useState(false)
  const menuButton=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    const mq=matchMedia('(prefers-reduced-motion: reduce)')
    const device=navigator as Navigator & {connection?:{saveData?:boolean};deviceMemory?:number}
    const lite=device.connection?.saveData || (device.deviceMemory??8)<=2
    const update=()=>{setMotion(!mq.matches&&!lite);if(mq.matches||lite) show(false)}
    update()
    mq.addEventListener('change',update)
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){toggle(false);menuButton.current?.focus()}}
    window.addEventListener('keydown',key)
    return ()=>{mq.removeEventListener('change',update);window.removeEventListener('keydown',key)}
  },[])
  return <main id="top" className={(ready?'live ':'')+(paused?'paused':'')}>
    {motion&&<Stage paused={paused} flip={club} onReady={show}/>}
    <header onClick={e=>{if((e.target as Element).closest('a'))toggle(false)}}>
      <Logo/>
      <nav className={open?'open':''}>{links.map(s=><a href={slug(s)} key={s}>{s}</a>)}</nav>
      <a href="#visit" className="visit"><svg width="17" height="19" viewBox="0 0 20 22" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden><path d="M17 9c0 5-7 11-7 11S3 14 3 9a7 7 0 1 1 14 0Z"/><circle cx="10" cy="9" r="2.4"/></svg>Find us</a>
      <button className="hamb" ref={menuButton} aria-expanded={open} aria-label="Toggle navigation" onClick={()=>toggle(!open)}>{open?'×':'☰'}</button>
    </header>
    <div id="story">
      <div className="sticky"><div id="poster"><img fetchPriority="high" src="/power.webp" alt="Black POWER takeaway cup surrounded by coffee beans"/></div></div>
      <section id="hero">
        <div className="intro">
          <div className="kicker">Specialty coffee</div>
          <h1>FUEL YOUR<br/><span>POWER.</span></h1>
          <p>Dark cocoa, toasted nuts, a caramel finish.<br/>Discover our house espresso.</p>
          <a className="cta" href="#menu">Explore menu <Arrow up/></a>
        </div>
        <Seal/><div className="rail"><a href="#our-coffee"><i>↓</i>Scroll to explore</a>
        {motion&&ready&&<button aria-pressed={paused} onClick={()=>pause(!paused)}><i>{paused?'▶':'Ⅱ'}</i>{paused?'Play':'Pause'} motion</button>}</div>
      </section>
      <section className="chapter" id="our-coffee">
        <div className="copy"><div className="kicker">Our coffee</div>
        <h2>IN THE<br/><span>SHOT.</span></h2>
        <Tasting/>
        <a className="textlink" href="#menu">Choose your cup <Arrow/></a></div>
      </section>
    </div>
    <Menu/>
    <section id="experience"><img src="/room.webp" loading="lazy" alt="Concept for the POWER espresso bar in dark walnut and brass"/>
      <div className="copy"><div className="kicker">The experience</div><h2>INSIDE<br/>POWER<span>.</span></h2>
      <p>The hiss of steam. The click of a portafilter. Take a seat at the bar and watch your shot come together.</p>
      <a className="textlink" href="#visit">Find us <Arrow/></a></div>
    </section>
    <section className="chapter" id="power-club">
      <div className={'pass '+(club?'back':'')} aria-hidden>{club?'09 / 10':'POWER CLUB'}</div>
      <div className="copy"><div className="kicker">Loyalty card</div><h2>POWER<br/><span>CLUB.</span></h2>
      <p>One stamp for every coffee. Collect ten and your next coffee is on us. Ask for your card at the bar.</p>
      <button className="cta" onClick={()=>flip(!club)} aria-pressed={club}>{club?'Show front':'Flip card'} <Arrow/></button>
      {shop.sample&&<p className="note">Preview · Rewards to be confirmed.</p>}</div>
    </section>
    <footer id="visit" className="panel">
      <div className="kicker">Contact & location</div><h2>FIND US<span>.</span></h2>
      <div className="details">
        <div><strong>Location</strong><p>{shop.address||'Location to be announced'}</p>{shop.map&&<a className="textlink" href={shop.map}>Directions <Arrow up/></a>}</div>
        <div><strong>Hours</strong><p>{shop.hours||'Hours to be announced'}</p></div>
        <div><strong>Contact</strong><p>{shop.email?<a href={'mailto:'+shop.email}>{shop.email}</a>:'Contact details coming soon'}</p></div>
      </div>
      <div className="end"><Logo/><a href="#top">Back to top ↑</a></div>
    </footer>
  </main>
}

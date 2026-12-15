'use client'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {useEffect,useMemo,useRef,useState} from 'react'
import * as T from 'three'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {cup,beans,card,mist,vapor} from './models'

type Props={paused:boolean;flip:boolean;onReady:(value:boolean)=>void}
const ease=(x:number)=>T.MathUtils.smoothstep(x,0,1)
const mix=T.MathUtils.lerp
const positions=[[-1.98,1.46,.13],[1.73,1.69,.09],[-1.76,-.59,.11],[1.59,-1.58,.18],[-2.22,-1.7,.22],[2.1,.46,.15],[1.78,-.58,.26],[-1.38,2.17,.17],[-1.66,.58,.2]]
function Scene({paused,flip,onReady}:Props){
  const {gl,invalidate}=useThree()
  const [product,batch,pass,dust,haze]=useMemo(()=>[cup(),beans(),card(),mist(),vapor()] as const,[])
  const rig=useRef<T.Group>(null!)
  const data=useRef({x:0,y:0,tx:0,ty:0,p:0,club:0,t:0,angle:0})
  const dummy=useMemo(()=>new T.Object3D(),[])
  useEffect(()=>{
    const d=data.current
    const poster=document.getElementById('poster')!
    const lost=()=>{onReady(false);poster.removeAttribute("style")}
    gl.domElement.addEventListener('webglcontextlost',lost)
    const pointer=(e:PointerEvent)=>{
      if(e.pointerType==='mouse'){d.tx=e.clientX/window.innerWidth-.5;d.ty=e.clientY/window.innerHeight-.5}
    }
    gsap.registerPlugin(ScrollTrigger)
    const context=gsap.context(()=>{
      gsap.to(d,{p:1,ease:'none',onUpdate:()=>invalidate(),scrollTrigger:{trigger:'#hero',start:'top top',end:'bottom top',scrub:true}})
      gsap.to(d,{club:1,ease:'none',onUpdate:()=>invalidate(),scrollTrigger:{trigger:'#power-club',start:'top bottom',end:'center center',scrub:true}})
    })
    window.addEventListener("scroll",invalidateOnScroll)
    function invalidateOnScroll(){invalidate()}
    window.addEventListener("pointermove",pointer)
    const resize=new ResizeObserver(()=>ScrollTrigger.refresh())
    resize.observe(document.getElementById("menu")!)
    onReady(true)
    return ()=>{
      resize.disconnect()
      context.revert()
      window.removeEventListener("scroll",invalidateOnScroll)
      window.removeEventListener('pointermove',pointer)
      gl.domElement.removeEventListener('webglcontextlost',lost)
      poster.removeAttribute('style')
      for(const obj of [product,batch,pass,dust,haze])obj.traverse(m=>{
        if(m instanceof T.Mesh||m instanceof T.Points){
          m.geometry.dispose();m.material.map?.dispose();m.material.dispose()
          if(m instanceof T.InstancedMesh)m.dispose()
        }
      })
    }
  },[gl,invalidate,onReady,product,batch,pass,dust,haze])
  useEffect(()=>{invalidate()},[paused,flip,invalidate])
  useFrame(({camera,size,viewport},dt)=>{
    const d=data.current
    const mobile=size.width<=800
    const f=Math.min(.05,dt)
    if(!paused){
      d.t+=f;d.x=mix(d.x,d.tx,f*4);d.y=mix(d.y,d.ty,f*4)
    }
    const t=d.t
    const p=ease(d.p)
    const cut=ease((d.p-.035)/.21)
    const poster=document.getElementById('poster')!
    poster.style.opacity=String(1-cut)
    poster.style.transform='translate3d('+(d.x*22)+'px,'+(Math.sin(t*1.12)*7+d.y*16)+'px,0) rotate('+(Math.sin(t*.68)*1.4+d.x*3)+'deg) scale('+(1+cut*.12)+')'
    const club=d.club>0
    const target=(flip?Math.PI:0)
    d.angle=paused?target:mix(d.angle,target,Math.min(1,7*f))
    const v=viewport.getCurrentViewport(camera)
    
    const anchor=document.getElementById(club?'power-club':'our-coffee')!
    const rect=anchor.getBoundingClientRect()
    const y=rect.top+rect.height*(mobile?.215:.5)
    const center=mobile?Math.max(.70*size.height,512):size.height*.51
    const activeY=club?y:mix(center,y,p)
    const w=v.width,h=v.height
    const x=club||p===1?(mobile?.5:.27):mix(mobile?.59:.72,mobile?.5:.27,p)
    rig.current.position.set(w*(x-.5),h*(.5-activeY/size.height),0)
    const scale=club?Math.min(w*(mobile?.17:.092),h*(mobile?.093:.17)):
      mix(Math.min(w*(mobile?.22:.139),h*(mobile?.119:.19)),Math.min(w*.13,h*(mobile?.093:.188)),p)
    rig.current.scale.setScalar(scale)
    rig.current.visible=activeY>-size.height*.64&&activeY<size.height*1.6
    camera.position.z=7.6-.65*Math.sin(p*Math.PI)+Math.sin(t*.41)*.045
    camera.position.x=d.x*.16;camera.position.y=d.y*-.1
    product.visible=!club&&cut>.01
    product.rotation.set(.14+d.y*.27,-p*Math.PI*2+Math.sin(t*.7)*.16+d.x*.44,-.23+p*.36+Math.sin(t)*.035)
    product.position.y=Math.sin(t*1.12)*.07
    product.traverse(m=>{
      if(m instanceof T.Mesh){
        m.material.transparent=cut<1;m.material.opacity=cut
      }
    })
    pass.visible=club
    pass.rotation.set(-.15+d.y*.47,d.angle+(1-ease(d.club))*3.4-.18+d.x*.6,.16+.04*Math.sin(t))
    pass.position.y=.09*Math.sin(t)
    haze.visible=!club
    haze.material.uniforms.time.value=t
    haze.material.uniforms.fade.value=cut
    dust.visible=!club;batch.visible=!club
    dust.material.uniforms.time.value=t
    dust.material.uniforms.size.value=gl.getPixelRatio()*Math.min(1,size.height/850)
    positions.forEach(([bx,by,s],i)=>{
      const a=t*.49+i
      dummy.rotation.set(a*.8,a*.4,a)
      dummy.position.set(bx+Math.sin(a)*.17+d.x*.26,by+Math.cos(a)*.21+d.y*.27,Math.sin(i)*.63)
      dummy.scale.setScalar(s*(i<3?1:cut))
      dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix)
    })
    batch.instanceMatrix.needsUpdate=true
    if(!paused&&rig.current.visible&&!document.hidden)invalidate()
  })
  return <>
    <ambientLight intensity={1.25}/>
    <directionalLight color="#fff7e9" position={[-4,6,5]} intensity={3}/>
    <directionalLight color="#bbff00" position={[4,2,-3]} intensity={13}/>
    <directionalLight color="#ffffff" position={[-5,2,-2]} intensity={7}/>
    <group ref={rig}><primitive object={product}/><primitive object={pass}/><primitive object={batch}/><primitive object={dust}/><primitive object={haze}/></group>
  </>
}
export default function Stage(props:Props){
  const [enabled,set]=useState(false)
  useEffect(()=>{
    const context=document.createElement('canvas').getContext('webgl2')
    if(!context)return
    context.getExtension('WEBGL_lose_context')?.loseContext()
    document.fonts.ready.then(()=>set(true))
  },[])
  useEffect(()=>{
    const resume=()=>window.dispatchEvent(new Event('resize'))
    document.addEventListener('visibilitychange',resume)
    return ()=>document.removeEventListener('visibilitychange',resume)
  },[])
  if(!enabled)return null
  return <div id="stage" aria-hidden>
    <Canvas frameloop="demand" dpr={[1,window.innerWidth<801?1.15:1.6]} camera={{position:[0,0,7.6],fov:36}} gl={{alpha:true,antialias:true,powerPreference:'low-power',toneMapping:T.NoToneMapping}}>
      <Scene {...props}/>
    </Canvas>
  </div>
}

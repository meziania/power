import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const gold='#e3af57'
function print(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d')!)
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  return texture
}
function bolt(c:CanvasRenderingContext2D,x:number,y:number,s:number){
  c.save();c.translate(x,y);c.scale(s,s)
  c.fill(new Path2D('M19 0h13L19 16h11L2 42l10-20H2Z'))
  c.restore()
}
function foil(c:CanvasRenderingContext2D,width:number){
  const f=c.createLinearGradient(0,0,width,width*.25)
  ;['#ad6821','#ffecba','#ad6d28','#ffdd94','#d39340','#fff3c7','#bb772a'].forEach((color,i)=>f.addColorStop(i/6,color))
  return f
}
function engraving(c:CanvasRenderingContext2D,width:number,y:number){
  c.save()
  c.strokeStyle=foil(c,width);c.globalAlpha=.38;c.lineWidth=1.25
  for(let i=0;i<32;i++){
    c.beginPath()
    for(let x=0;x<=width;x+=4){
      c.lineTo(x,y+i*5.5+50*Math.sin(x/width*Math.PI*6+i*.097))
    }
    c.stroke()
  }
  c.restore()
}
export function cup(){
  const model=new T.Group()
  const wrap=print(2048,1024,c=>{
    c.fillStyle='#18130f';c.fillRect(0,0,2048,1024)
    engraving(c,2048,856)
    c.fillStyle=foil(c,2048);c.fillRect(0,980,2048,26)
    bolt(c,882,130,9.4)
    c.textAlign='center';c.fillStyle='white'
    c.save();c.translate(1024,719);c.transform(1,0,-.16,1,0,0)
    c.font='172px Anton, sans-serif';c.fillText('POWER',-10,0,543);c.restore()
    c.font='bold 20px sans-serif';c.fillText('S P E C I A L T Y    C O F F E E',1024,785)

  })
  const shell=new T.MeshStandardMaterial({map:wrap,roughness:.55})
  const lid=new T.MeshStandardMaterial({color:0x151616,roughness:.26,metalness:.26})
  const edge=new T.MeshStandardMaterial({color:0x373737,roughness:.24,metalness:.42})
  function ring(points:number[][],mat:T.Material){
    const mesh=new T.Mesh(new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),96),mat)
    model.add(mesh)
  }
  const body=new T.Mesh(new T.CylinderGeometry(1.03,.748,2.99,96,1,true),shell)
  body.position.y=-.14;model.add(body)
  ring([[0,-1.61],[.715,-1.61],[.72,-1.65],[.743,-1.65],[.75,-1.63],[.75,-1.59]],edge)
  ring([[1.02,1.28],[1.105,1.28],[1.115,1.31],[1.087,1.48],[1.067,1.51],[1,1.52],[.97,1.735],[.94,1.76],[.85,1.76],[.82,1.7],[.8,1.64],[0,1.64]],lid)
  ring([[1.113,1.29],[1.12,1.3],[1.116,1.32]],edge)
  const ridges=new T.InstancedMesh(new T.BoxGeometry(.014,.145,.015),lid,144)
  for(let j=0;j<144;j++){
    const a=j*Math.PI/72
    ridges.setMatrixAt(j,new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeTranslation(0,1.403,1.102)).multiply(new T.Matrix4().makeRotationX(-.15)))
  }
  model.add(ridges)
  const hole=new T.Mesh(new RoundedBoxGeometry(.34,.025,.08,2,.012),new T.MeshBasicMaterial({color:0}))
  hole.position.set(0,1.76,.89);model.add(hole)
  return model
}
export function card(){
  const group=new T.Group()
  const edge=new T.MeshStandardMaterial({color:0xe3af57,metalness:.45,roughness:.3})
  group.add(new T.Mesh(new RoundedBoxGeometry(4.5,2.75,.065,3,.15),edge))
  for(const back of [false,true]){
    const map=print(1024,626,c=>{
      c.beginPath();c.roundRect(0,0,1024,626,32);c.clip()
      c.fillStyle=back?'#22140c':'#100d0b';c.fillRect(0,0,1024,626)
      engraving(c,1024,back?559:477)
      c.strokeStyle=foil(c,1024);c.lineWidth=2
      c.beginPath();c.roundRect(16,16,992,594,24);c.stroke()
      c.fillStyle=foil(c,1024)
      c.font='bold 24px sans-serif';c.fillText('P O W E R     /     C L U B',58,75)
      if(back){
        c.font='46px Anton';c.fillText('09 / 10',830,80)
        for(let i=0;i<10;i++){
          const x=130+i%5*190,y=235+Math.floor(i/5)*178
          c.strokeStyle=gold;c.lineWidth=2;c.beginPath();c.arc(x,y,66,0,2*Math.PI);c.stroke()
          if(i<9)bolt(c,x-32,y-42,2)
        }
        c.font='22px sans-serif';c.fillText('SAMPLE CARD',58,581)
      }else{
        c.save();c.transform(1,0,-.14,1,60,0)
        c.fillStyle='#fffaf2';c.font='258px Anton';c.fillText('POWER',60,426,670);c.fillStyle=foil(c,1024);bolt(c,720,170,6.4);c.restore()
        c.fillText('MEMBER     /     0001',58,561)
        for(let i=0;i<60;i++)c.fillRect(708+i*4,514,i%3+1,58)
      }
    })
    const face=new T.Mesh(new T.PlaneGeometry(4.49,2.74),new T.MeshStandardMaterial({map,transparent:true,roughness:.32,metalness:.2}))
    face.position.z=back?-.035:.035;face.rotation.y=back?Math.PI:0;group.add(face)
  }
  return group
}
export function beans(){
  const shape=new T.SphereGeometry(1,32,22)
  const p=shape.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const seam=Math.exp(-100*(x+.09*Math.sin(y*4))**2)
    p.setXYZ(i,x*.72,y,z*.56-(z>0?.32*z*seam:0))
  }
  shape.computeVertexNormals()
  return new T.InstancedMesh(shape,new T.MeshStandardMaterial({color:0x673720,roughness:.39}),9)
}
export function mist(){
  const geometry=new T.BufferGeometry()
  const seeds=Array.from({length:220},(_,i)=>[Math.sin(i*718)*.5+.5,Math.cos(i*77)*.5+.5,i/220]).flat()
  geometry.setAttribute('position',new T.Float32BufferAttribute(seeds,3))
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{time:{value:0},size:{value:1}},
    vertexShader:`
      uniform float time,size;
      varying float strength,smoke;
      void main(){
        float t=fract(position.z+time*(.045+position.x*.06));
        smoke=step(.77,position.z);
        vec3 p=vec3(5.8*(position.x-.5)+.23*sin(time+position.y*25.),t*6.-3.,position.y*2.-1.);
        if(smoke>.5){
          p=vec3(.38+position.x*.52+sin(t*7.+time*.7+position.y)*t*.6,1.5+t*2.1,-.5);
        }
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=size*mix(1.+position.y*2.,48.+t*100.,smoke);
        strength=sin(t*3.14159)*mix(.77,.036,smoke);
      }`,
    fragmentShader:`
      varying float strength,smoke;
      void main(){
        float r=length(gl_PointCoord-.5);
        float a=1.-smoothstep(.0,.5,r);
        gl_FragColor=vec4(mix(vec3(1.,.68,.29),vec3(1.,.91,.81),smoke),strength*a*a);
      }`})
  const cloud=new T.Points(geometry,material);cloud.frustumCulled=false;return cloud
}

// Backlit vapor in object space. The alpha falls to zero before the plane edges.
export function vapor(){
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{time:{value:0},fade:{value:0}},
    vertexShader:`
      varying vec2 v;
      void main(){
        v=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 v;
      uniform float time,fade;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec2 p=v*2.-1.;
        vec2 q=3.5*p-vec2(time*.04,time*.18);
        float a=noise(q);
        float b=noise(2.5*q+2.*a);
        float fog=.45*a+.35*b+.2*noise(7.*q+3.*b);
        float fall=1.-smoothstep(.2,.98,length(p));
        gl_FragColor=vec4(.86,.41,.12,fade*fall*fog*fog*.62);
      }`})
  const mesh=new T.Mesh(new T.PlaneGeometry(7,6),mat)
  mesh.position.set(.3,.4,-1.3)
  return mesh
}

// Additional architecture shares the diorama's orthographic projection and
// depth buffer. Everything here is rendered at build time, including the bus.
const { PI, sin, cos, min, max, floor, ceil } = Math
const cream=0xfff4dc, gold=0xffbb43, bronze=0xa96524, stone=0xd7c7b2, teal=0x146662
function block(g, center, width, height, depth, color, yaw=0) {
  const [x,y,z]=center, c=cos(yaw), s=sin(yaw)
  const p=(u,v,t)=>g.project([x+u*c+t*s,y+v,z+t*c-u*s])
  const w=width/2,h=height/2,b=depth/2
  // Project the three visible planes. Interpolate depth analytically.
  function face(a,m,n,k) {
    const [X,Y,D]=a, ux=m[0]-X,uy=m[1]-Y,vx=n[0]-X,vy=n[1]-Y
    const det=ux*vy-uy*vx
    if(Math.abs(det)<.001)return
    const x0=max(0,ceil(X+min(0,ux)+min(0,vx)-.25)),x1=min(g.w-1,floor(X+max(0,ux)+max(0,vx)+.25))
    const y0=max(0,ceil(Y+min(0,uy)+min(0,vy)-.25)),y1=min(g.h-1,floor(Y+max(0,uy)+max(0,vy)+.25))
    const ku=Math.hypot(vx,vy)/Math.abs(det),kv=Math.hypot(ux,uy)/Math.abs(det)
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
      const u=((i-X)*vy-(j-Y)*vx)/det, v=((j-Y)*ux-(i-X)*uy)/det
      const alpha=min(1,.5+min(u,1-u)/ku,.5+min(v,1-v)/kv)
      if(alpha<=0)continue
      const key=j*g.w+i, d=D+u*(m[2]-D)+v*(n[2]-D)
      if(d+(g.depth[key]===g.z[key]?.15:.001)<g.z[key])continue
      g.blend(key,(color>>16)*k,(color>>8&255)*k,(color&255)*k,alpha)
      if(alpha>.45)g.z[key]=d
    }
  }
  const front=cos(yaw+g.angle)>0?1:-1,side=sin(yaw+g.angle)>0?-1:1
  const tz=b*front,tx=w*side
  face(p(-w,-h,tz),p(w,-h,tz),p(-w,h,tz),.73+.29*max(0,front*(.9*c-.4*s)))
  face(p(tx,-h,-b),p(tx,-h,b),p(tx,h,-b),.66+.33*max(0,side*(-.4*c-.9*s)))
  face(p(-w,h,-b),p(w,h,-b),p(-w,h,b),1.09)
}
function gateway(g){
  const Z=22.45
  const slab=(x,y,w,h,b,c)=>block(g,[x,y,Z],w,h,b,c)
  for(const s of [-1,1]){
    const x=s*2.41
    g.shadow([x,.1,Z],1.1,1.1,.63)
    slab(x,.27,1.58,.33,1.53,stone)
    slab(x,1.68,1.27,2.55,1.05,0xd5baa0)
    for(const j of [-1,1])for(const i of [-1,0,1]){
      const p=[x+.53*i,.41,Z+.61*j]
      g.line(p,[p[0],2.92,p[2]],.14,cream)
      g.line([p[0],2.8,p[2]],[p[0],2.94,p[2]],.17,gold)
    }
    slab(x,2.96,1.6,.17,1.64,cream)
  }
  slab(0,3.1,6.53,.2,1.41,stone)
  slab(0,3.34,6.3,.37,1.23,cream)
  slab(0,3.55,6.6,.08,1.49,gold)
  slab(0,3.65,6.74,.13,1.61,cream)
  slab(0,3.8,1.41,.24,.88,stone)
  for(const i of [-1,1]){
    const x=.185*i
    g.line([x*2,3.96,Z],[x,4.41,Z],.108,bronze)
    g.line([x,4.22,Z],[x,4.69,Z],.133,gold)
    g.ball([x,4.86,Z],.124,gold)
    g.line([x,4.5,Z],[x*2.1,4.21,Z+.14],.066,gold)
    g.line([x,4.52,Z],[0,5.22,Z],.053,gold)
    g.line([0,5.18,Z],[x,5.46,Z],.09,gold)
  }
  g.glow([0,5.46,Z],.45,0xffc164,.34)
}
function expo(g,t) {
  // The glass hall on the square adjoins the Vostok structure.
  const X=11.66,Z=-4.95
  const slab=(x,y,z,w,h,b,c)=>block(g,[x+X,y*1.33,z+Z],w,h*1.33,b,c)
  slab(0,.21,0,6.42,.3,5.5,stone)
  slab(0,2.14,0,5.78,3.58,4.45,0xcac6bf)
  for(const j of [-1,1]){
    slab(0,2.09,2.28*j,5.73,3.27,.15,0x226059)
    for(let i=-5;i<=5;i++){
      slab(.517*i,1.93,2.41*j,.44,2.91,.12,i%2===0?0x599992:0x326975)
      slab(.517*i,1.29,2.48*j,.36,1.47,.09,i%3===0?0xffb852:0xffe4a6)
      slab(.517*i,1.93,2.55*j,.054,2.91,.105,cream)
    }
    for(const s of [-1,1])slab(2.61*s,2.1,2.54*j,.67,3.76,.52,cream)
    slab(0,3.63,2.46*j,5.59,.94,.48,teal)
    slab(0,2.83,2.72*j,4.76,.13,.74,cream)
    // Gilt numerals on both entrances.
    for(const s of [-1,1]){
      const path=[[.21,.33],[-.21,.33],[-.21,.01],[.21,.01],[.21,-.33],[-.21,-.33]]
      let prev
      for(const [x,y] of path){
        const p=[X+j*(x+s*.34),(3.63+y)*1.33,Z+j*2.81]
        if(prev)g.line(prev,p,.078,0xffee9b)
        prev=p
      }
    }
    g.glow([X,1.72,Z+j*2.61],1.74,0xffb74d,.17)
  }
  slab(0,4.18,0,6.28,.2,5.73,cream)
  slab(0,4.31,0,5.79,.11,5.21,gold)
  slab(0,4.51,0,4.35,.34,3.38,0x78b7bd)
  for(let i=-3;i<=3;i++)slab(i*.61,4.69,0,.064,.06,3.39,cream)
  for(let j=0;j<4;j++){
    const a=PI/2*j+.45
    const arm=(r,h)=>[16.4+sin(a)*r,h,-4.46+cos(a)*r]
    g.line(arm(1.48,4.2),arm(.33,7.3),.068,0xb8c6c5)
    g.line(arm(1.48,4.2),arm(.77,5.04),.075,bronze)
  }
  for(let j=0;j<2;j++){
    const phase=(j+.5)*PI+2*PI*t/60.32*4
    let prev
    for(let i=0;i<42;i++){
      const a=phase+i*.092
      const p=[16.4+1.81*sin(a),6.55+j*2.31+.45*cos(a),-4.46+1.81*cos(a)]
      if(prev)g.line(prev,p,.042,0xc9ff96,i/44)
      prev=p
    }
    g.ball(prev,.084,0xf0ffcf)
    g.glow(prev,.83,0x98fc65,.6)
  }
}
// Circular bypass around the fountain with a straight approach and a return
// trip. The shuttle decelerates near each terminus, then reverses direction.
export function shuttlePoint(t){
  const d=(1-cos(t*2*PI/60.32*2+.69))*19.45
  if(d<15){
    const u=d/15, v=1-u
    const x=-5.98*u*u*(3-2*u)
    const z=21.6-14*u
    return [x,z,Math.atan2(35.88*u*v,14)]
  }
  const a=PI/2+(d-15)/7.63
  if(a<PI)return [1.65-7.63*sin(a),7.6+7.63*cos(a),PI/2-a]
  return [1.65+d-15-7.63*PI/2,-.03,-PI/2]
}
function shuttle(g,t){
  const [x,z,a]=shuttlePoint(t)
  const p=(u,y,v)=>[x+cos(a)*u+sin(a)*v,y,z+cos(a)*v-sin(a)*u]
  const part=(y,w,h,b,c)=>block(g,p(0,y,0),w,h,b,c,a)
  g.shadow(p(0,.11,0),1.68,1.41,.66)
  part(.46,1.1,.45,2.5,0x19b87f)
  part(.71,1.13,.11,2.52,0xcaff65)
  part(1.05,1.06,.65,2.35,0x1e4651)
  part(1.43,1.15,.18,2.58,cream)
  for(const s of [-1,1]){
    for(const v of [-1,-.36,.36,1])g.line(p(s*.54,.68,v),p(s*.54,1.42,v),.035,cream)
    for(const v of [-.8,.8])g.ball(p(s*.51,.3,v),.21,0x243338)
    for(const u of [-.36,.36]){
      g.ball(p(u,.49,s*1.26),.089,0xffffbc)
      g.glow(p(u,.49,s*1.29),.42,0xffffa2,.5)
    }
  }
}
export function landmarks(g,t) {
  expo(g,t)
  gateway(g)
  shuttle(g,t)
}

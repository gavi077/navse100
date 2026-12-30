// Additional architecture shares the diorama's orthographic projection and
// depth buffer. Everything here is rendered at build time, including the bus.
const { PI, sin, cos, min, max, floor, ceil, abs } = Math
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
// The electric shuttle follows the short lane alongside the portico.
export function shuttlePoint(t){
  const u=.5-.5*cos(2*PI*t/60.32*3+.15)
  return [-18.17+5.81*u,7.18,-PI/2]
}
function shuttle(g,t){
  const [x,z,a]=shuttlePoint(t)
  const p=(u,y,v)=>[x+.7*(cos(a)*u+sin(a)*v),.03+.7*y,z+.7*(cos(a)*v-sin(a)*u)]
  const part=(y,w,h,b,c)=>block(g,p(0,y,0),w*.7,h*.7,b*.7,c,a)
  g.shadow(p(0,.11,0),1.18,.8,.66)
  part(.46,1.1,.45,2.5,0x19b87f)
  part(.71,1.13,.11,2.52,0xcaff65)
  part(1.05,1.06,.65,2.35,0x1e4651)
  part(1.43,1.15,.18,2.58,cream)
  for(const s of [-1,1]){
    for(const v of [-1,-.36,.36,1])g.line(p(s*.54,.68,v),p(s*.54,1.42,v),.035,cream)
    for(const v of [-.8,.8])g.ball(p(s*.51,.3,v),.14,0x243338)
    for(const u of [-.36,.36]){
      g.ball(p(u,.49,s*1.26),.089,0xffffbc)
      g.glow(p(u,.49,s*1.29),.42,0xffffa2,.5)
    }
  }
}

// The LED wall is a real vertical plane. Sample the graphic in its own UVs
// so that the pulse, spectrum and double helix foreshorten with the building.
function media(g,t,side){
  const a=-.252+(side<0?PI:0),yaw=a+g.angle
  const width=5.73,height=1.535,cosA=cos(yaw),sinA=sin(yaw)
  if(cosA<.04)return
  const center=[11.89+4.37*sin(a),3.58,-13.18+4.37*cos(a)]
  const [u,v,d]=g.project(center),wid=width*g.scale*cosA,hh=height*g.scale*g.up
  const cycle=t*2*PI/60.32
  const phase=cycle*25, beat=cycle*48
  const pulse=.5+.39*cos(beat)+.11*cos(beat*2)
  const iconScale=.91+.09*pulse
  for(let x=max(0,ceil(u-wid));x<=min(g.w-1,floor(u+wid));x++){
    const s=(x-u)/wid
    const dz=-sinA*width*s,mid=v+g.down*dz*g.scale
    const freq=sin(35*s-phase)*.24+.31*sin(14*s-phase*.6)
    const wave=.07*sin(s*19-phase)+.036*cos(41*s+beat)
    const q=((s*.968-phase/(2*PI)+90.5)%1)-.5
    const yECG=wave+.88*sin(29*q)*Math.exp(-104*q*q)
    const strength=.46+.42*cos(beat-7*s)
    const helix=.51*sin(s*17-phase)
    for(let y=max(0,ceil(mid-hh));y<=min(g.h-1,floor(mid+hh));y++){
      const j=(y-mid)/hh,k=x+y*g.w,z=d+g.up*dz-g.down*j*height
      if(g.z[k]>z+.24)continue
      const scan=.5+.5*cos(s*24-phase*2+j*1.9)
      const grid=abs(s*32-Math.round(s*32))<.044||abs(j*9-Math.round(j*9))<.05
      const bg=.16*(1-j*j)+.085*scan+(grid?.11:0)
      let light=0
      if(s<-.58){
        // Signed distance to a heart in locally square screen coordinates.
        // Rounded lobes blend into a V at the bottom. Its stroke and fill beat together.
        const tx=abs((s+.79)*4.82/iconScale),ty=(.67-j)*.775/iconScale
        const h=max(0,min(.5,.5*(tx+ty)))
        const dist=tx+ty>1
          ? Math.hypot(tx-.25,ty-.75)-.35355
          : Math.hypot(tx-h,ty-h)*Math.sign(tx-ty)
        light=max(0,1-abs(dist)*15)+.34*max(0,1-abs(dist)*4)
        if(dist<0)light+=.34+.28*pulse
      }else if(s>.56){
        const diff=abs(abs(j)-abs(helix))
        light=max(0,1-diff*9)
        if(abs(j)<abs(helix)&&abs(s*31-Math.round(s*31))<.1)light+=.32
      }else{
        const delta=abs(j-yECG)
        light=1.34*max(0,1-delta*10)+.38*max(0,1-delta*3)
        const bar=floor((s+1)*36)
        if(abs((s+1)*36-bar-.5)<.3&&abs(j)<.55+freq*.7)light+=.39*strength
      }
      if(abs(j)>.969)light=.75
      g.blend(k,3+bg*14+151*light,26+bg*109+197*light,52+bg*173+228*light,1)
      g.z[k]=z
    }
  }
}
const lamps=[[-18.41,11.9],[-16.82,6.62],[-13.93,16.62],[-4.67,21.43],[1.25,13.94],[-9.6,-3.02],[-7.48,-8.61],[1.82,-11.04],[5.42,-10.12],[21.37,4.07],[16.12,13.28],[12.97,17.78],[4.11,5.69],[-1.62,22.63]]
function accents(g,t){
  for(const [x,z] of lamps){
    const center=[x,3.89,z]
    g.glow(center,1.18,0xff9d36,.27)
    g.glow(center,.46,0xffcc59,.58)
    g.glow([x,.14,z],1.96,0xff9836,.13)
  }
  for(const [x,y,z] of [[-5.59,12.3,-17.1],[1.82,9.18,-3.19],[-13.1,10.25,2.03],[5.08,5.26,-10.44]]){
    const f=max(0,cos(t*2*PI*5/60.32+x*.4))**12
    g.glow([x,y,z],1.04,0xffc05c,.12+f*.63)
  }
  for(let i=0;i<20;i++){
    const a=i*PI/10
    g.glow([2.5+6.4*sin(a),.46,-3.5+6.4*cos(a)],.73,0xffae40,.28)
    g.glow([-4.4+4.91*sin(a),.38,10.45+4.91*cos(a)],1.33,0x59dfff,.44)
  }
  for(let i=0;i<7;i++){
    const a=t*PI*2/60.32+i*2*PI/7-g.angle
    g.glow([25*sin(a),.167,25*cos(a)],1.35,0xd7ff6e,.36)
  }
}
export function landmarks(g,t) {
  if(g.zone===undefined||g.zone===2)shuttle(g,t)
  if(g.zone===undefined||g.zone===1||g.zone===4){
    media(g,t,1);media(g,t,-1)
  }
  if(g.zone===undefined)accents(g,t)
}

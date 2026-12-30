import { landmarks } from './landmarks.js'
// Orthographic projection and depth convention match art/island.cpp. Positive
// Z faces the visitor. The depth plane carries the distance along the view ray.
import { fountain, wheel } from './water.js'
import { crowd } from './crowd.js'
const {min,max,cos,sin,hypot,sqrt,ceil,floor,abs,PI}=Math
const up=cos(.317),down=sin(.317),tau=PI*2
const clip=v=>min(1,max(0,v))
const glowGold=0xffdf8d
export class IslandRenderer{
  constructor(w=896,h=672){
    this.w=w;this.h=h
    this.pixels=new Uint8ClampedArray(w*h*4)
    this.base=new Uint8ClampedArray(w*h*4)
    this.depth=new Float32Array(w*h)
    this.z=new Float32Array(w*h)
    this.up=up;this.down=down;this.scale=w/51.6;this.x=w*.5;this.y=h*.627
    this.orient(0)
  }
  focus(zone){
    const points=[[-16,1.53,4.5],[-13,1.91,-4],[-11.25,1.7,12],[12.4,1.44,15.2],[16,1.9,7.3]]
    const angles=[-.52,-.28,.21,-.21,.18]
    this.up=cos(.54);this.down=sin(.54)
    this.scale=this.w/(zone===3?13.9:17)
    this.orient((angles[zone]+.30)*180/PI)
    this.x=this.w*.5;this.y=this.h*.5
    const [x,y]=this.project(points[zone])
    this.x+=this.w*.5-x;this.y+=this.h*.5-y
    this.zone=zone
  }
  orient(deg){
    const {up,down}=this;this.angle=deg*PI/180-.30
    this.cs=cos(this.angle);this.sn=sin(this.angle)
    this.lx=-.435*this.cs+.60*this.sn
    this.ly=-.68*up+down*(.60*this.cs+.435*this.sn)
    this.lz=.68*down+up*(.60*this.cs+.435*this.sn)
    this.deg=deg
  }
  project(p){
    const {up,down}=this
    const x=p[0]*this.cs+p[2]*this.sn, z=p[2]*this.cs-p[0]*this.sn
    return [this.x+x*this.scale,this.y-(up*p[1]-z*down)*this.scale,z*up+p[1]*down]
  }
  // Decoded video has the colour in the upper half and depth in the lower.
  setBase(rgba,deg,depth=null){
    const base=this.base,n=this.depth.length,z=this.depth
    base.set(rgba.subarray(0,n*4))
    for(let k=0,j=0;k<n;k++,j+=4){
      const value=depth ? depth[k] : rgba[n*4+j]
      z[k]=value<27?-100:(value-147)/3.93
      if(!depth)base[j+3]=value<12?0:value>=39?255:(value-12)*9.44
    }
    this.orient(deg)
  }
  blend(k,r,g,b,a){
    const data=this.pixels, i=k*4,old=data[i+3]
    if(a>=.995||!old){
      data[i]=r;data[i+1]=g;data[i+2]=b;data[i+3]=255*a
      return
    }
    const total=a*255+old*(1-a),w=a*255/total
    data[i]+=w*(r-data[i]);data[i+1]+=w*(g-data[i+1]);data[i+2]+=w*(b-data[i+2]);data[i+3]=total
  }
  ball(a,r,c,opacity=1){this.line(a,a,r,c,opacity)}
  // Analytic antialiased capsules. Sub-pixel lines retain coverage, including
  // the spokes, the fine splash at a jet's apex and the seams of the ball.
  line(a,b,r,color,opacity=1){
    const A=this.project(a),B=b===a?A:this.project(b)
    const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2]
    const w=this.w,h=this.h,scale=this.scale
    const x0=A[0],y0=A[1],z0=A[2],rr=r*scale,rad=rr+.58
    const left=max(0,ceil(min(x0,B[0])-rad)),right=min(w-1,floor(max(x0,B[0])+rad))
    const top=max(0,ceil(min(y0,B[1])-rad)),bottom=min(h-1,floor(max(y0,B[1])+rad))
    if(right<left||bottom<top)return
    const d2=dx*dx+dy*dy,inv=d2>.001?1/d2:0
    const lum=this.emission, z=this.z
    const cr=color>>16,cg=(color>>8)&255,cb=color&255
    const slope=abs(dy)>6&&abs(dx)>6
    const band=slope?rad*sqrt(d2)/abs(dy):0
    for(let y=top;y<=bottom;y++){
      const cy=y-y0,mid=slope?x0+cy*dx/dy:0
      const l=slope?max(left,ceil(mid-band)):left
      const m=slope?min(right,floor(mid+band)):right
      for(let x=l;x<=m;x++){
        const cx=x-x0,u=clip((cx*dx+cy*dy)*inv),px=cx-dx*u,py=cy-dy*u
        const l2=px*px+py*py
        if(l2>=rad*rad)continue
        const t=sqrt(l2),coverage=min(1,rad-t,rr*2.24)*opacity
        if(coverage<.008)continue
        const k=x+y*w
        const extra=sqrt(max(0,rr*rr-l2)),cz=z0+u*dz+extra/scale
        // Tolerance for quantisation and 4:2:0 compression applies to static
        // geometry only. The animated objects get a full-precision z-buffer.
        if(cz+(z[k]===this.depth[k]?.38:.014)<z[k])continue
        const sun=(px*this.lx+py*this.ly+extra*this.lz)/max(rr,t,.01)
        const shade=lum?1:.72+max(0,sun)*.38+extra/max(.01,rr)*.085
        this.blend(k,cr*shade,cg*shade,cb*shade,coverage)
        if(coverage>.52)z[k]=cz
      }
    }
  }
  glow(p,r,col,opacity=1){
    const [x,y,z]=this.project(p)
    if(this.z[Math.round(x)+Math.round(y)*this.w]>z+.55)return
    const rr=this.scale*r
    for(let j=max(0,ceil(y-rr));j<=min(this.h-1,floor(y+rr));j++)for(let i=max(0,ceil(x-rr));i<=min(this.w-1,floor(x+rr));i++){
      const d=((j-y)**2+(i-x)**2)/(rr*rr)
      if(d>=1)continue
      const k=i+j*this.w,weight=(1-d)**3*opacity
      if(z+1<this.z[k])continue
      const b=k*4,a=this.pixels
      if(a[b+3]<245){this.blend(k,col>>16,col>>8&255,col&255,weight);continue}
      a[b]+=(col>>16)*weight;a[b+1]+=(col>>8&255)*weight;a[b+2]+=(col&255)*weight
    }
  }
  shadow(p,rx,rz,a){
    const [x,y,z]=this.project(p),width=rx*this.scale,height=max(.86,rz*this.scale*this.down)
    for(let j=ceil(y-height);j<=floor(y+height);j++)for(let i=ceil(x-width);i<=floor(x+width);i++){
      if(j<0||i<0||i>=this.w||j>=this.h)continue
      const d=((j-y)/height)**2+((i-x)/width)**2
      if(d>=1)continue
      const k=j*this.w+i
      if(abs(z-this.z[k])<.44)this.blend(k,26,23,39,a*(1-d*d))
    }
  }
  // Analytically intersect each pixel with the vertical LED panel. The animated
  // texture stays attached to its plane throughout a drag or a full revolution.
  screen(x,z,a,id,t){
    const {up,down}=this
    const yaw=a+this.angle,sinA=sin(yaw),cosA=cos(yaw)
    if(cosA<.065)return
    const w=this.w,sz=this.scale
    const center=[x-1.36*sin(a),2.144,z-1.36*cos(a)]
    const [u,v,d]=this.project(center),wid=2.85*sz*cosA,hh=sz*1.363*up
    const sweep=((t*.34+id*.4)%1.3)*1.32-.28
    const phase=t*1.72+id*1.69
    for(let i=ceil(u-wid);i<=floor(u+wid);i++){
      if(i<0||i>=w)continue
      const tx=(i-u)/wid,sx=tx*.5+.5
      const dz=-sinA*tx*2.85,h0=v+down*dz*sz
      const shimmer=sin(phase*1.84+sx*4.2)*.5+.5
      const highlight=max(0,1-abs(sweep-sx)*8)
      for(let j=ceil(h0-hh);j<=floor(h0+hh);j++){
        if(j<0||j>=this.h)continue
        const ty=(j-h0)/hh,sy=ty*.5+.5
        const k=j*w+i,depth=d+up*dz-down*ty*1.363
        if(this.depth[k]>depth+.32)continue
        let R=5,G=58,B=37
        if(id===0){
          const v=sin(1.8*t+tx*3.4+ty*2.4)
          R+=20+v*13;G+=40+v*27;B+=6+v*8
          const xx=tx+.11*sin(phase),yy=ty+.12*cos(phase)
          const leafA=((xx+.135)*5.8-(yy+.07)*1.11)**2+((yy+.09)*1.81+(xx+.135)*2.6)**2
          const leafB=((xx-.147)*5+(yy+.128)*1.42)**2+((yy+.128)*1.77-(xx-.147)*2.6)**2
          if(leafA<1||leafB<1){R=201+25*v;G=255;B=115+44*v}
          if(abs(xx)<.019&&yy>-.11&&yy<.59){R=107;G=238;B=65}
          if(abs(xx-yy*.25+.15)<.018&&leafA<1||abs(xx+yy*.386-.14)<.015&&leafB<1){R=67;G=168;B=34}
        }else if(id===1){
          R+=14+35*shimmer;G+=99+58*shimmer;B+=93+45*shimmer
          const sw=sy-.52-.21*sin(6*sx+t*2.3)
          if(sw>0){R+=2;G+=22;B+=16}
          if(abs(sw)<.027||abs(sw+.1)<.012){R=153;G=250;B=245}
          const dots=abs((sx*4+sy*.83+t*.35)%1-.5)
          if(abs(tx)>.42&&dots<.044&&abs(ty)<.73){R+=78;G+=51;B+=54}
        }else{
          const bar=floor(sx*13)
          const col=.48+.3*sin(bar*1.9+phase*2.1)+.12*cos(.8*bar+phase*1.57)
          if(sy>.93-col*.79&&sy<.93&&sx*13%1<.67){R=23+col*86;G=124+col*95;B=76}
          if(abs(sy-.5)<.022||abs(.28-sx)<.009){R+=33;G+=77;B+=20}
        }
        if(abs(ty)>.965||abs(tx)>.979){R=174;G=247;B=139}
        const add=highlight*(1.08-sy*.46)*65
        const f=(j&1)?.98:1.04
        const pt=k*4
        this.pixels[pt]=R*f+add;this.pixels[pt+1]=G*f+add;this.pixels[pt+2]=B*f+add
        this.pixels[pt+3]=255;this.z[k]=depth
      }
    }
    const place=(dx,dy)=>[center[0]+cos(a)*dx+.11*sin(a),center[1]+dy,center[2]-sin(a)*dx+.11*cos(a)]
    if(id===1){
      const lift=cos(phase)*.58,turn=sin(phase)*.28
      this.ball(place(turn,.72),.194,0xfffdee)
      this.line(place(turn,.38),place(0,-.19),.14,0xfffef3)
      for(const sign of [-1,1]){
        this.line(place(0,-.19),place(sign*.53,-.88),.114,0xfffff3)
        this.line(place(turn,.31),place(turn+sign*.74,.46+lift),.098,0xfffef4)
      }
    }
    if(id===2){
      let prev
      for(let i=0;i<=62;i++){
        const x=i/62
        const ph=(x-t*.39+2000)%1-.5
        const y=.49+.79*sin(ph*32)*Math.exp(-121*ph**2)
        const p=place((x-.5)*5.43,y)
        if(prev)this.line(prev,p,.053,0xfeffcb)
        prev=p
      }
    }
    const centerGlow=place((sweep-.5)*4,0)
    if(sweep>.08&&sweep<.92)this.glow(centerGlow,1.9,0xadff88,.19)
  }
  paint(t,loop=false){
    this.pixels.set(this.base)
    this.z.set(this.depth)
    this.emission=true
    if(this.zone===undefined)wheel(this,loop?t*41/60.32:t)
    this.screen(-16,4.5,.65,0,t);this.screen(-13,-4,.65,1,t);this.screen(16,7.3,-.45,2,t)
    if(this.zone===undefined||this.zone===3||this.zone===2)fountain(this,t)
    this.emission=false
    crowd(this,t,loop)
    if(this.zone===undefined)landmarks(this,t)
    return this.pixels
  }
}

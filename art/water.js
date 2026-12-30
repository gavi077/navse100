// Moving parts in island coordinates. Time is independent of the camera azimuth.
const { sin, cos, sqrt, floor, PI } = Math
const tau = 2 * PI
const fract = n => n - floor(n)
const cream = 0xfff5de, pearl = 0xfffdfa, blue = 0xa5c7d6
const aqua = 0xd4f6ff, foam = 0xfffcfa, sunlight = 0xffe5ae

// Local x,y describe the face of the wheel, z its axle. Cabin floors are
// perpendicular to gravity, even when the bearing passes through the zenith.
const axleX = sin(.12), axleZ = cos(.12)
const hub = (x, y, z) => [
  -17.5 + x * axleZ + z * axleX,
  6.9 + y,
  -12.7 - x * axleX + z * axleZ
]
const radial = (angle, r, z) => hub(sin(angle)*r, cos(angle)*r, z)
const cabins = 24
const step = tau / cabins
const rim = 2.98
const cabinPaint = [0xffd084, 0xf6f6ff, 0xc6e7f3, 0xd6eaff, 0xffc5b4, 0xfffcf0]

export function wheel(g,t) {
  const phase = tau*t/41
  // Piers, splayed tubular legs, transverse bracing and axle.
  for (const side of [-1,1]) {
    const outer = .48 * side
    const apex = hub(0,0,outer)
    for (const leg of [-1,1]) {
      const x = leg * 2.07
      const foot = hub(x,-6.77,side*1.1)
      g.line(foot,apex,.076,cream)
      g.line(hub(x,-6.75,side*1.16),hub(0,0,side*.72),.037,pearl)
      g.line(foot,hub(x,-6.22,side*1.06),.15,blue)
      g.line(hub(x,-6.68,side*1.1),hub(x,-6.68,0),.12,0xb6cbdb)
      g.line(hub(x,-6.6,side*1.1),hub(0,-4.48,side*.95),.04,cream)
    }
    g.line(hub(-1.37,-4.48,side*.95),hub(1.37,-4.48,side*.95),.05,cream)
    g.ball(apex,.18,0xaac9d3)
    g.ball(hub(0,0,side*.61),.132,sunlight)
    g.glow(hub(0,0,side*.69),.49,sunlight,.50)
  }
  g.line(hub(0,0,-.59),hub(0,0,.59),.134,pearl)
  for(let i=0;i<cabins;i++) {
    const a=phase+i*step
    // Two rims linked by cross beams and a fine triangular truss.
    for(const side of [-1,1]) {
      const z=side*.18
      const rim0=radial(a,rim,z), rim1=radial(a+step,rim,z)
      const mid=radial(a+step*.5,rim,z)
      const inner=radial(a+step*.5,rim-.225,z)
      const edge=side>0 ? 0xfffce7 : 0xe1efff
      g.line(rim0,mid,.037,edge)
      g.line(mid,rim1,.037,edge)
      g.line(inner,radial(a+step*1.5,rim-.225,z),.021,blue)
      g.line(rim0,inner,.014,cream,.87)
      g.line(inner,rim1,.014,cream,.87)
      g.line(radial(a,.145,z),rim0,.016,0xfff6eb,.94)
    }
    g.line(radial(a,rim,-.19),radial(a,rim,.19),.029,0xe4eff8)
    g.line(radial(a,rim,-.18),radial(a+step,rim,.18),.014,blue,.83)
    const x=sin(a)*(rim+.162), y=cos(a)*(rim+.162)
    // The bracket turns with the rim. Its gondola hangs from a horizontal pin.
    g.line(radial(a,rim,0),hub(x,y,0),.05,blue)
    g.line(hub(x,y,0),hub(x,y-.103,0),.037,cream)
    g.line(hub(x-.055,y-.219,0),hub(x+.055,y-.219,0),.098,cabinPaint[i%6])
    g.line(hub(x-.038,y-.15,0),hub(x+.038,y-.15,0),.108,0x254664)
    g.line(hub(x-.059,y-.076,0),hub(x+.059,y-.076,0),.089,pearl)
    g.ball(hub(x-.05,y-.14,.093),.035,aqua,.90)
    g.ball(hub(x+.05,y-.14,-.093),.035,aqua,.90)
    // Waves of light travel around the truss, independently of its speed.
    const chase=.5+.5*cos(3*i*step-1.85*t)
    const intensity=chase*chase*chase
    for(const side of [-1,1]) {
      const lamp=radial(a+step*.5,rim,side*.21)
      g.ball(lamp,.035+.02*intensity,sunlight,.75+.25*intensity)
      if(intensity>.08) g.glow(lamp,.17,sunlight,.55*intensity)
    }
  }
}

// The pool and its statues are part of the permanent mesh. All of the water
// shares their origin. y=.27 is the waterline, y=.99 the bronze spillway.
const cx=-4.4, cz=10.45
const pool = (a,r,y) => [cx+r*sin(a), y, cz+r*cos(a)]
const grav=9.81
const pressure=t=>.61*sin(1.29*t)+.28*sin(2.13*t+.7)+.11*sin(.47*t-1)
const crown = Array.from({length:24},(_,i)=>{
  const outer=i>=9, inner=i>=18
  const a=inner ? (i-18)*tau/6 : (i%9+(outer ? .5 : 0))*tau/9
  return {outer, a, x:sin(a), z:cos(a), seed:i*2.3999632,
    base:inner ? .08 : outer ? .51 : .26,
    reach:inner ? .37 : outer ? 1.11 : .94,
    center:inner ? 3.50 : outer ? 2.47 : 3.74, spread:inner ? .54 : outer ? .48 : .68,
    radius:outer ? .044 : .058}
})
// Each point samples the pressure when its parcel left the nozzle. At
// constant pressure, this is an exact projectile returning to launch height.
function jet(j,u,t) {
  const release=t-u*sqrt(8*j.center/grav)
  const h=j.center+j.spread*pressure(release)+.113*sin(2*j.a-2.1*release)
  const r=j.base+u*(j.reach-j.base)*sqrt(h/j.center)
  const turbulent=u*(.033+.072*u)
  const sway=.129*sin(.82*release)*u*u
  return [
    cx+j.x*r+sway+turbulent*sin(j.seed+12*release),
    1.07+4*h*u*(1-u),
    cz+j.z*r+.068*u*sin(.9*release)+turbulent*cos(j.seed+9*release)
  ]
}
function crownJet(g,j,t) {
  const segments=16
  let prev=jet(j,0,t)
  for(let k=1;k<=segments;k++) {
    const u=k/segments
    const p=jet(j,u,t)
    const peak=4*u*(1-u)
    const sparkle=.5+.5*sin(42*u-16*t+j.seed)
    const width=j.radius*(1+.59*peak+.13*sparkle)
    const daylit=j.x<0 || sparkle>.78
    const tint=daylit ? (u<.59?foam:aqua) : (u<.6?0x9ceaff:0x43bbea)
    g.line(prev,p,width,tint,.46+.26*sparkle+.19*peak)
    if(!j.outer && u<=.625) {
      g.line([prev[0]-.039,prev[1],prev[2]+.015],[p[0]-.039,p[1],p[2]+.015],
        width*.46,foam,.87)
    }
    prev=p
  }
  // Dots in the fast return flow, mist near the top, foam at the nozzle.
  const duration=sqrt(8*j.center/grav)
  for(let k=0;k<7;k++){
    const f=fract(t/duration+j.seed+k*.618034)
    const u=.19+.81*f
    const p=jet(j,u,t)
    const drift=f*f*(.14+.29*sin(k*3.46+j.seed))
    p[0]+=drift*j.x+.12*f*cos(k+j.seed)
    p[2]+=drift*j.z+.12*f*sin(k+j.seed)
    p[1]+=.11*sin(k*7.24+j.seed)*sin(f*PI)
    g.ball(p,.026+.028*fract(j.seed+k*.17),foam,.89*sin(PI*f)**.44)
  }
  const top=jet(j,.5,t)
  g.glow(top,.355,j.x<0?0xfff6df:aqua,.12)
  g.glow(prev,.29,aqua,.2)
}
const arcs=Array.from({length:32},(_,i)=>{
  const a=(i+.5)*tau/32
  return {a,seed:i*2.39996,high:i%2===0,x:sin(a),z:cos(a)}
})
function fan(g,j,t) {
  const {a,x,z,seed,high}=j
  const head=.5+.5*sin(2.6*t-a*3+.42*sin(1.73*t+seed))
  const lift=(high ? .53 : .22)+.24*head
  const start=3.536, end=(high?5.01:4.51)+.20*head, range=end-start
  const speed=sqrt(2*grav*lift)
  const dt=(speed+sqrt(speed*speed+2*grav*(1.024-.27)))/grav
  const at=u=>{
    const r=start+u*range
    const seconds=u*dt
    return [cx+x*r, 1.024+seconds*(speed-.5*grav*seconds), cz+z*r]
  }
  let last=at(0)
  for(let k=1;k<=8;k++) {
    const p=at(k/8)
    const br=.5+.5*sin(k*2.42-17*t+seed)
    g.line(last,p,.036+.013*br,br>.42?foam:0x9decff,.73+.25*br)
    last=p
  }
  for(let k=0;k<3;k++){
    const u=fract(t/.69+seed+k*.33333)
    const p=at(u)
    p[0]+=(u*u)*.12*sin(k+seed)
    p[2]+=(u*u)*.12*cos(k+seed)
    g.ball(p,.052,foam,.92)
  }
  // A separate spray cycle and widening wave at each impact.
  const [ix,,iz]=last
  const f=fract(1.42*t+seed)
  const d=.105+.35*f
  for(let k=0;k<3;k++){
    const u=fract(3.14*t+seed+k/3)
    const angle=seed+k*tau/3
    g.ball([ix+u*.2*sin(angle),.30+.62*u*(1-u),iz+u*.2*cos(angle)],.043,foam,.87*(1-u*u))
  }
  for(const s of [-1,1]) {
    const point=b=>[ix+s*d*sin(b),.298,iz+s*d*cos(b)]
    g.line(point(a-.60),point(a),.019,aqua,.71*(1-f))
    g.line(point(a),point(a+.64),.021,foam,.66*(1-f))
  }
  g.glow([ix,.338,iz],.55,0x2ee6ff,.36+.2*head)
  g.glow([ix,.338,iz],.21,foam,.43)
}
function falls(g,t) {
  // The lower tier has many fine streams between the larger arcs.
  for(let i=0;i<56;i++) {
    const a=i*tau/56
    const flow=sin(1.77*t+i*.46)*.033
    let last=pool(a,3.60,.997)
    for(let k=1;k<=4;k++) {
      const u=k*.25
      const r=3.6+u*(.38+.07*cos(i*2.63)+flow)
      const next=pool(a,r,.997-.72*u*u)
      const brightness=.54+.29*sin(7*u-15.3*t+i*2.4)
      g.line(last,next,.038+.02*u,k===4?foam:aqua,brightness)
      last=next
    }
    g.ball(last,.079+.018*sin(12*t+i),foam,.55)
    if(i%2===0) g.glow(last,.63,0x00bcff,.35)
  }
}
function reflections(g,t) {
  // Broken reflections, stretched across the pool and moving with its waves.
  for(let i=0;i<86;i++){
    const a=i*2.399963+.015*sin(t+i)
    const r=4.01+1.41*fract(i*.6963)+.069*sin(t*1.82+i*.71)
    const span=.012+.026*fract(i*.293)
    const v=.5+.5*cos(4.23*t+i*3.29+sin(i+2.5*t))
    const color=cos(16*a)>.67?0xffdb84:(i%3?0xabedff:0xffffff)
    g.line(pool(a-span,r,.285),pool(a+span,r,.285),.023,color,.13+.56*v*v)
  }
}
export function fountain(g,t) {
  reflections(g,t)
  falls(g,t)
  for(const j of arcs) fan(g,j,t)
  for(const j of crown) crownJet(g,j,t)
  for(let i=0;i<6;i++){
    const a=i*tau/6
    g.glow(pool(a,.67,2.15+.24*sin(2*t+a)),1.13,0x16c4ff,.26)
  }
}

// A second, independent circuit surrounds the Vostok plinth. The tangential
// jets in each fan share a feed, with a pressure wave travelling around the
// basin. The spray has its own flight time, separate from the camera orbit.
const waterline=.245
const nozzleRing=Array.from({length:12},(_,i)=>{
  const a=(i+.5)*tau/12
  const x=sin(a), z=cos(a), r=i%3===0?4.92:4.78
  return {a,x,z,base:[2.5+r*x,waterline+.017,-3.5+r*z],seed:i*2.3999632,
    peak:i%3===1?1.32:.91, warmth:i%4===0}
})
const circuitPeriod=60.32
function crest(g,x,z,r,theta,alpha) {
  // Broken concentric crests, stretched by the orthographic camera.
  for(const side of [-1,1]){
    let last
    for(let k=0;k<=5;k++){
      const a=theta+(k-2.5)*.47
      const next=[x+side*r*sin(a),waterline+.024,z+side*r*cos(a)]
      if(last)g.line(last,next,.024,side>0?0xcbf9ff:0x83d7ff,alpha)
      last=next
    }
  }
}
function emitFan(g,j,phase){
  const {x,z,base,seed,peak,a,warmth}=j
  const [bx,by,bz]=base
  const head=.65+.35*sin(phase*14-3*a+.27*cos(phase*11-seed))
  const light=warmth?0xffce7a:0xa6eaff
  g.glow(base,.78,light,.18+.13*head)
  g.glow([bx,by+.19,bz],.33,foam,.27)
  for(let side=-1;side<=1;side++){
    // Ballistic trajectory with the pressure sampled at time of emission.
    const high=side===0
    const apex=high?peak:.74*peak
    const flight=sqrt(8*apex/grav)
    const reach=high?.035:side*.54
    const radial=high?-.19:.27
    const dx=radial*x+reach*z, dz=radial*z-reach*x
    const at=u=>{
      const launchPhase=phase-u*flight*tau/circuitPeriod
      const pulse=sin(launchPhase*14-3*a+.27*cos(launchPhase*11-seed))
      const h=apex*(1+.26*pulse+.065*sin(launchPhase*27+seed+side))
      const d=u*(1+.12*pulse)
      const turbulence=.039*u*u*sin(launchPhase*87+seed)
      return [bx+d*dx+.052*u*u+turbulence*z,
        by+4*h*u*(1-u),bz+d*dz-turbulence*x]
    }
    let prev=base
    for(let k=1;k<=10;k++){
      const u=k/10,p=at(u)
      const sparkle=.5+.5*cos(phase*128+seed+side-u*22)
      const thickness=(high?.037:.025)*(.86+.3*sparkle+.34*u)
      g.line(prev,p,thickness,sparkle>.39?foam:light,(high?.73:.48)+.23*sparkle)
      prev=p
    }
    // Airborne droplets separate from the returning stream and dissipate.
    for(let k=0;k<4;k++){
      const f=fract(phase/tau*Math.round(circuitPeriod/flight)+k*.25+seed+side*.37)
      const p=at(.35+.65*f)
      const drift=f*.145*sin(3.24*k+seed)
      p[0]+=z*drift
      p[2]-=x*drift
      p[1]+=.09*sin((f+k)*PI)
      g.ball(p,.024+.014*f,foam,.86*sin(f*PI))
    }
    const [ix,,iz]=prev
    const period=fract(phase*39/tau+seed+side*.28)
    crest(g,ix,iz,.07+.42*period,a+1.1*period,.55*(1-period))
    for(let k=0;k<4;k++){
      const f=fract(phase*115/tau+seed+side*.4+k*.25)
      const angle=seed+k*2.4
      g.ball([ix+.23*f*sin(angle),by+.045+.59*f*(1-f),iz+.23*f*cos(angle)],.036,foam,.82*(1-f*f))
    }
    g.glow([ix,by+.06,iz],.36,light,.25)
  }
  // A small reflected streak breaks into glints in the direction of view.
  // The depth buffer rejects the portions hidden by the platform and rail.
  for(let k=0;k<7;k++){
    const v=k/7,d=.13+v*.57
    const jitter=.071*sin(phase*39+seed+3*k)
    const w=.05+.14*(1-v)
    const p=q=>[bx-g.sn*d+g.cs*(jitter+q),by+.02,bz+g.cs*d-g.sn*(jitter+q)]
    g.line(p(-w),p(w),.026,light,(1-v)*(.36+.24*cos(phase*33+k*1.3+seed)))
  }
}

export function rocketJets(g,t) {
  const phase=t*tau/circuitPeriod
  for(let i=0;i<126;i++){
    const a=i*2.3999632+.012*sin(phase*19+i)
    const r=4.07+1.96*fract(i*.3179)+.06*sin(phase*16+3*i)
    const w=.055+.129*fract(i*.431)
    const x=2.5+r*sin(a),z=-3.5+r*cos(a)
    const glint=.5+.5*sin(phase*35+i*3.71+.73*cos(phase*21+i))
    g.line([x-g.cs*w,.261,z+g.sn*w],[x+g.cs*w,.261,z-g.sn*w],
      .023,i%4===0?0xffdc95:0xc5f3ff,.045+.57*glint**4)
  }
  for(const nozzle of nozzleRing)emitFan(g,nozzle,phase)
}

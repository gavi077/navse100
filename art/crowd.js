// All distances, including the length of a stride, are in island coordinates.
// A person faces local +Z. Joint proportions below are fractions of body height.
const {PI, sin, cos, sqrt, max, min, floor, atan2} = Math
const TAU = 2*PI
const mod = (a,n) => a - n*floor(a/n)
const smooth = x => { x=min(1,max(0,x)); return x*x*(3-2*x) }
const shirts = [0x235388,0xfff9ed,0xee5037,0x1c414c,0xffbf74,0x51a097,0x204971,
  0xfce7d2,0xfff8ed,0xd46546,0xfff5ef,0x255657,0x73a5d0,0xeaa044,0x142d47,0x2c7d81]
const slacks = [0x132843,0x303a4d,0x25272f,0x335278,0x102438,0xac8b6b,0x4e6e82,0x1d3b4a]
const complexions = [0xf5bb85,0xf6c598,0xc07f52,0xf4b989,0xde9d6c,0xffc799]
const hair = [0x4c2519,0x956341,0x291c1b,0x35252b,0xaf7436,0x241b18,0x311e15,0x6f432a]
let seed=0x51ac69
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const pick = a => a[floor(random()*a.length)]
function costume(height, shirt) {
  return {
    h:height||1.05+.18*random(), shirt:shirt||pick(shirts), pants:pick(slacks),
    skin:pick(complexions), hair:pick(hair), shoes:random()<.5?0x302e32:0xfff8de,
    cut:random(),phase:TAU*random(), stride:.63+.09*random(),
    rhythm:.88+.24*random(), stance:.85+.35*random(), hand:random()<.5?1:-1
  }
}
const WALK=0, CHAT=1, GREET=2, SPEAKER=3, EXERCISE=4, PLAYER=5, WATCH=6
const walkers=[], still=[]
function stand(x,z,y,a,action,h,c){
  still.push({x,z,y,a,action,look:costume(h,c)})
}
// Closed routes with a straight section on each side and circular ends.
// A full lap includes an integer number of gaits to avoid a discontinuity.
function path(x,z,az,length,r,speed,gaps){
  const perimeter=2*length+TAU*r
  let offset=0
  const sum=gaps.reduce((a,b)=>a+b,0)
  for(const gap of gaps){
    const look=costume()
    offset+=perimeter*(gap/sum)
    look.stride=perimeter/(look.h*Math.round(perimeter/(look.stride*look.h)))
    walkers.push({x,z,az,length,r,speed,look,perimeter,offset})
  }
}
path( 2.03,20.02,0,6.84,.659,.57,[1.8,.8,2.4,1.3,.74,1.24,.78])
path(-2.03,20.02,PI,6.84,.659,.49,[1,.73,2.7,1.08,2.6,.64,1.21])
path(0,-1.16,PI/2,17.98,.467,.62,[.74,1.8,1,.52,1.22,.77,1.75,2.5,.68,1.2,1.4,.8,2.1,1.13,1.68,1])
path(1.65,7.6,.45,0,6.90,.59,[1,.48,.96,.62,2.82,.85,1.23,.77,.9,1.67,.91,1.36,.65,.57])
path(1.65,7.6,-.3,0,7.53,-.52,[1.2,1.6,1.32,.48,1,1.9,.52,1.1,2.2,.75,1.31,1])
path(-8.68,5.15,PI/2,3.72,.548,.48,[1.13,.81,1.21,1.82,1.14,.93])
// People who have stepped aside for a conversation.
stand(-.45,17.33,.1,.96,CHAT)
stand(.39,17.92,.1,-2.28,CHAT)
stand(.22,16.88,.1,-.67,GREET)
stand(-.58,20.54,.1,1.5,CHAT)
stand(.45,20.26,.1,-1.35,WATCH)
stand(-.1,22.47,.1,-.39,GREET,1.12,0xffdf97)
stand(.45,22.9,.1,-.9,WATCH,.82,0x65d3c3)
stand(10.02,6.08,.1,1.11,CHAT)
stand(10.82,6.77,.1,-2.3,CHAT)
stand(11.61,6.13,.1,1.45,GREET)

function onStage(x,z,az,actors){
  const s=sin(az), c=cos(az)
  for(const [l,f,turn,act,h,col] of actors)
    stand(x+c*l+s*f,z-s*l+c*f,.36,az+turn,act,h,col)
}
onStage(-16,4.5,.65,[
  [-1.3,.6,.29,SPEAKER,1.16,0xffffff],[.23,.64,-1.11,WATCH],[1.15,1.24,-1.52,CHAT]
])
onStage(-13,-4,.65,[
  [-.4,.28,-.19,SPEAKER,1.19,0xffbf52],[1.12,.4,-.47,GREET,1.13,0x5be1b8]
])
onStage(16,7.3,-.45,[
  [-1.85,-.26,.08,EXERCISE,1.15,0xff783b],[0,-.35,0,EXERCISE,1.13,0xffffff],
  [1.78,-.22,-.08,EXERCISE,1.17,0x28c3a0],[-1.11,1.41,.04,EXERCISE,1.12,0xffcf66],
  [.94,1.44,-.06,EXERCISE,1.16,0x6accd4]
])
// A group watching the pass from either edge of the playing field.
for(const [x,z,h,col] of [[-1.78,-2.64,1.14,0x0c8e99],[-.94,-2.77,.93,0xff5539],
  [.64,-2.54,1.16,0xffffff],[-.95,2.68,1.08,0x31779a],[.86,2.68,1.13,0xf69a31],[1.5,2.3,.9,0x147368]])
  stand(12.4+x,15.2+z,.15,atan2(-x,-z),WATCH,h,col)

// Pose a single articulated figure. Foot contact uses the actual displacement
// along the path, so faster and taller pedestrians keep their feet planted.
function figure(g,t,look,x,z,ground,a,action,travel=0,pass=null) {
  const {h,phase,shirt,pants,skin}=look
  // The spectators track the moving pass with the head first and shoulders
  // following a little later. Feet stay in place.
  const watchingBall=action===WATCH&&ground===.15
  const follow=watchingBall?atan2(12.4+2.04*sin(PI*(t-.29)/turn)-x,15.2-z)-a:0
  const gaze=atan2(sin(follow),cos(follow))
  const s=sin(a)*h, c=cos(a)*h
  function p(l,y,f){return [x+c*l+s*f,ground+y*h,z-s*l+c*f]}
  const walking=action===WALK, playing=action===PLAYER, gym=action===EXERCISE
  const time=t*look.rhythm, gait=travel/(look.stride*h)+phase/TAU
  const hipAngle=TAU*(gait-.28)
  const breath=sin(time*2.04+phase)
  const shift=sin(time*1.36+phase)
  const beat=1.72*t+.08*sin(phase)
  const lift=gym? .5-.5*cos(beat):0
  const bend=playing?pass.bend:gym? .093*(1-lift):0
  const hipY=walking? .486+.012*cos(hipAngle*2):.494-bend
  const hipX=walking?-.019*cos(hipAngle):.019*shift
  const waistF=playing?-.32*bend:gym?-.63*bend:0
  const shoulderY=hipY+.269+.005*breath
  const shoulderX=hipX+(playing?0:.009*shift)
  const shoulderF=walking? .024:playing? .022+.16*bend:gym? .016+.49*bend:.008+.007*breath
  const twist=walking?-.026*cos(gait*TAU):.012*sin(time*1.15+phase)-.035*gaze
  const footSpread=playing? .103:gym? .133:.068*look.stance
  // Soft contact directly underneath, longer shadow towards the rear right.
  g.shadow([x+.22*h,ground+.012,z-.17*h],.196*h,.129*h,.21)
  g.shadow([x+.043*h,ground+.012,z-.035*h],.161*h,.108*h,.35)
  for(let k=-1;k<=1;k+=2){
    const u=mod(gait+(k<0? .5:0),1)
    let f=playing? .097*k:gym? .015*k:.034*k, ay=.041, toe=0
    if(walking){
      if(u<=.56){
        f=(.28-u)*look.stride
        ay+=.031*smooth((u-.46)/.10)
        toe=-.031*smooth((u-.46)/.10)+.024*(1-smooth(u/.10))
      }else{
        const v=(u-.56)/.44
        // Smooth Hermite swing matching both endpoints of the ground stroke.
        f=look.stride*(-.28+.56*smooth(v)-.44*v*(1-v)*(1-2*v))
        ay+=.031*(1-v)+.088*sin(v*PI)**2
        toe=-.031+.055*smooth(v)
      }
    }
    // Two-link leg. Knee faces forward even when the foot has swung back.
    const ankleX=k*footSpread, topX=hipX+.061*k
    const dz=f-waistF, dy=hipY-ay
    const reach2=dy*dy+dz*dz
    const kneeOffset=sqrt(max(0,.241**2-.25*(reach2+(ankleX-topX)**2))/reach2)
    const knee=p((topX+ankleX)*.5,(hipY+ay)*.5+dz*kneeOffset,(waistF+f)*.5+dy*kneeOffset)
    const ankle=p(ankleX,ay,f)
    g.line(p(topX,hipY,waistF),knee,.046*h,pants)
    g.line(knee,ankle,.034*h,playing?skin:pants)
    g.line(ankle,p(ankleX+.008*k,ay+toe,.082+f),.036*h,look.shoes)
  }
  g.line(p(hipX-.051,hipY-.011,waistF),p(hipX+.051,hipY-.011,waistF),.061*h,pants)
  g.line(p(hipX,hipY+.026,waistF),p(shoulderX,shoulderY-.034,shoulderF),.093*h,shirt)
  if(playing||gym) {
    // Bib and edge piping on the sports kits.
    g.line(p(shoulderX-.037,shoulderY-.043,shoulderF+.086),p(shoulderX+.037,shoulderY-.043,shoulderF+.086),.015*h,0xf6eedb)
    for(let k=-1;k<=1;k+=2)g.line(p(hipX+.088*k,hipY-.018,waistF),p(shoulderX+.094*k,shoulderY-.072,shoulderF),.012*h,0xffefce)
  }
  g.line(p(shoulderX-.095,shoulderY,shoulderF-twist),p(shoulderX+.095,shoulderY,shoulderF+twist),.056*h,shirt)
  const nod=(action===CHAT||action===SPEAKER)? .016*sin(3.11*time+phase):.004*breath
  const tilt=playing?pass.tilt:action===WATCH? .013*sin(2.4*t+phase):0
  const neck=shoulderY+.056, headX=shoulderX+.005*shift+.023*gaze
  const headF=shoulderF+.032+nod-tilt*.53
  const face=p(headX,neck+.079+tilt*.31,headF)
  g.line(p(shoulderX,neck-.033,shoulderF),p(headX,neck+.027,headF),.046*h,skin)
  g.ball(face,.074*h,skin)
  g.ball(p(headX-.027*gaze,neck+.113,headF-.029-tilt),.076*h,look.hair)
  if(look.cut<.24)g.line(p(headX,neck+.105,headF-.076),p(headX,neck-.026,headF-.101),.058*h,look.hair)
  else if(look.cut>.92)g.ball(p(headX,neck+.159,headF-.063),.046*h,look.hair)

  for(let k=-1;k<=1;k+=2){
    const sx=shoulderX+.115*k, sy=shoulderY-.008, sf=shoulderF+twist*k
    const shoulder=p(sx,sy,sf)
    let elbow,hand
    if(playing){
      // The inside of each palm stays on the surface of the ball in possession.
      const hx=.122*k, hy=pass.y-.047, hf=pass.f-.104
      const dy=hy-sy,dz=hf-sf,dx=hx-sx
      const len2=dy*dy+dz*dz+dx*dx
      const length=sqrt(max(.0001,len2))
      // Limit extension with a continuous reach bound. Elbows point down/out.
      const amount=min(1,.396/length)
      const half=.5*amount
      const flex=sqrt(max(.00012,.201**2-len2*half*half))
      const rot=flex*.90/sqrt(max(.0001,dy*dy+dz*dz))
      elbow=p(sx+dx*half+k*.436*flex,sy+dy*half-dz*rot,sf+dz*half+dy*rot)
      hand=p(sx+dx*amount,sy+dy*amount,sf+dz*amount)
    }else if(gym){
      // Raise both arms while straightening the knees, then lower into a squat.
      const angle=.18+2.67*lift
      const ex=sx+k*.197*sin(angle), ey=sy-.197*cos(angle)
      elbow=p(ex,ey,sf+.038)
      hand=p(ex+k*.185*sin(angle+.26),ey-.185*cos(angle+.26),sf+.105)
    }else{
      let up=.06+.038*shift*k, fore=.2+.083*breath*k, side=.034
      if(walking){
        up=-k*.42*cos(TAU*gait)
        fore=up+.25+.13*sin(gait*TAU)*k
      }else if(action===GREET&&k===look.hand){
        const wave=smooth((cos(time*1.21+phase)+.42)*.91)
        const swing=.14+1.72*wave, raise=.29+2.58*wave
        const ex=sx+k*.186*sin(swing),ey=sy-.186*cos(swing),ef=sf+.054
        const hx=k*wave*.091*sin(time*7.3), r=sqrt(.193**2-hx*hx)
        elbow=p(ex,ey,ef)
        hand=p(ex+hx,ey-r*cos(raise),ef+r*sin(raise))
      }else if(action===SPEAKER&&k===look.hand){
        elbow=p(sx+k*.037,sy-.126,sf+.137)
        hand=p(sx*.52,sy+.029,sf+.162)
        g.line(hand,p(shoulderX+k*.024,sy+.115,sf+.128),h*.026,0x1e282a)
      }else if((action===CHAT||action===SPEAKER)&&k===(action===CHAT?look.hand:-look.hand)){
        const wave=smooth(.51+.51*sin(1.92*time+phase))
        up=.23+.54*wave
        fore=1.31+1.03*wave
        side=.047+.027*wave
      }else if(action===WATCH&&k===look.hand){
        up=.09
        fore=.2+.89*smooth((cos(time+phase)-.14)*1.25)
      }
      if(!elbow){
        const ex=sx+side*k,ey=sy-.188*cos(up),ef=sf+.188*sin(up)
        elbow=p(ex,ey,ef)
        hand=p(ex-.019*k,ey-.183*cos(fore),ef+.183*sin(fore))
      }
    }
    g.line(shoulder,elbow,.036*h,shirt)
    g.line(elbow,hand,.028*h,skin)
    if(!walking)g.ball(hand,.037*h,skin)
  }
}

const players=[costume(1.34,0x05778d),costume(1.34,0xde3739)]
players[0].pants=0x142f55
players[1].pants=0x25344b
players[0].shoes=players[1].shoes=0xfff7eb
const courtY=.15, range=2.605, axis=.12
const dx=cos(axis), dz=-sin(axis)
const turn=2.32, air=1.37
// Time since releasing, forward ball centre, vertical centre, knee compression,
// upward head tilt. The receiver first yields to the ball, then winds up.
const passes=[
  [0,.428,.989,.007,.019],
  [.105,.436,1.064,.0,.036],
  [.38,.415,.89,.031,.041],
  [.8,.318,.663,.028,.018],
  [1.54,.252,.632,.049,.004],
  [2.02,.269,.698,.055,-.004],
  [2.60,.346,.792,.036,.012],
  [3.14,.356,.816,.048,.024],
  [3.44,.377,.83,.055,.031],
  [turn+air-.11,.397,.905,.037,.024],
  [turn+air,.428,.989,.007,.019],
  [turn+air+.19,.309,.748,.085,-.006],
  [turn+air+.37,.292,.723,.077,-.004],
  [2*turn-.32,.267,.659,.103,-.009],
  [2*turn-.17,.307,.737,.078,.005],
  [2*turn,.428,.989,.007,.019]
]
function passerPose(age){
  let i=1
  while(i<passes.length-1&&age>passes[i][0])i++
  const from=passes[i-1],to=passes[i]
  const u=(age-from[0])/(to[0]-from[0])
  // Avoid slowing to a stop just before impact or release.
  const k=i===passes.length-1?u*u:i===10?u:i===11?1-(1-u)**2:smooth(u)
  const interp=j=>from[j]+k*(to[j]-from[j])
  return {f:interp(1),y:interp(2),bend:interp(3),tilt:interp(4)}
}
function game(g,t){
  const tick=mod(t+.53,turn*2), u=mod(tick,turn)
  const sign=tick<turn?1:-1
  const look=players[0]
  const h=look.h
  let d,b
  for(let i=0;i<2;i++){
    const side=2*i-1, pose=passerPose(mod(tick+i*turn,2*turn))
    const x=12.4+side*range*dx, z=15.2+side*range*dz
    figure(g,t,players[i],x,z,courtY,axis-side*PI/2,PLAYER,0,pose)
    if(side===sign){d=side*(range-h*pose.f);b=pose.y*h}
  }
  if(u<air){
    const f=u/air
    d=sign*(range-h*passes[0][1])*(2*f-1)
    // Ballistic free flight with gravity scaled by the scene's athlete height.
    b=h*passes[0][2]+.5*9.81*(h/1.8)*u*(air-u)
  }
  const x=12.4+d*dx, y=courtY+b, z=15.2+d*dz
  const ball=[x,y,z], r=.21
  g.shadow([x+b*.34,courtY+.01,z-b*.22],r+b*.026,r+b*.023,.42-b*.068)
  g.ball(ball,r,0xff680c)
  // Two curved seams and a small, sun-facing glint make spin visible close up.
  const rotation=4.4*t
  for(let k=0;k<2;k++){
    let prev
    for(let j=0;j<=12;j++){
      const angle=j*TAU/12
      const lat=angle
      const px=k===0?cos(lat)*cos(rotation):sin(lat)*sin(rotation)
      const py=k===0?cos(lat)*sin(rotation):-sin(lat)*cos(rotation)
      const pz=k===0?sin(lat):cos(lat)
      const v=[x+r*px,y+r*py,z+r*pz]
      if(prev)g.line(prev,v,.014,0x973112)
      prev=v
    }
  }
  g.ball([x-.096,y+.144,z+.105],.05,0xffcd58,.93)
}

function walk(g,t,w){
  const {look,az,x,z,r,length,speed,offset,perimeter}=w
  const pos=mod(t*speed+offset,perimeter)
  let u,v,heading
  if(pos<length){
    u=r;v=pos-length*.5;heading=0
  }else if(pos<length+PI*r){
    const phi=(pos-length)/r
    u=r*cos(phi);v=length*.5+r*sin(phi);heading=-phi
  }else if(pos<2*length+PI*r){
    u=-r;v=length*1.5+PI*r-pos;heading=PI
  }else{
    const phi=(pos-2*length-PI*r)/r
    u=-r*cos(phi);v=-length*.5-r*sin(phi);heading=PI-phi
  }
  const c=cos(az),s=sin(az)
  figure(g,t,look,x+c*u+s*v,z-s*u+c*v,.10,az+heading+(speed<0?PI:0),WALK,t*Math.abs(speed))
}
export function crowd(g,t,loop=false){
  for(const visitor of walkers){
    const period=visitor.perimeter/Math.abs(visitor.speed)
    const rate=loop?Math.max(1,Math.round(60.32/period))*period/60.32:1
    walk(g,t*rate,visitor)
  }
  for(const a of still)figure(g,t,a.look,a.x,a.z,a.y,a.a,a.action)
  game(g,t)
}

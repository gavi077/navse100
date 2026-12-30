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
    h:height||.78+.18*random(), shirt:shirt||pick(shirts), pants:pick(slacks),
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
// Unevenly spaced parties walk in opposite directions past the statues.
// The single-file ring on the upper pool fits between its curb and the jets.
const gaps=n=>Array.from({length:n},()=>.49+random()**1.8*1.7)
path(-4.4,10.45,.64,0,6.50,.57,gaps(23))
path(-4.4,10.45,-.73,0,7.02,-.58,gaps(17))
path(2.5,-3.5,.22,0,6.74,.58,gaps(28))
// Links between the exhibition halls, check-ups, market and sports plaza.
path(-6.6,-5.7,.23,5.9,.49,.51,gaps(10))
path(-14.65,8.28,PI/2,5.18,.57,.53,gaps(8))
path(-14.1,14.08,PI/2,4.25,.48,-.43,gaps(7))
path(5.75,7.11,.46,5.48,.54,-.52,gaps(9))
path(.62,19.92,-.11,5.92,.58,.56,gaps(9))
path(19.91,3.28,.16,4.32,.5,-.46,gaps(6))
path(-14.84,-3.54,PI/2,4.05,.46,.48,gaps(6))

// People who have stepped aside to chat, a visitor taking a picture,
// and family groups gathered next to the exhibits.
function party(x,z,yaw,child=false){
  const sx=cos(yaw),sz=-sin(yaw)
  stand(x-.34*sx,z-.34*sz,.1,yaw+1.33,CHAT)
  stand(x+.34*sx,z+.34*sz,.1,yaw-1.38,random()<.22?GREET:WATCH)
  if(child)stand(x-.11*sx-.51*sz,z-.11*sz+.51*sx,.1,yaw+PI,GREET,.65)
}
for(const [x,z,yaw,kid] of [
  [-6.9,18.17,.27,1],[-10.52,16.11,-.8],[-12.5,15.61,.57],
  [-1.55,18.73,1.07],[-.76,21.31,.24,1],[-4.42,19.56,.76],
  [3.41,21.67,.19],[4.65,22.74,.41],[10.47,20.15,.51,1],
  [3.89,12.07,-.48],[2.96,14.48,-.47,1],[5.39,9.73,.6],
  [-18.66,8.53,.25],[-19.63,9.14,.9,1],[-8.13,-.71,-.15],
  [-4.82,-8.67,.5],[-2.48,-9.89,-.17],[-8.32,-9.22,.64,1],
  [-1.67,3.29,.19],[.66,4.41,.85,1],[2.87,4.22,.1],
  [7.09,2.96,-.51],[9.9,-1.94,-.05],[13.62,-2.76,1.74,1],
  [17.45,1.65,.33],[18.05,4.93,-.3],[17.96,7.02,.97],
  [12.26,9.85,-.12],[14.03,11.36,.4],
  [9.48,-8.63,.27],[15.44,-6.94,.43]
])party(x,z,yaw,kid)

const courtX=10.8,courtZ=5.7,courtY=.15
function onStage(x,z,az,actors,y=.10){
  const s=sin(az), c=cos(az)
  for(const [l,f,turn,act,h,col] of actors)
    stand(x+c*l+s*f,z-s*l+c*f,y,az+turn,act,h,col)
}
onStage(-10.7,-6.1,.31,[
  [-1.24,.58,.38,SPEAKER,.88,0xffffff],[.18,1.03,-1.85,WATCH],
  [1.17,1.46,-2.14,CHAT],[-.79,1.77,PI,WATCH],[.14,2.14,-2.51,WATCH]
])
onStage(13.2,1,-.28,[
  [-1.1,.9,.13,SPEAKER,.92,0xffbf52],[1.17,1.03,-.48,GREET,.87,0x5be1b8],
  [-.29,1.64,-2.4,WATCH],[1.69,2.1,-2.65,WATCH],[2.26,2.66,-2.61,WATCH]
])
onStage(-14.7,11.8,0,[
  [-2.08,1.06,-2.79,WATCH],[.07,1.13,PI,WATCH],[1.34,1.11,2.76,CHAT]
])
onStage(15.7,8.6,-.38,[
  [-1.26,-.68,.08,EXERCISE,.86,0xff783b],[0,-.68,0,EXERCISE,.92,0xffffff],
  [1.26,-.68,-.08,EXERCISE,.87,0x28c3a0],[-1.26,.68,.04,EXERCISE,.89,0xffcf66],
  [0,.68,0,EXERCISE,.84,0x1476aa],[1.26,.68,-.06,EXERCISE,.93,0xd85674]
],.15)
for(const [x,z,h,col] of [[-1.44,-2.28,.84,0x0c8e99],[-.76,-2.50,.78,0xff5539],
  [.34,-2.34,.93,0xffffff],[-1.03,2.42,.83,0x31779a],[.47,2.58,.87,0xf69a31],[1.28,2.3,.79,0x147368]])
  stand(courtX+x,courtZ+z,courtY,atan2(-x,-z),WATCH,h,col)

onStage(18.56,-2.37,-.446,[
  [-.4,.51,.22,SPEAKER,.83,0x9ee75d],[.28,1.42,-2.89,WATCH],
  [-.64,1.82,2.87,WATCH],[.92,1.69,-2.22,CHAT]
])

// Pose a single articulated figure. Foot contact uses the actual displacement
// along the path, so faster and taller pedestrians keep their feet planted.
function figure(g,t,look,x,z,ground,a,action,travel=0,pass=null) {
  const {h,phase,shirt,pants,skin}=look
  // The spectators track the moving pass with the head first and shoulders
  // following a little later. Feet stay in place.
  const watchingBall=action===WATCH&&ground===.15
  const follow=watchingBall?atan2(courtX+1.93*sin(PI*(t-.18)/turn)-x,courtZ-z)-a:0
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

const players=[costume(.96,0x05778d),costume(.96,0xde3739)]
players[0].pants=0x142f55
players[1].pants=0x25344b
players[0].shoes=players[1].shoes=0xfff7eb
const range=2.28, axis=.12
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
    const x=courtX+side*range*dx, z=courtZ+side*range*dz
    figure(g,t,players[i],x,z,courtY,axis-side*PI/2,PLAYER,0,pose)
    if(side===sign){d=side*(range-h*pose.f);b=pose.y*h}
  }
  if(u<air){
    const f=u/air
    d=sign*(range-h*passes[0][1])*(2*f-1)
    // Ballistic free flight with gravity scaled by the scene's athlete height.
    b=h*passes[0][2]+.5*9.81*(h/1.8)*u*(air-u)
  }
  const x=courtX+d*dx, y=courtY+b, z=courtZ+d*dz
  const ball=[x,y,z], r=h*.16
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
  g.ball([x-.46*r,y+.68*r,z+.51*r],.038,0xffcd58,.93)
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

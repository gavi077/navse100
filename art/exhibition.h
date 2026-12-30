// Construction units are the same as in island.cpp. All solids are generated
// in local space and then placed rigidly, including normals and shadow casters.
const V amber{555,307,99}, whiteLight{549,434,293}, blueLight{423,600,761};
const V bronze=C(0x895232), slate=C(0x55647b), navy=C(0x152d48);
struct Placement {
  size_t t=T.size(),b=B.size();
  void place(V origin,float yaw=0,float k=1,float height=1){
    auto move=[&](V p){return origin+(p*V{k,k*height,k}).rot(yaw);};
    for(size_t i=t;i<T.size();i++){
      auto& f=T[i]; f.p=move(f.p); f.q=move(f.q); f.r=move(f.r);
      f.n=(f.q-f.p).cross(f.r-f.p).norm();
    }
    for(size_t i=b;i<B.size();i++){auto& s=B[i];s.p=move(s.p);s.r*=k;s.h*=k*height;}
  }
};
void arch(V p,float r,float h,float width,V color,int n=40){
  auto at=[&](float angle){return p+X*(r*cosf(angle))+Y*(h*sinf(angle));};
  for(int i=0;i<n;i++)rod(at(i*pi/n),at((i+1)*pi/n),width,color,-1,5);
}
void cosmos(){
  Placement part;
  // A lantern over the vaulted nave. The base of the dome and its clerestory
  // are visible even when the camera turns behind the entrance.
  const V limestone=C(0xf5e8da), joint=C(0xbaa18d);
  box(O,10.76,.32,11.18,stone);
  box({0,.28,0},9.86,4.61,10.43,limestone);
  for(int side:{-1,1}){
    box({side*4.924f,.51,0},.13,3.38,10.15,navy);
    for(int j=-7;j<=7;j++){
      V p={side*5.014f,.46f,j*.677f};
      box(p,.19,4.29,.13,limestone);
      box(p+Y*.33+Z*.335,.11,2.43,.498,j%3?C(0x366594):amber);
      box(p+Y*2.87+Z*.335,.15,.044,.62,bronze);
      box(p+Y*4.02,.24,.22,.228,stone);
    }
    box({side*5.08f,4.65,0},.29,.25,10.66,ice);
    box({side*5.04f,4.61,0},.24,.058,10.66,amber);
  }
  for(int j=0;j<26;j++){
    auto roof=[](float a,float z){return V{4.98f*cosf(a),4.82f+2.27f*sinf(a),z};};
    float a=j*pi/26,b=(j+1)*pi/26;
    quad(roof(a,-5.34),roof(a,5.34),roof(b,5.34),roof(b,-5.34),C(0x91a0b8));
    rod(roof(a,-5.34),roof(a,5.34),.036,slate,-1,4);
  }
  V center={0,5.92,-1.97};
  cyl(center,3.57,1.62,limestone,-1,64);
  cyl(center+Y*1.31,3.75,.19,stone,-1,64);
  cyl(center+Y*1.5,3.48,1.04,navy,-1,64);
  for(int i=0;i<36;i++){
    float a=i*tau/36;
    V u=center+Y*1.5+Z.rot(a)*3.47;
    cyl(u,.108,.95,ice,-1,8);
    V p=center+Y*1.54+Z.rot(a+pi/36)*3.48;
    box(p,.33,.54,.034,i%4==2?C(0xffce7d):C(0x638498),a);
    ball(p+Y*.52,.166,i%4==2?amber:slate);
  }
  V drum=center+Y*2.49;
  cyl(drum,3.59,.13,bronze,-1,72);cyl(drum+Y*.13,3.65,.13,ice,-1,72);
  V cap=drum+Y*.26;
  auto dome=[&](int i,int j){
    const float a=tau*i/56,h=j*pi/28;
    return cap+V{0,3.14f*sinf(h),3.49f*cosf(h)}.rot(a);
  };
  for(int i=0;i<56;i++)for(int j=0;j<14;j++){
    V a=dome(i,j),b=dome(i,j+1),c=dome(i+1,j+1),d=dome(i+1,j);
    quad(a,b,c,d,C(0x265a96)*R(.85,1.12));
    rod(a,b,i%4?.022:.044,i%4?C(0xaabed3):ice,-1,4);
    if(j%2==0)rod(a,d,.018,C(0x729eba),-1,4);
  }
  cyl(cap+Y*3.14,.22,.08,gold);
  for(int side:{-1,1}){
    Placement portal;
    for(int i=0;i<5;i++)box({0,.067f*i,5.64f},10.86-i*.22,.078,1.77-i*.18,limestone);
    // Recessed glass arcade, glazed panels and interior balconies.
    box({0,.35,5.285},9.78,5.16,.15,C(0x272430));
    for(int ix=-5;ix<=5;ix++)for(int iy=0;iy<6;iy++){
      V p={ix*.537f,.41f+iy*.81f,5.385f};
      V c=iy==0?V{435,R(188,341),R(59,152)}:iy<3?(R()<.4?C(0x3478a6):C(0xcd8241)):C(0x354f64);
      box(p,.498,.76,.028,c*R(.85,1.1));
      if(iy<3||ix%3==0)box(p+Y*.56+Z*.02,.45,.042,.036,whiteLight);
    }
    for(int i=-2;i<=2;i++)box({0,1.19f+i*.82f,5.45},5.97,.074,.18,bronze);
    for(int i=-6;i<=6;i++)box({i*.498f,.36,5.535},.052,5.2,.16,i%3==0?bronze:navy);
    for(int i=0;i<40;i++){
      const auto arc=[](int j){float a=j*pi/40;return V{3.04f*cosf(a),.36f+4.69f*sinf(a),5.74};};
      V a=arc(i),b=arc(i+1);
      quad(a,b,{b.x,5.94f,b.z},{a.x,5.94f,a.z},limestone);
    }
    for(int sign:{-1,1}){
      box({4.01f*sign,.34,5.53},1.98,5.65,.45,limestone);
      V col={4.5f*sign,.32f,5.61f};
      box(col,1.07,6.02,.98,limestone);
      box(col,1.18,.62,1.09,slate);
      for(int k=1;k<=7;k++){
        box(col+Y*(.7+k*.652),1.105,.029,1.002,joint);
        if(k%2==1)ball(col+Y*(.94+k*.652)+Z*.479,.117,joint,.198);
      }
      box(col+Y*5.19,1.24,.15,1.12,stone);
      box(col+Y*5.31,1.29,.086,1.15,amber);
      box(col+Y*5.42,1.18,.55,1.13,ice);
      box(col+Y*5.97,1.27,.11,1.24,pale);
      cyl(col+Y*6.06,.39,.24,bronze);
      if(side>0)statue(col+Y*6.29,sign*.24,1.52);
    }
    arch({0,.36,5.78},3.02,4.69,.11,bronze);
    arch({0,.36,5.86},3.17,4.80,.073,ice);
    arch({0,.36,5.815},3.01,4.67,.032,amber);
    box({0,5.58,5.59},8.48,.14,.57,stone);
    box({0,5.97,5.59},8.48,.16,.57,ice);
    for(int s:{-1,1}){
      tri({0,5.76,5.94},{0,6.84,5.94},{2.16f*s,5.76,5.94},limestone);
      rod({0,6.83,5.95},{1.87f*s,6.02,5.95},.09,pale);
      for(int k=0;k<7;k++)ball({s*(.61f+k*.152f),6.19f-k*.036f,5.946f},.124,joint,.17);
    }
    rod({0,6.07,5.8},{0,6.07,6.17},.44,gold,-1,32);
    rod({0,6.07,6.17},{0,6.07,6.19},.32,bronze,-1,32);
    ball({0,6.07,6.2},.235,gold);
    if(side<0)portal.place(O,pi);
  }
  part.place({-4,.095,-15.84},.16,1,1.04);
}
void industry(){
  Placement part;
  const V trim=C(0xffe4bd);
  box(O,11.82,.19,8.7,slate);
  box({0,.18,0},11.25,1.36,8.01,C(0x192739));
  for(int s:{1,-1}){
    for(int i=-10;i<=10;i++){
      V p={i*.53f,.21f,s*4.038f};
      box(p,.425,1.29,.068,i%5==3?C(0x965d33):V{416,R(159,305),R(68,151)});
      box(p+Y*.91,.50,.07,.122,navy);
      if(i%3==1)box(p+Y*.09,.35,.46,.13,bronze);
    }
    for(int i=-7;i<=7;i++)box({5.633f*s,.25f,i*.52f},.065,1.22,.419,i%2?amber:C(0xbd823b));
    for(int i=-5;i<=5;i++)box({i*1.1f,.18f,s*4.17f},.119,1.53,.12,slate);
  }
  box({0,1.56,0},11.97,3.14,8.55,trim);
  for(int s:{-1,1}){
    box({s*6.f,2.91,0},.06,.91,8.32,navy);
    for(int i=-10;i<=10;i++)box({s*6.035f,2.89f,i*.39f},.055,1.01,.061,slate);
    box({0,1.71,4.30f*s},11.55,2.79,.10,C(0x073752));
    for(int j=0;j<2;j++)box({0,1.61f+j*2.98f,s*4.312f},11.94,.082,.11,whiteLight);
    for(int i:{-1,1})box({i*5.914f,1.65f,s*4.32f},.096,2.99,.11,amber);
    box({s*5.935f,4.72,0},.123,.2,8.52,ice);
    box({0,4.72,s*4.18f},11.86,.2,.127,ice);
  }
  box({0,4.698,0},11.83,.045,8.44,C(0x83869a));
  for(int j=-4;j<=4;j++)box({j*1.2f,4.75,0},.037,.03,8.25,slate);
  for(int i=0;i<3;i++)for(int j=0;j<3;j++){
    V p={(j-1)*3.99f+i*.21f,4.75f,(i-1)*2.64f};
    box(p,.63,.32,.49,stone);
    for(int k=-1;k<=1;k++)box(p+X*(k*.173)+Y*.319,.098,.014,.427,slate);
    box(p+Z*.253+Y*.087,.39,.16,.018,navy);
  }
  part.place({11.89,.103,-13.18},-.252,1,1.119);
}

void vostok(){
  const V p={2.5,.104,-3.5};
  cyl(p,6.55,.139,slate,-1,150);
  cyl(p+Y*.14,6.31,.001,{-2,0,1},-1,164);
  ring(p+Y*.08,6.55,.28,.19,bronze,0,tau,150);
  ring(p+Y*.25,6.53,.21,.052,pale,0,tau,150);
  ring(p+Y*.23,6.34,.046,.036,amber,0,tau,150);
  for(int i=0;i<32;i++){
    float a=tau*i/32;
    box(p+Y*.298+Z.rot(a)*6.42,.069,.012,.215,slate,a);
    if(i%2==0)ball(p+Y*.307+Z.rot(a)*6.42,.051,whiteLight);
  }
  Placement part;
  V red=C(0xd62d24),stainless=C(0xc9d9e8),alloy=C(0xf3f6ff);
  for(int j=0;j<3;j++){
    float r=1.37+j*.058;
    float y=.246f+(j==0?0:j==1?.34:.406),h=(j==0?.34:j==1?.066:.09);
    V c=j==0?stone:j==1?whiteLight:slate;
    box(Y*y,2*r,h,4.25,c);
    for(int s:{-1,1})cyl({0,y,2.125f*s},r,h,c,-1,48);
  }
  for(int s:{1,-1})for(int i=-10;i<=10;i++)
    box({1.38f*s,.25f,i*.205f},.033,.31,.086,slate);
  const V o={0,.738f,.475f};
  cyl(o,1.07,.118,slate,-1,28);
  auto band=[&](float y,float r,float h,V c,float r2=-1){cyl(o+Y*y,r,h,c,r2,28);};
  band(.12,.441,6.6,alloy,.389);band(6.72,.387,.37,navy,.349);
  for(int s=0;s<4;s++){
    V a=Z.rot(tau*s/4+.68),b=X.rot(tau*s/4+.68);
    V f=o+a*.674;
    cyl(f+Y*.12,.254,.25,navy,.17,12);
    cyl(f+Y*.39,.288,.28,stainless,.335,20);
    cyl(f+Y*.67,.337,.102,red,-1,20);
    rod(f+Y*.765,o+a*.436+Y*5.44,.342,alloy,.104,24);
    rod(o+a*.436+Y*5.44,o+a*.412+Y*5.86,.108,stainless,.016);
    rod(f+Y*.79+a*.332,o+a*.53+Y*5.44,.023,stainless);
    tri(f+a*.317+Y*.32,f+a*.533+Y*.17,f+a*.309+Y*1.11,slate);
    for(int j:{-1,1})rod(f+Y*.41+b*j*.175,f+Y*.16+b*j*.175,.064,bronze,.081);
    rod(o+Y*6.65+a*.391,o+Y*7.27+a*.479,.023,red);
  }
  for(int i=0;i<3;i++){
    float y=6.79+i*.174;
    band(y,.396,.047,red);
    for(int j=0;j<8;j++)rod(o+Y*y+Z.rot(pi*j*.25)*.36,o+Y*(y+.174)+Z.rot(pi*(j+1)*.25)*.37,.027,stainless);
  }
  band(7.29,.423,.28,stainless,.53);band(7.56,.531,1.286,alloy);
  band(7.58,.548,.074,red);band(8.34,.534,.044,slate);
  band(8.843,.526,.3,alloy,.468);band(9.138,.468,.89,alloy,.043);
  for(int i=0;i<4;i++){
    V u=Z.rot(i*pi/2);
    ball(o+u*.519+Y*8.59,.065,navy);
    box(o+u*.547+Y*7.59,.124,.135,.113,red,i*pi/2);
  }
  // Tapered launch trestles, diagonals and the service mast.
  for(int s:{1,-1}){
    V a={s*1.12f,.77f,-2.2f},b=o+V{.382f*s,4.15f,-.38f};
    rod(a,b,.119,slate,.044,9);
    V c={s*1.13f,.75f,-.52f};
    rod(c,b,.081,bronze,.045);
    for(int i=0;i<8;i++){
      V l=a+(b-a)*(i*.125f),r=c+(b-c)*((i+.5f)*.125f),n=a+(b-a)*((i+1)*.125f);
      rod(l,r,.037,stainless);rod(r,n,.036,slate);
    }
    rod({-.02f+s*.141f,.75,-2.35},{s*.091f,8.4,-.39},.073,red,.042);
  }
  for(int j=0;j<14;j++)box({0,.82f+j*.569f,-2.32f+j*.144f},.41,.044,.31,red);
  part.place({2.33,0,-3.75},.49);
}

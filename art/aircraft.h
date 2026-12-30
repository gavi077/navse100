#pragma once
// Static aviation exhibits. In each aircraft's local space +Z points to the
// nose, +Y is vertical, and stations are elliptical fuselage cross sections.
namespace exhibition {
const V white=C(0xf9fbff), china=C(0xdae6f4), blue=C(0x1e65c0), sky=C(0x99d2ff);
const V navy=C(0x0d3166), rubber=C(0x171d28), alloy=C(0xa8b6c8), red=C(0xe0443a);
const V window=C(0x152d4f), glint=V{447,330,227};

struct Station {
  float z, y, w, h;
  V point(float a) const {return {w*sinf(a),y+h*cosf(a),z};}
};
struct Model {
  V center;
  float yaw;
  V at(V p)const{return center+p.rot(yaw);}
  V p(float x,float y,float z)const{return at({x,y,z});}
  void tube(V a,V b,float r,V c,float r2=-1,int n=6)const{
    rod(at(a),at(b),r,c,r2,n);
  }
  void panel(V a,V b,V c,V d,V col)const{quad(at(a),at(b),at(c),at(d),col);}
  void skin(initializer_list<Station> profile,V paint,int sides=16,bool livery=false)const{
    for(auto it=profile.begin()+1;it!=profile.end();++it){
      const Station &a=it[-1],&b=*it;
      for(int i=0;i<sides;i++){
        float u=tau*i/sides,v=tau*(i+1)/sides,h=cosf((u+v)*.5f);
        // Skylight on the upper shell, darker paint on the belly and a narrow
        // blue cheatline wrapping around the radome beneath the windows.
        V col=h<-.38f?paint*V{.72,.79,.91}:paint;
        if(livery && h<.01f && h>-.31f)col=h>-.17f?blue:navy;
        panel(a.point(u),a.point(v),b.point(v),b.point(u),col);
      }
    }
  }
  // Tapered wing with a separate underside, a leading edge and a tip cap.
  void wing(V a,V b,V c,V d,V top,V lower,float thickness)const{
    V u=Y*thickness,v=u*.18;
    panel(a,b,c,d,top);panel(a-u,b-v,c-v,d-u,lower);
    panel(a,b,b-v,a-u,china);panel(b,c,c-v,b-v,alloy);panel(d,c,c-v,d-u,lower);
  }
  void gear(float x,float z,float radius,float y,float spread=0)const{
    float dx=x<0?-1.f:1.f;
    tube({x-spread*dx,y,z-.09f},{x,radius,z},.23f*radius,alloy);
    if(spread>0)tube({x*.86f,y-.06f,z+.22f},{x,radius+.05f,z},.14f*radius,china);
    V axle=p(x,radius,z),u=X.rot(yaw);
    rod(axle-u*radius*.4,axle+u*radius*.4,radius,rubber,-1,10);
    for(float s:{-1.f,1.f})ball(axle+u*radius*s*.4,radius*.44,alloy);
  }
  void deck(float r,bool grassPad)const{
    V ground=center-Y*.155;
    cyl(ground,r,.136,C(0x786e62),r-.009,48);
    cyl(ground+Y*.136,r,.019,grassPad?C(0x678e42):C(0xadaaa4),-1,48);
    ring(ground+Y*.113,r+.014,.086,.049,V{447,232,92},0,tau,48);
    if(grassPad)cyl(center,1.91,.007,C(0x8a8e85),-1,44);
    for(int j=0;j<14;j++)ball(center+Z.rot(tau*j/14)*(r-.075),.037,glint);
  }
};

void airliner(){
  const Model m{{7.25,.11,17.4},-.066};
  auto pt=[&](float x,float y,float z){return m.p(x,y,z);};
  m.skin({{-6.5,2.08,.012,.022},{-6.12,2,.123,.166},{-5.2,1.83,.26,.312},
          {-3.9,1.57,.483,.535},{-2.65,1.414,.65,.668},{-1.92,1.4,.69,.704},
          {4.62,1.4,.69,.704},{5.14,1.37,.654,.646},{5.57,1.28,.571,.55},
          {5.98,1.19,.474,.424},{6.29,1.155,.30,.29},{6.43,1.15,.18,.185},
          {6.5,1.15,.026,.027}},white,36,true);
  m.gear(0,5,.159,.85);
  for(float s:{-1.f,1.f}){
    m.gear(s*1.03,-.41,.2,.95,.32);
    // Swept wing. A polished strip catches light on the leading edge.
    V a={s*.46f,1.076,1.59}, b={s*5.98f,1.47,-1.045}, c={s*5.96f,1.49,-1.83},d={s*.42f,.99,-1.32};
    m.wing(a,b,c,d,white,C(0x4e8ccc),.205);
    m.panel(a,b,b-Z*.129,a-Z*.274,sky);
    m.panel(a-Y*.095,b-Y*.018,b-Y*.034,a-Y*.18,blue);
    m.panel(c+Z*.09,c+Z*.17,d+Z*.52,d+Z*.29,C(0xb3c5d8));
    m.panel(b+Y*.022,c+Y*.023,c-X*s*.27+Y*.004,b-X*s*.27+Z*.13,blue);
    ball(m.at(b),.07,s>0?C(0x32efb1):red);
    for(int j=1;j<=3;j++){
      V u=d+(c-d)*(.23f*j);
      m.tube(u-Y*.05+Z*.4,u-Z*.18,.056,alloy,.012);
    }
    // Pressurised cabin, emergency exits and dark panoramic windshield.
    for(int j=0;j<19;j++){
      float z=-1.97f+.32f*j;
      if(j!=8)ball(pt(s*.68,1.59,z),.064,window,.084);
    }
    for(float z:{-2.34f,.59f,4.20f}){
      box(pt(s*.681,1.18,z),.032,.616,.317,alloy,m.yaw);
      box(pt(s*.696,1.218,z),.034,.545,.257,white,m.yaw);
      ball(pt(s*.719,1.61,z),.063,window,.085);
    }
    V f0={s*.021f,1.911,5.56},f1={s*.423f,1.808,5.538};
    V f2={s*.536f,1.505,5.704},f3={s*.021f,1.524,6.21};
    m.panel(f0,f1,f2,f3,window);
    m.panel(f3,f2,f2-Y*.116+Z*.018,f3-Y*.095+Z*.083,blue);
    m.tube(f0,f3,.017,white);
    m.panel(f1,{s*.624f,1.656,5.05},{s*.653f,1.526,5.12},f2,navy);
    m.tube(f1,f2,.018,china);
    m.tube(f0,f1,.024,white);
    // The pylons carry a pair of turbofans, with dark recessed intakes.
    float x=s*1.10f;
    box(pt(s*.72,1.68,-3.72),.68,.17,.99,china,m.yaw);
    m.tube({x,1.82,-4.94},{x,1.82,-4.41},.199,alloy,.323,16);
    m.tube({x,1.82,-4.43},{x,1.82,-3.01},.319,white,.37,18);
    m.tube({x,1.82,-3.21},{x,1.82,-3.09},.37,blue,.377,18);
    m.tube({x,1.82,-3.02},{x,1.82,-2.95},.371,alloy,.368,18);
    m.tube({x,1.82,-2.953},{x,1.82,-2.933},.308,rubber,-1,18);
    ball(pt(x,1.82,-2.95),.079,alloy);
    m.tube({x,1.82,-4.87},{x,1.82,-4.98},.19,rubber,.15,12);
    // T-tail and stylised diagonal colour bands.
    float u=s*.056f;
    m.panel({u,1.96,-3.80},{u,4.47,-5.67},{u,4.47,-6.34},{u,1.96,-6.07},white);
    m.panel({u*1.12f,2.29,-4.12},{u*1.12f,4.23,-5.60},{u*1.12f,4.40,-6.25},{u*1.12f,3.88,-6.19},blue);
    m.panel({u*1.15f,2.26,-4.22},{u*1.15f,3.70,-6.19},{u*1.15f,3.38,-6.19},{u*1.15f,2.26,-4.61},red);
    m.wing({0,4.47,-5.55},{s*2.08f,4.53,-6.24},{s*2.08f,4.53,-6.57},{0,4.47,-6.42},china,alloy,.1);
  }
  m.tube({0,2.04,-3.82},{0,4.47,-5.67},.067,white);
  m.tube({0,4.43,-5.27},{0,4.43,-6.6},.12,white,.052);
  ball(pt(0,4.49,-6.52),.047,red);
  // Boarding stair, forward service door, platform, handrails and casters.
  box(pt(1.00,1.11,4.19),.65,.11,.686,china,m.yaw);
  for(int j=0;j<10;j++){
    float x=1.40f+.175f*j,y=1.077f-.103f*j;
    box(pt(x,y,4.19),.18,.079,.64,j%2?white:china,m.yaw);
  }
  for(float s:{-1.f,1.f}){
    float z=4.19f+s*.33f;
    m.tube({1.29,1.104,z},{3.06,.059,z},.073,alloy);
    m.tube({1.29,1.62,z},{3.06,.574,z},.022,white);
    m.tube({1.29,1.62,z},{.734,1.62,z},.022,white);
    m.tube({.77,1.12,z},{.77,1.63,z},.022,china);
    for(int k=0;k<4;k++){
      float x=1.29f+k*.59f, y=1.104f-.348f*k;
      m.tube({x,y,z},{x,y+.52f,z},.021,white);
    }
    m.tube({1.21,1.125,z},{1.21,.116,z},.048,alloy);
    ball(pt(1.21,.094,z),.101,rubber);
  }
}

// Civil museum display. Paired vertical fins and two engine fairings.
void delta(V center,float angle,V paint){
  const Model m{center,angle};
  m.deck(2.82,false);
  m.skin({{-2.06,.68,.245,.165},{-1.53,.686,.456,.205},{-.25,.63,.407,.256},
          {.59,.689,.304,.272},{1.47,.71,.22,.21},{2.20,.65,.113,.115},
          {2.84,.578,.009,.012}},paint,12);
  m.skin({{.14,.759,.112,.025},{.627,.867,.225,.17},{.96,.905,.193,.174},
          {1.398,.86,.121,.063},{1.585,.799,.023,.016}},C(0x254771),10);
  m.tube({0,1.067,.922},{0,.93,1.36},.024,sky,.009);
  m.gear(0,1.33,.102,.56);
  for(float s:{-1.f,1.f}){
    m.gear(s*.49,-.69,.124,.536,.16);
    float x=s*.31f;
    m.tube({x,.597,-1.806},{x,.56,.287},.21,alloy,.15,10);
    m.tube({x,.597,-1.785},{x,.597,-2.208},.224,C(0x66738a),.173,10);
    m.tube({x,.597,-2.18},{x,.597,-2.225},.151,rubber,-1,10);
    m.wing({s*.14f,.752,.946},{s*1.86f,.71,-.931},{s*1.856f,.719,-1.44},{s*.21f,.704,-1.19},paint,alloy,.107);
    m.panel({s*.21f,.777,.884},{s*1.85f,.74,-.944},{s*1.82f,.74,-1.08},{s*.25f,.774,.5},sky);
    m.wing({x,.716,-1.239},{s*1.007f,.739,-1.974},{s*.926f,.712,-2.311},{x,.716,-2.03},china,alloy,.062);
    float y=s*.438f;
    m.panel({x,.715,-.691},{y,1.721,-1.628},{y,1.695,-2.011},{x,.725,-1.978},paint);
    m.panel({x*1.087f,.75,-.962},{y*1.043f,1.673,-1.701},{y*1.043f,1.613,-1.927},{x*1.071f,.741,-1.513},blue);
    ball(m.p(y,1.452,-1.737),.113,red);
    m.tube({y,1.724,-1.642},{y,1.696,-2.009},.03,red);
    ball(m.p(s*1.86f,.736,-1.28),.039,red);
  }
}

void helicopter(){
  const Model m{{-20.35,.255,5.3},.356};
  m.deck(2.42,true);
  const V lacquer=C(0x344556),trim=C(0x92a4ad), frame=C(0x202f3f);
  m.skin({{-1.839,1.148,.14,.175},{-1.225,1.158,.511,.541},{-.612,1.091,.634,.665},
          {.61,1.079,.646,.675},{1.02,1.021,.593,.603},{1.38,.939,.48,.445},
          {1.595,.865,.314,.273},{1.738,.834,.052,.082}},lacquer,18);
  m.tube({0,1.15,-1.3},{0,1.675,-4.19},.30,lacquer,.093,12);
  m.panel({0,1.624,-3.46},{0,2.45,-4.14},{0,2.421,-4.398},{0,1.043,-4.26},lacquer);
  m.tube({0,2.446,-4.15},{0,2.44,-4.401},.044,red);
  for(float s:{-1.f,1.f}){
    // Faceted wrap-around cockpit with a gold reflected horizon.
    V o{.021f*s,1.73,.886},a{.421f*s,1.60,.842},b{.558f*s,1.212,1.346};
    V c{.452f*s,1.007,1.571},d{.021f*s,1.026,1.73},e{.021f*s,1.392,1.425};
    m.panel(o,a,b,e,C(0x4e7584));
    m.panel(e,b,c,d,C(0x1c394b));
    m.tube(o,e,.031,frame);m.tube(e,d,.031,frame);
    m.tube(o,a,.03,trim);m.tube(a,b,.024,frame);m.tube(b,c,.024,frame);
    m.tube(c,d,.025,trim);
    m.panel(a,{.529f*s,1.582,.303},{.655f*s,1.048,.314},b,window);
    for(int j=0;j<2;j++){
      float z=.158f-.556f*j;
      m.panel({.539f*s,1.551,z},{.536f*s,1.551,z-.427f},
              {.655f*s,1.097,z-.427f},{.665f*s,1.097,z},window);
      m.tube({.531f*s,1.556,z},{.531f*s,1.556,z-.427f},.017,trim);
    }
    m.tube({s*.662f,.937,.68},{s*.662f,.937,-.641},.026,gold);
    m.tube({s*.38f,1.725,.38},{s*.38f,1.734,-.963},.191,trim,.181,10);
    m.tube({s*.38f,1.739,-.926},{s*.38f,1.775,-1.211},.143,frame,.139,8);
    m.tube({s*.38f,1.731,.32},{s*.38f,1.731,.409},.137,rubber,-1,8);
    m.gear(s*.692,-.55,.134,.719,.231);
    m.tube({s*.35f,.589,-.052},{s*.687f,.163,-.562},.036,alloy);
    m.wing({0,1.631,-3.329},{s*.848f,1.648,-3.535},{s*.82f,1.648,-3.77},{0,1.606,-3.571},trim,lacquer,.083);
    ball(m.p(s*.164,.826,1.722),.078,glint);
  }
  m.gear(0,1.05,.114,.543);
  m.tube({0,1.681,-.13},{0,2.447,-.13},.059,alloy);
  m.tube({0,1.686,-.13},{0,2.104,-.13},.324,frame,.129,10);
  for(int j=0;j<5;j++){
    float a=tau*j/5+.294f;
    V axis=Z.rot(a),across=X.rot(a),hub{0,2.441,-.13};
    m.tube(hub,hub+axis*.44,.069,trim,.037);
    V edge=hub+axis*.372,tip=hub+axis*3.055-Y*.051;
    m.panel(edge-across*.075,tip-across*.105,tip+across*.076,edge+across*.066,alloy);
    m.panel(tip-across*.105,tip+axis*.17-across*.095,tip+axis*.173+across*.068,tip+across*.076,white);
  }
  ball(m.p(0,2.488,-.13),.113,china,.071);
  for(int j=0;j<4;j++){
    V hub{.135,1.832,-4.105},v{0,sinf(j*pi/2+.28f),cosf(j*pi/2+.28f)};
    m.tube(hub,hub+v*.426,.044,trim,.031,4);
    m.tube(hub+v*.422,hub+v*.525,.029,red,-1,4);
  }
  ball(m.p(.135,1.832,-4.105),.061,china);
}
} // namespace exhibition

void aviation(){
  exhibition::airliner();
  exhibition::delta({11.9,.255,-6.2},-1.17,C(0xc3dbf0));
  exhibition::helicopter();
}

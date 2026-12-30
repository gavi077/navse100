// Low formal planting on the near edge keeps the exhibits visible. Taller
// trees take over behind the wheel, the dome and the exhibition square.
void parterre(V c,float width,float depth,float yaw=0,int flowers=0){
  auto rim=[&](float a,float inset,float y){
    return c+V{(width-inset)*sinf(a),y,(depth-inset)*cosf(a)}.rot(yaw);
  };
  for(int j=0;j<40;j++){
    float a=tau*j/40,b=tau*(j+1)/40;
    V v=rim(a,0,.21),w=rim(b,0,.21);
    quad(v,w,w-Y*.11,v-Y*.11,stone);
    quad(v,w,rim(b,.078,.21),rim(a,.078,.21),amber);
    tri(c+Y*.205,rim(a,.078,.21),rim(b,.078,.21),grass);
    if(j%2==0)bush(rim(a,.23,.26),R(.13,.27),C(0x4f7b1a));
  }
  for(int i=0;i<flowers;i++){
    V p=rim(i*2.4f,.39,.33);
    V col=C((int[]){0xe47bd6,0xffefaa,0xbe3595,0xf8779d}[i%4]);
    for(int j=0;j<18;j++)ball(p+V{R(-.23,.23),R(.01,.22),R(-.23,.23)},R(.025,.084),col*R(.83,1.26));
  }
}
void bench(V p,float a){
  for(int s:{1,-1}){
    V v=p+X.rot(a)*s*.741;
    for(int i:{1,-1})box(v+Z.rot(a)*.144*i,.059,.259,.049,navy,a);
    box(v-Z.rot(a)*.164,.066,.613,.064,slate,a);
  }
  for(int i=0;i<3;i++){
    box(p+Y*.26+Z.rot(a)*((i-1)*.104),1.94,.041,.094,stone,a);
    box(p+Y*(.371+i*.106)-Z.rot(a)*.16,1.94,.08,.064,ice,a);
  }
}
void screenStand(V p,float width,float a){
  for(float direction:{-1.f,1.f}){
    V u=p+X.rot(a)*(width*.401*direction);
    box(u,.097,.69,.09,metal,a);
    box(u,.32,.09,.75,slate,a);
  }
  box(p+Y*.59,width+.16,2.16,.21,navy,a);
  box(p+Y*.64+Z.rot(a)*.11,width,2.05,.02,glass,a);
  box(p+Y*2.74,width+.19,.064,.25,ice,a);
  box(p+Y*.578,width+.13,.041,.20,blueLight,a);
}
void activities(){
  screenStand({-10.7,.097,-6.1},3.7,.31);
  {
    Placement small;
    screenStand(O,4.1,0);
    small.place({14.17,.097,1.33},-.28,.8,.89);
  }
  // Sports court, two rows of mats and trestle stalls
  V ballCourt{10.8,.098,5.7};
  cyl(ballCourt,3.12,.052,C(0x8eac68),-1,64);
  ring(ballCourt,3.08,.044,.058,ice,0,tau,64);
  ring(ballCourt,.69,.03,.06,pale,0,tau,30);
  box(ballCourt+Y*.052,.035,.014,6.12,ice);
  for(int j:{-1,1})for(int i=-1;i<=1;i++){
    V p=V{15.7,.104,8.6}+V{1.26f*i,0,.68f*j}.rot(-.38);
    box(p,.862,.045,1.18,i%2?C(0x22b6aa):C(0xfbaa46),-.38);
  }
  for(int i=-1;i<=1;i++){
    V p={-14.7f+i*1.73f,.104,11.8};
    box(p,1.49,.64,.99,wood);
    box(p+Y*.637,1.58,.087,1.23,ice);
    box(p+Y*.17+Z*.501,1.42,.34,.02,pine);
    for(int j=0;j<11;j++)ball(p+Y*.762+X*R(-.67,.67)+Z*R(-.39,.39),R(.05,.135),j%2?gold:C(0xcf4219));
    cyl(p,.044,1.74,wood);
    cyl(p+Y*1.721,1.079,.53,i?ice:C(0x84b472),.043,8);
    ball(p+Y*2.25,.054,gold);
  }
}
// Festival stand beside the lawn on the east side of Industry Square.
// The white canopy pulls in between its four stays, like a tensioned sail.
void festivalTent(){
  parterre({15.31,0,-2.03},.97,2.06,-.25,10);
  pineTree({15.47,.188,-3.19},1.85);
  pineTree({15.15,.188,-1.58},1.29);
  bench({16.42,.105,-1.46},1.31);
  Placement tent;
  V cloth=C(0xfffcf9), edge=C(0xc6d4e2), fir=C(0x0e836b);
  box(O,2.97,.081,2.97,stone);
  for(int side=0;side<4;side++){
    float a=side*pi*.5;
    auto sail=[&](float x,float v){
      float h=1.61+v*(.29+.75*v)+.101f*(1-x*x)*(1-v);
      return V{x*(1-v)*1.58f,h,1.58f*(1-v)}.rot(a);
    };
    for(int i=0;i<12;i++)for(int j=0;j<10;j++){
      float x=i/6.f-1, v=j*.1f;
      quad(sail(x,v),sail(x+1.f/6,v),sail(x+1.f/6,v+.1),sail(x,v+.1),cloth);
      if(i==0)rod(sail(x,v),sail(x,v+.1),.023,edge,-1,4);
    }
    V foot=V{1.387,.078,1.387}.rot(a);
    cyl(foot,.052,1.62,cloth,-1,8);
    cyl(foot,.083,.063,slate,-1,8);
    box(Z.rot(a)*1.508+Y*1.52,3.11,.19,.067,cloth,a);
    box(Z.rot(a)*1.507+Y*1.508,3.11,.025,.073,edge,a);
    box(Z.rot(a)*1.375+Y*1.483,2.72,.032,.06,whiteLight,a);
  }
  cyl(Y*2.65,.03,.12,stone);ball(Y*2.79,.05,gold);
  // Backdrop, illuminated fascia, reception counter, leaf emblem and flyers.
  box({0,.078,-1.33},2.76,1.5,.066,fir);
  box({0,.093,.864},2.02,.475,.529,fir);
  box({0,.556,.864},2.1,.052,.568,cloth);
  box({.68,.61,.889},.37,.062,.271,C(0xcdff84),-.19);
  for(int sign:{-1,1}){
    V a={0,.246,1.133}, b={sign*.17f,.443f,1.133f};
    rod(a+(b-a)*.13,b,.043,mint,.071);
    rod(b,b+(b-a)*.38,.065,mint,.005);
  }
  tent.place({18.56,.105,-2.37},-.446);
}
void scenery(){
  // Cut and polished emerald plinth with two concentric luminous bevels.
  cyl({0,-2.98,0},24.58,3.069,{0,0,-1},25,280);
  cyl({0,-2.994,0},24.57,.079,{140,236,155},24.603,280);
  cyl(O,24.998,.098,{-1,0,1},-1,280);
  ring(O,25.013,.144,.12,{444,495,149},0,tau,280);
  // The front lawn has a paved, recessed apron for the passenger aircraft.
  Placement lawn;
  parterre({7.38,0,16.65},5.91,6.36,.05,14);
  cyl({7.29,.19,17.13},3.71,.016,C(0xc7b8a1),-1,64);
  // Lower the lawn and its walk to keep the landing gear on the ground.
  lawn.place({0,-.098,0});
  {
    Placement part; pavilion();
    part.place({-13.12,.088,2.03},.193,.619,.815);
  }
  smallHall({-20.4,.097,-4.3},4.31,3.17,.47,false);
  tree({-12.4,.097,-12.4},4.38);tree({-11.4,.1,-10.5},4.91);
  cosmos(); industry(); vostok(); fountain(); aviation(); activities();
  for(int i=0;i<103;i++){
    float a=i*tau/103;
    V pos=Z.rot(a)*R(22.63,23.87);
    if((pos.x>-.15&&pos.x<10.81&&pos.z>0)|| (pos.x>4&&pos.z<-8&&pos.x<19.1&&pos.z>-19.5))continue;
    bush(pos+Y*.26,R(.37,.73),C(0x659324)*R(.59,1));
    if(i%2)flowers(pos,.54,.52);
    if(pos.z<-.25 || (pos.x>20.1&&pos.z<10)){
      float h=R(3.83,6.63);
      if(pos.x<-12&&pos.z>-10)h*=.6;
      if(i%4==0)pineTree(pos,h);else tree(pos,h);
    }else if(pos.z<17.42&&i%2)tree(pos,R(1.56,2.86),i%3==0?0xc452a9:0);
  }
  for(int i=0;i<24;i++){
    float a=1.25f+i*.153f;
    V p=Z.rot(a)*22.88;
    if(p.x>4&&p.x<19&&p.z<-9&&p.z>-18.5)continue;
    if(i%3)tree(p,R(3.73,6.05));else pineTree(p,R(3.12,5.34));
  }
  for(V p:vector<V>{{-20,0,-10.3},{-14.9,0,-9.2},{-16.8,0,-6.92},{-14.6,0,-17.71},{-11.1,0,-18.32},{-9.96,0,-14.6},{-8.3,0,-17.94},{2.43,0,-16.43},{3.91,0,-13.74},{3.3,0,-18.22},{-18.2,0,.6},{-16.63,0,9.68},{19.97,0,-7.85},{18.58,0,-9.42}}){
    tree(p,R(3.63,5.36));flowers(p,.66,.49);
  }
  parterre({-15.89,0,17.21},3.02,1.04,.71,13);
  parterre({-9.81,0,19.35},3.42,1.23,.43,18);
  parterre({-5.49,0,22.49},3.76,1.22,.17,19);
  parterre({-12.71,0,-1.67},3.45,.74,.21,7);
  parterre({-4.76,0,-2},1.02,2.6,.16,6);
  parterre({-6.12,0,1.94},2.35,.91,-.21,9);
  parterre({2.68,0,8.32},.74,2.23,.21,4);
  parterre({12.81,0,14.98},.92,3.61,.31,11);
  parterre({16.53,0,13.04},1.16,4.18,.68,15);
  parterre({21.95,0,3.41},1.19,3.46,-.13,13);
  parterre({18.36,0,9.87},.81,2.81,.3,12);
  for(V p:vector<V>{{-15.6,0,17.2},{-7.89,0,19.83},{-17.8,0,12.6},{-21.2,0,10.94},{-5,0,2.11},{-6.2,0,22.69},{-3.3,0,22.21},{3.84,0,-15.36},{13.5,0,16.89},{16.09,0,12.51},{18.7,0,10.67},{22.23,0,5.03},{21.63,0,1.2},{19,0,-6.68}})pineTree(p,R(2.04,3.91));
  for(V p:vector<V>{{-14.41,0,16.91},{-10.37,0,19.03},{-21,0,1.03},{-15.44,0,-6.23},{-8.2,0,1.61},{-7.5,0,22.14},{-11,0,-16.15},{13.69,0,15.27},{15.64,0,14.41},{17.26,0,12.73},{20.91,0,7.34},{20,0,-5.57}}){
    tree(p,R(1.66,2.74),0xcb52b8);flowers(p,.52,.45);
  }
  for(V p:vector<V>{{-1.85,0,23.13},{-10.4,0,21.24},{3.45,0,11.1},{-18.25,0,13.32},{12.21,0,19.7},{15.26,0,15.41},{-20.53,0,-7.92},{-13.1,0,-7.21},{-7.53,0,1.8}}){
    bush(p+Y*.43,.6,grass*.64); flowers(p,.76,.56);
  }
  for(int i=0;i<21;i++){
    V p=Z.rot(1.26+i*.176)*23.7;
    if(p.x>5&&p.x<19.3&&p.z>-19)continue;
    pineTree(p,R(3.13,5.7));
  }
  bench({-6.37,.118,21},.28);bench({-3.27,.118,21.22},.16);
  bench({-13.74,.118,18.18},.45);bench({-18.2,.118,6.11},.91);
  bench({14.32,.118,12.57},2.02);bench({11.26,.118,12.47},-1);
  bench({-6.69,.118,.23},-.21);bench({-7.36,.118,-3.24},1.57);
  for(V p:vector<V>{{-18.41,.1,11.9},{-16.82,.1,6.62},{-13.93,.1,16.62},{-4.67,.1,21.43},{1.25,.1,13.94},{-9.6,.1,-3.02},{-7.48,.1,-8.61},{1.82,.1,-11.04},{5.42,.1,-10.12},{21.37,.1,4.07},{16.12,.1,13.28},{12.97,.1,17.78},{4.11,.1,5.69},{-1.62,.1,22.63}})lamp(p,p.x<-8||p.x>15||p.z<0);
  festivalTent();
}

#include <bits/stdc++.h>
using namespace std;
extern "C" size_t WebPEncodeRGBA(const uint8_t*,int,int,int,float,uint8_t**);
const float pi=M_PI, tau=2*pi;
mt19937 rng(741);
float R(float x=0,float y=1){return x+(y-x)*(rng()/4294967296.);}
float sat(float a){return min(max(a,0.f),1.f);}
struct V{
 float x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(float b)const{return {x*b,y*b,z*b};}
 V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 float len()const{return sqrt(dot(*this));}
 V norm()const{return *this*(1/max(len(),.0001f));}
 V rot(float a)const{return {cosf(a)*x+sinf(a)*z,y,cosf(a)*z-sinf(a)*x};}
};
V C(int hex){return {float(hex>>16),float(hex>>8&255),float(hex&255)};}
const V O{},Y{0,1,0},X{1,0,0},Z{0,0,1};
const V ice=C(0xfffcf0),stone=C(0xe7e1cc),pale=C(0xf9edda),gold=C(0xffbe48),dark=C(0x28403a),metal=C(0x617a6c),mint=C(0x96f655),pine=C(0x02644b),wood=C(0xcd8851),glass=C(0x447a74);
struct Tri{V p,q,r,c,n;};
struct Ball{V p,c;float r,h;};
vector<Tri>T;
vector<Ball>B;
void tri(V a,V b,V c,V col){T.push_back({a,b,c,col,(b-a).cross(c-a).norm()});}
void quad(V a,V b,V c,V d,V col){tri(a,b,c,col);tri(a,c,d,col);}
void box(V p,float w,float h,float d,V c,float ang=0){
 V a=X.rot(ang)*(w/2),b=Z.rot(ang)*(d/2),e=Y*h;
 V t[]={p-a-b,p-a+b,p+a+b,p+a-b};for(int i=0;i<4;i++)quad(t[i],t[i]+e,t[(i+1)%4]+e,t[(i+1)%4],c);
 quad(t[0]+e,t[1]+e,t[2]+e,t[3]+e,c);quad(t[0],t[1],t[2],t[3],c);
}
void ball(V p,float r,V c,float h=0){B.push_back({p,c,r,h?h:r});}
void rod(V p,V q,float r,V c,float r2=-1,int n=7){
 if(r2<0)r2=r;V y=(q-p).norm(), x=y.cross(fabs(y.z)<.93?Z:X).norm(),z=x.cross(y);
 V a=x;for(int i=1;i<=n;i++){float t=i*tau/n;V b=x*cosf(t)+z*sinf(t);
 quad(p+a*r,p+b*r,q+b*r2,q+a*r2,c);tri(q+a*r2,q+b*r2,q,c);a=b;}}
void cyl(V p,float r,float h,V c,float r2=-1,int n=32){rod(p,p+Y*h,r,c,r2,n);}
void ring(V p,float radius,float w,float h,V c,float start=0,float end=tau,int n=100){
 for(int i=0;i<n;i++){V a=Z.rot(start+(end-start)*i/n),b=Z.rot(start+(end-start)*(i+1)/n),u=p+Y*h;
 quad(u+a*(radius-w),u+b*(radius-w),u+b*radius,u+a*radius,c);quad(u+a*radius,u+b*radius,p+b*radius,p+a*radius,c);quad(u+a*(radius-w),u+b*(radius-w),p+b*(radius-w),p+a*(radius-w),c);}
}
struct Camera{
 V d,x,y; float size,xc,yc;int w,h;
 V project(V p){return {xc+size*x.dot(p),yc-size*y.dot(p),d.dot(p)};}
 V world(float a,float b,float z){return x*((a-xc)/size)+y*((yc-b)/size)+d*z;}
 Camera(V v,int width,int height,float span,float center):d(v.norm()),w(width),h(height),size(width/span),xc(width*.5),yc(height*center){
 x=Y.cross(d).norm();y=d.cross(x).norm();
 }
};
struct Img{
 Camera m;int w,h;vector<float>D;vector<V>N,K;
 bool depth;
 Img(Camera cam,bool dep):m(cam),w(cam.w),h(cam.h),depth(dep),D(w*h,-1000.f){if(!dep)N.resize(w*h),K.resize(w*h);}
 void plot(int k,float z,V c,V n){
 if(z<=D[k])return; D[k]=z;if(!depth)N[k]=n,K[k]=c;}
 void draw(){
 for(auto &f:T){
  V a=m.project(f.p),b=m.project(f.q),c=m.project(f.r),p=b-a,q=c-a;
  float det=p.x*q.y-q.x*p.y;if(fabs(det)<.00001)continue;
  V n=f.n;if(n.dot(m.d)<0)n=n*(-1);
  int x1=max(0,(int)min({a.x,b.x,c.x})),x2=min(w-1,(int)max({a.x,b.x,c.x})),y1=max(0,(int)min({a.y,b.y,c.y})),y2=min(h-1,(int)max({a.y,b.y,c.y}));
  for(int y=y1;y<=y2;y++)for(int x=x1;x<=x2;x++){
    float s=((x-a.x)*q.y-(y-a.y)*q.x)/det,t=((y-a.y)*p.x-(x-a.x)*p.y)/det;
    if(s>=-.00001 && t>=-.00001 && s+t<=1.00001)plot(x+y*w,a.z+p.z*s+q.z*t,f.c,n);
  }
 }
 for(auto &b:B){
  V p=m.project(b.p);
  float r=max(.6f,b.r*m.size),h1=r*sqrtf(1+(b.h*b.h/b.r/b.r-1)*m.y.y*m.y.y),sy=1/h1,sx=1/r;
  int x1=max(0,int(p.x-r)),x2=min(w-1,int(p.x+r)),y1=max(0,int(p.y-h1)),y2=min(h-1,int(p.y+h1));
  for(int y=y1;y<=y2;y++)for(int x=x1;x<=x2;x++){
    float u=(x-p.x)*sx,v=(p.y-y)*sy,k=1-u*u-v*v;if(k<=0)continue;float j=sqrtf(k);
    V n=m.x*u+m.y*v+m.d*j;
    plot(x+y*w,p.z+j*b.r+v*m.d.y*m.y.y*(b.h*b.h-b.r*b.r)*m.size/h1,b.c,n);
  }
 }
 }
};
V light=V{-.61,.96,.87}.norm();
Img sun(Camera(light,3020,3020,66,.59),true);
const int S=10;
void frame(int frame,int W,int SS,float quality,bool between){
 float a=-.30+(frame+(between?.5:0))*tau/720.,b=.317f;
 bool detail=frame>=720;
 int H=detail?W*9/20:W*3/4,w=W*SS,h=H*SS;
 int zone=max(0,frame-720);
 V centers[]={ {-16,1.53,4.5}, {-13,1.91,-4}, {-11.25,1.7,12},{12.4,1.44,15.2},{16,1.9,7.3} };
 float views[]={-.52,-.28,.21,-.21,.18};
 if(detail){a=views[zone];b=.54f;}
 Camera cam(V{0,sinf(b),cosf(b)}.rot(-a),w,h,detail?(zone==3?13.9:17):51.6,.627);
 if(detail){ V center=cam.project(centers[zone]);cam.xc+=w*.5-center.x;cam.yc+=h*.5-center.y;}
 Img pic(cam,false);pic.draw();
 auto &D=pic.D;
 vector<uint8_t> rgba(W*H*4),depth(W*H);
 V dirs[S];for(int i=0;i<S;i++){float a=i*2.399964,r=(.1+1.5*pow((i+.1)/S,2)); dirs[i]=V{cosf(a),sinf(a),0}*r;}
 unsigned rs=8746;auto rnd=[&](){rs=rs*1664525+1013904223;return (rs>>12)/1048576.f;};
 V halfV=(light+cam.d).norm();
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
 V col{};int n=0;float nearZ=-1000;
 for(int l=0;l<SS;l++)for(int i=0;i<SS;i++){
 int u=x*SS+i,v=y*SS+l,k=u+v*w;if(D[k]<-500)continue;
 nearZ=max(nearZ,D[k]);V p=cam.world(u,v,D[k]),s=sun.m.project(p),N=pic.N[k],c=pic.K[k];n++;
 float ao=0,oc=0,nl=N.dot(light),f=rnd()*6.28f,cs=cosf(f),sn=sinf(f);
 for(int j=0;j<S;j++){
   float dx=cs*dirs[j].x+sn*dirs[j].y,dy=cs*dirs[j].y-sn*dirs[j].x;
   int uu=u+int(dx*cam.size),vv=v+int(dy*cam.size);
   if(uu>=0&&uu<w&&vv>=0&&vv<h){float z=D[uu+vv*w]-D[k];if(fabs(z)<3){
    V diff=cam.x*dx-cam.y*dy+cam.d*z;
    ao+=sat(diff.dot(N)/max(.01f,diff.len())-.12f)*sat(1-diff.len()*.35f);
   }}
   int si=(int)(s.x+dx*3+.5f)+(int)(s.y+dy*3+.5f)*sun.w;
   if(sun.D[si]>s.z+.035f+(fabs(dx)+fabs(dy))*.045f)oc++;
 }
 float A=expf(-ao*2.45f/S),sh=1-oc/S;
 float sky=.53f+.12f*N.y;
 float lit=sh*sat(nl)*.61f,gloss=powf(sat(halfV.dot(N)),30)*sh;
 V tint=V{.94,.926,1.048}*sky+V{1.17f,1.042f,.897f}*lit+V{.16,.12,.053}*sat(-N.y);
 float grit=1+(rnd()-.5f)*(c.y>c.x*1.05?.12f:.04f);
 V cc=c*tint*(grit*A)+V{40,42,34}*gloss+V{5,9,6}*sat(1-sh);
 if(c.y>c.x*1.07f){cc=cc+V{28,40,8}*(sh*sat(1-N.dot(cam.d)));}
 if(c.x>215&&c.x>c.y*1.16f&&c.z<96){
    cc=cc*1.14f+V{165,112,41}*(powf(sat(halfV.dot(N)),10)*sh);
   }
   if(c.x>380)cc=c;
   if(c.z<0){
    float a=atan2f(p.x,p.z),y=-p.y;
    float streak=powf(.5f+.5f*cosf(5*(a+1.)),13);
    float flare=powf(.5f+.5f*cosf(3*a+5.1),8);
    float band=expf(-y*3)+.63*expf((y-3.0)*4);
    float grid=(fmodf(fabs(a+pi)*78,1)<.06||fmodf(fabs(y)*1.6f,1)<.025)?.1:0;
    cc=V{5,42,30}+V{33,91,38}*(band+grid)+V{104,98,50}*(streak*nl*nl)+V{13,53,40}*(flare*.66)+V{20,33,15}*(grit*.68f);
    if(y<.15f||y>2.83f)cc=V{144,243,132}*(.73f+.28f*sat(nl))+V{107,36,30}*streak;
   }
   col=col+cc;
 }
 if(!n)continue; col=col*(1.f/n); depth[x+y*W]=uint8_t(clamp(147.f+nearZ*3.93f,36.f,253.f));
 auto film=[](float c){c=(c-75)*1.01+75;if(c>220)c=220+35*(1-expf((220-c)/35));return uint8_t(clamp(c,0.f,255.f));};
 int k=(x+y*W)*4;rgba[k]=film(col.x);rgba[k+1]=film(col.y);rgba[k+2]=film(col.z);rgba[k+3]=(n*255)/(SS*SS);
 }
 if(frame<725){
 char name[160]; sprintf(name,between?"art/frames/%03d-mid.data":"art/frames/%03d.data",frame);
 FILE*raw=fopen(name,"wb");
 fwrite(rgba.data(),1,W*H*4,raw);
 fwrite(depth.data(),1,W*H,raw);fclose(raw);
 if(frame<720)return;
 }
 uint8_t*out;size_t bytes=WebPEncodeRGBA(rgba.data(),W,H,W*4,quality,&out);char name[100];if(detail)sprintf(name,"art/frames/zone-%d.webp",zone);else sprintf(name,"art/frames/%03d.webp",frame);
 FILE*file=fopen(name,"wb");fwrite(out,1,bytes,file);fclose(file);free(out);
}
void pavilion(){
 V p={1.15f,.08,-8.7f};
 auto step=[&](float y,float w,float h,float d,V c){box(p+Y*y,w,h,d,c);};
 for(int i=0;i<7;i++)step(.105*i,13.6-i*.25,.108,11.45-i*.3,stone*R(.86,.99));
 step(.73,11.75,.28,9.52,ice);
 step(1,10.8,3.75,7.55,stone*.93f);
 step(1,11.85,.1,9.6,stone);
 for(int s:{-1,1}){
 for(int i=-4;i<=4;i++){
 V u=p+X*(1.27*i)+Z*(s*3.78f);
 box(u+Y*1.12,1,3,.04,C(0x684b34)*.9);box(u+Y*1.18,.06,2.95,.075,metal);
 for(int j=0;j<3;j++)box(u+Y*(2.2+j*.7),1,.045,.08,gold*.8);
 }
 for(int i=0;i<8;i++){
 V u=p+Z*((i-3.5)*1.03)+X*(s*5.407);
 box(u+Y*1.16,.05,2.82,.798,C(0x684b34)*.96);box(u+Y*1.16,.085,2.82,.045,metal);
 }
 for(int i=0;i<10;i++) {
 V u=p+X*((i-4.5f)*1.245)+Z*(s*4.48f)+Y*1.06;
 cyl(u,.258,3.45,pale,.216,16);
 for(int y=0;y<3;y++){cyl(u+Y*(.067*y),.35-y*.03,.08,ice);cyl(u+Y*(3.26+y*.066),.23+y*.053,.085,y==1?gold:ice);}
 box(u+Y*3.46,.68,.125,.68,ice);
 }
 for(int i=0;i<8;i++){
 V u=p+X*(s*5.667)+Z*((i-3.5f)*1.024)+Y*1.09;
 box(u,.367,3.52,.32,pale);box(u,.5,.22,.5,ice);box(u+Y*3.31,.5,.22,.5,ice);
 }
 }
 for(int i=0;i<6;i++)step(4.61+i*.14,12+.11*(i%3),.15,9.8+.11*(i%3),i==1?gold:ice);
 step(5.45,12.65,.17,10.54,ice);step(5.62,12.3,.22,10.2,stone);
 step(5.84,12.6,.12,10.41,ice);step(5.96,12.2,.1,10,stone*.83);
 for(int a:{-1,1}){
 for(int i=0;i<30;i++){
   V f=p+X*((i-14.5)*.41f)+Y*6+Z*a*5.021;
   box(f,.13,.52,.16,ice);
 }
 box(p+Y*6.46+Z*a*5.021,12.34,.11,.26,ice);
 for(int i=-12;i<=12;i++)box(p+Y*6+X*a*6+Z*(i*.4),.164,.47,.12,ice);
 box(p+Y*6.46+X*a*6,.26,.11,10.1,ice);
 // Raised lettering on the frieze
 V u=p+Y*4.67+Z*a*5.326;
 box(u-Z*a*.2,6.52,1.22,.39,pale);
 auto mark=[&](int k,float x,float y,float x1,float y1){V b=u+X*((k-1.5)*1.19f*a)+Y*.14;
  rod(b+X*(x-.5)*a+Y*y,b+X*(x1-.5)*a+Y*y1,.082,C(0xe79416),.082,6);};
 for(int j=0;j<2;j++){mark(0,.12,j*.445,.12,(j+1)*.445);mark(0,.12,j*.445,.76,j*.445);mark(0,.76,j*.445,.88,j*.445+.12);mark(0,.88,j*.445+.12,.88,j*.445+.31);mark(0,.88,j*.445+.31,.76,j*.445+.445);mark(0,.76,j*.445+.445,.12,(j+1)*.445);}
 mark(1,.04,.02,.93,.02);mark(1,.09,.02,.31,.89);mark(1,.31,.89,.81,.89);mark(1,.81,.89,.81,.02);
 for(float x:{.04f,.93f})mark(1,x,.05,x,-.14);
 mark(2,.12,0,.12,.89);mark(2,.86,0,.86,.89);mark(2,.12,.46,.86,.46);
 mark(3,.1,0,.87,.89);mark(3,.87,0,.1,.89);
 }

 for(int i=-19;i<=19;i++)box(p+Y*6.06+X*(i*.31),.02,.04,9.88,stone*.6);
 for(int s:{1,-1}) {
  for(int i=0;i<49;i++)box(p+X*((i-24)*.25)+Y*5.28+Z*s*5.05,.11,.16,.16,stone);
  V u=p+Z*s*4.9+Y*6.51;
  for(int i=0;i<=20;i++){
    float x=(i-10)*.225,h=(1-fabs(x)/2.5)*.65;
    cyl(u+X*x,.076,h,gold,.05);ball(u+X*x+Y*h,.111,gold);
  }
  for(int i=0;i<14;i++){
    V a=u+Y*.74+Z*(.20*s);rod(a,a+V{cosf(i*pi/13),sinf(i*pi/13),0}*.78,.028,gold);
  }
  ball(u+Y*.71,.43,gold);
  for(int i:{-1,1}){V a=u+X*(1.28*i);cyl(a,.18,.72,gold,.13);ball(a+Y*.84,.12,gold);rod(a+Y*.4,a+Y*.99-X*i*.5,.08,gold);}
 }
 step(6.07,7.2,.22,5.8,ice);step(6.29,6.83,.17,5.55,gold);step(6.46,6.8,2.24,5.35,C(0x684b34)*.98);
 for(int s:{-1,1}){
 for(int i=-4;i<=4;i++)box(p+Y*6.4+Z*s*2.702f+X*(i*.805),.31,2.42,.426,ice);
 for(int i=-3;i<=3;i++)box(p+Y*6.4+X*s*3.27f+Z*(i*.79),.46,2.42,.31,ice);
 }
 step(8.78,7,.17,5.81,ice);step(8.95,7.34,.18,5.96,stone);step(9.13,7.53,.145,6.23,ice);
 step(9.27,7.12,.18,5.85,metal);step(9.45,4.88,.22,4.3,pale);
 step(9.66,4.22,.18,3.95,ice);step(9.83,3.72,.33,3.54,stone);
 step(10.16,3.48,.15,3.21,ice);step(10.3,2.62,2.53,2.6,stone*.78);
 for(int i=0;i<4;i++)for(int j=-2;j<=2;j++){
 V u=p+Y*10.3+V{.573f*j,0,1.28f}.rot(i*pi*.5);
 box(u,.236,2.59,.365,ice,i*pi*.5);box(u+Y*2.32,.28,.27,.48,gold,i*pi*.5);}
 step(12.88,3.32,.19,3.31,ice);step(13.07,3.08,.14,3.01,stone);
 for(int i=0;i<7;i++)step(13.2+i*.13,2.76-i*.26,.13,2.76-i*.26,i==2?gold:pale);
 cyl(p+Y*14.11,.64,.55,gold,.4);cyl(p+Y*14.66,.38,4.7,gold,.068);
 for(int i=0;i<12;i++){
  V u=Z.rot(tau*i/12);
  rod(p+Y*14.74+u*.32,p+Y*15.36+u*.58,.088,gold,.036,5);
  ball(p+Y*15.36+u*.58,.105,gold);
 }
 for(int i=0;i<35;i++){
  float angle=(i-17)*.15;ball(p+Y*20.12+V{sinf(angle),-cosf(angle),0}*.889,.098,gold);
 }
 for(int i=0;i<7;i++)cyl(p+Y*(14.6+i*.44),.501-i*.055,.065,gold);
 ball(p+Y*19.42,.204,gold);
 for(int s:{0,1,2,3,4}){float a=s*tau/5;
 V u=p+Y*20.12;V a1=V{sinf(a),cosf(a),0}*.7,a2=V{sinf(a+.628f),cosf(a+.628f),0}*.305,a3=V{sinf(a-.628f),cosf(a-.628f),0}*.305;
 for(int j:{-1,1}){tri(u+a1,u+a2,u+Z*j*.21,gold);tri(u+a1,u+a3,u+Z*j*.21,gold);}}
}
V grass=C(0x84a74d);
void bush(V p,float r,V c){
 ball(p,r*.92,c*.81);for(int j=0;j<23;j++){V d=V{R(-1,1),R(-1,1),R(-1,1)}.norm();ball(p+d*r*.77,r*R(.14,.35),c*R(.8,1.15));}
}
void tree(V p,float h,int flower=0){
 float w=h*R(.16,.268);V c=C((int[]){0x65952f,0x407527,0x8ba92b,0x699e22,0x37612c,0x729339,0x246247,0x59822a}[int(R(0,7.99))]);
 if(flower)c=C(flower);cyl(p,.024*h,h*.73,C(0x6d5134),.06);
 for(int i=0;i<22;i++){
 V d=V{R(-1,1),R(-1,1),R(-1,1)}.norm();
 V u=p+Y*(h*.636f)+V{d.x*w,d.y*h*.263f,d.z*w}*R(.45,1);
 if(i<10)rod(p+Y*(h*.32f),u,.06,C(0x544027),.026,4);
 float r=w*R(.22,.46);
 V k=c*R(.78,1.3)*(1+d.y*.15);
 ball(u,r,k*.86);
 for(int j=0;j<22;j++){
  V m=V{R(-1,1),R(-1,1),R(-1,1)}.norm();V g=u+m*r*.923;V f=k*R(.82,1.16);
  ball(g,r*R(.15,.367),f);
  for(int l=0;l<3;l++)ball(g+V{R(-.4,.4),R(-.35,.35),R(-.4,.4)}*r,R(.037,.085),f*R(.89,1.4));
 }
 }
}
void pineTree(V p,float h){
 cyl(p,.1,h*.84,wood,.04);
 V c=C(R()<.5?0x275431:0x42672e);
 for(int j=0;j<65;j++){
  float a=j*2.4f,d=(j+3.f)/68,w=h*(1-d*.9)*.139;
  V u=p+Y*(h*(.21+.79*d))+Z.rot(a)*w*.65;
  ball(u,.53*w,c*R(.74,1.22),.58*w);
  for(int k=0;k<8;k++)ball(u+V{R(-w,w),R(-w,w),R(-w,w)}*.51,R(.03,.18)*w+.02,c*R(.75,1.4));
 }
}
void statue(V p,float a,float h=1.75,V color=gold){
 V x=X.rot(a)*h,y=Y*h,z=Z.rot(a)*h;
 V waist=p+y*.49,heart=p+y*.73;
 rod(p,waist,.17*h,color,.075*h,9);
 for(int i=0;i<11;i++)rod(p+Z.rot(i*tau/11)*(.167*h),waist+Z.rot(i*tau/11)*(.071*h),.013*h,color);
 rod(waist,heart,.075*h,color,.126*h,9);
 ball(heart,.12*h,color,.067*h);rod(heart,p+y*.91,h*.041,color);
 ball(p+y*.888,.076*h,color,h*.088);
 ball(p+y*.918-z*.033,.076*h,color,h*.066);
 for(float s:{-1.f,1.f}){
  V shoulder=heart+x*s*.111,elbow=shoulder+x*s*.096-y*(s==1?.095:.131)+z*.1,end=elbow+x*s*.103+y*(s==1?.178:.022)+z*.06;
  rod(shoulder,elbow,h*.046,color,h*.031);rod(elbow,end,.031*h,color,.018*h);ball(end,.03*h,color,.039*h);
  if(s==1)ball(end+y*.058,.056*h,color);
 }
}
void fountain(){
 V p={1.65f,.11f,7.6f};
 V bronze=C(0xb37121),blue=C(0x3e91ab);
 cyl(p,5.99,.07,stone,-1,100);
 ring(p,5.85,.21,.24,bronze,0,tau,140);
 ring(p+Y*.22,5.89,.285,.048,gold,0,tau,140);
 cyl(p,5.64,.16,blue,-1,125);
 for(int i=0;i<320;i++){
  V u=p+Z.rot(R(0,tau))*R(3.6,5.61)+Y*.161;
  box(u,R(.04,.34),.002,.035,blue*R(.58,1.43),R(-.9,.9));
 }
 cyl(p,3.63,.55,C(0x785338),3.53,96);
 cyl(p+Y*.54,3.53,.25,bronze,-1,96);
 cyl(p+Y*.79,3.62,.08,gold,-1,96);
 cyl(p+Y*.87,3.51,.012,C(0x79bdc0),-1,96);
 cyl(p+Y*.9,1.35,.06,bronze,1.35,50);
 for(int i=0;i<14;i++){
  float a=tau*i/14;
  V f=p+Z.rot(a)*3+Y*.879;
  cyl(f,.41,.1,bronze);cyl(f+Y*.09,.37,.09,gold,.32);
  statue(f+Y*.18,a,1.735);
 }
}
void stage(V p,float a,int k){
 auto pt=[&](float x,float y,float z){return p+V{x,y,z}.rot(a);};
 cyl(p,4.1,.124,stone,-1,80);cyl(p+Y*.124,3.8,.146,k==2?C(0x79d7bc):C(0x46715d),-1,80);
 ring(p+Y*.23,3.7,.06,.05,ice,0,tau,75);
 box(pt(0,.27,-1.76),6.25,3.46,.37,pine,a);
 box(pt(0,.54,-1.537),5.97,3.01,.13,metal,a);
 box(pt(0,.64,-1.454),5.76,2.83,.04,C(k?0x0c644b:0x345820),a);
 for(int s:{-1,1}){
  box(pt(s*3.08,.26,-.82),.34,3.41,2.18,stone,a);
  box(pt(s*3.08,.28,.30),.18,3.3,.07,pine,a);
  box(pt(s*2.89,.56,-.74),.045,2.8,1.78,C(0x6eac34),a);
  for(int i=0;i<9;i++)box(pt(s*2.854,.97+i*.22,-.61),.025,.059,.81,mint,a);
  for(int j=0;j<4;j++)box(pt(s*3.23,.26,-1.75+j*.655),.13,3.44,.09,ice,a);
 }
 box(pt(0,3.71,-.79),6.61,.25,2.51,ice,a);
 for(int j=0;j<=30;j++)box(pt((j-15)*.207,3.958,-.82),.018,.023,2.35,metal,a);
 box(pt(0,3.606,.38),5.92,.11,.08,mint,a);
}
void lamp(V p,bool banner=false){
 const V f=C(0x302b25);
 cyl(p,.126,.22,f);cyl(p+Y*.21,.094,.5,f,.077);
 cyl(p+Y*.7,.055,2.96,f,.041);cyl(p+Y*3.34,.077,.09,gold);
 for(float s:{-1.f,0.f,1.f}){
  V q=p+X*s*.298+Y*(s==0?3.64:3.51);
  rod(p+Y*3.18,q,.033,f);
  cyl(q,.111,.076,f,.125);cyl(q+Y*.075,.113,.324,V{492,326,172},.155,5);
  cyl(q+Y*.4,.21,.13,f,.015,6);ball(q+Y*.54,.034,gold);
 }
 if(banner){
 box(p+X*.32+Y*2.79,.66,.036,.056,metal);box(p+X*.35+Y*1.55,.43,1.21,.052,C(0xdf172f));
 for(int i=0;i<4;i++)box(p+X*.35+Y*(1.68+i*.246)+Z*.031,.197,.104,.02,ice,.03);
 }
}
void smallHall(V p,float w,float h,float a,bool dome){
 auto pt=[&](float x,float y,float z){return p+V{x,y,z}.rot(a);};
 box(p,w*.91,h,w*.62,stone,a);
 for(int s:{1,-1}){
  box(pt(0,.51,w*.315*s),w*.85,h*.73,.075,glass,a);
  for(int i=0;i<9;i++){
   V d=pt((i-4)*w*.111,0,w*.34*s);cyl(d,.142,h,ice);
   cyl(d+Y*(h-.28),.189,.22,gold);cyl(d,.24,.38,stone);
  }
 }
 box(pt(0,h,0),w,.27,w*.76,ice,a);
 box(pt(0,h+.28,0),w*.91,.33,w*.68,stone,a);
 box(pt(0,h+.55,0),w*.95,.1,w*.73,ice,a);
 if(!dome){if(w<4)return;
  box(pt(0,h+.65,0),w*.42,.73,w*.42,pale,a);
  box(pt(0,h+1.38,0),w*.3,1.62,w*.3,ice,a);
  box(pt(0,h+3,0),w*.33,.12,w*.33,gold,a);
  cyl(pt(0,h+3.11,0),.64,1.51,ice,.21);cyl(pt(0,h+4.6,0),.221,1.1,gold,.028);return;
 }
 float r=w*.339;V base=pt(0,h+.65,0);cyl(base,r*1.08,.31,pale);base=base+Y*.23;
 for(int i=0;i<24;i++)for(int j=0;j<9;j++){
  auto meridian=[&](int u,int v){float ph=v*pi/18;return base+V{0,sinf(ph)*.9f,cosf(ph)}.rot(u*tau/24)*r;};
  V u=meridian(i,j),b=meridian(i,j+1);
  quad(u,b,meridian(i+1,j+1),meridian(i+1,j),C(0x5f9ebd)*R(.87,1.17));
  rod(u,b,.043,ice,-1,4);
 }
 cyl(base+Y*r*.89,.232,.54,pale,.197);ball(base+Y*(r*.89+.6),.13,gold);
}
void rocket(V p){
 cyl(p,1.48,.63,metal);cyl(p+Y*.62,1.61,.18,ice);cyl(p+Y*.8,.46,6.51,ice,.32);
 cyl(p+Y*7.31,.32,1.25,stone,.044);cyl(p+Y*6.28,.341,.176,C(0xe73b20));
 for(int i=0;i<4;i++){V u=Z.rot(i*pi*.5+.51);
 cyl(p+Y*.82+u*.59,.352,.49,C(0x993710),.31);
 rod(p+Y*1.3+u*.59,p+Y*4.96+u*.389,.33,ice,.064,16);
 cyl(p+Y*.85+u*.59,.246,.181,dark);
 }
}
void flowers(V p,float width,float depth){
 for(int i=0;i<16;i++){
  V q=p+V{R(-width,width),.13f,R(-depth,depth)};
  float r=R(.15,.46);
  bush(q,r,C(0x538623)*R(.78,1.1));
  V c=C((int[]){0xffeca6,0xe3b0fb,0xff6b3d,0xfe89ab,0xf9de21}[int(R(0,5))]);
  for(int j=0;j<19;j++)ball(q+V{R(-r,r),R(.66,1.16)*r,R(-r,r)},R(.027,.091),c);
 }
}
void scenery(){
 cyl({0,-2.98,0},24.73,2.99,V{0,0,-1},25,288);
 cyl({0,-3,0},24.76,.09,V{127,249,171},24.8,288);
 cyl({0,0,0},25,.065,grass,-1,288);
 ring({0,0,0},25.013,.131,.093,V{410,376,168},0,tau,288);
 V path=C(0xd8cbbf);
 ring(O,24.914,24.91,.072,path,-.189,.189,48);
 box({.93f,0,10.22},8.6,.077,26.4,path);
 box({0,0,-1.45},37,.076,5.7,path);
 box({0,0,6.5},35,.072,3.51,path);
 cyl({1.65,0,7.6},8.51,.082,path,-1,97);
 ring(O,20.8,2.56,.074,path,0,tau,160);
 box({1.15,0,-9.62},15.65,.074,15.2,path);
 box({0,0,-16.45},6,.069,6.25,path);
 for(int i=-4;i<=6;i++)box({float(i)*.782f,.082,11.88},.023,.002,21.6,stone*.758);
 for(int i=-1;i<32;i++)box({.81,.083,i*.728f+.65f},7.6,.002,.021,stone*.737);
 pavilion();fountain();
 for(int k:{-1,1})for(int j:{-1,1})statue({1.15f+j*3.09f,9.54f,-8.7f+k*2.26f},k*pi*.5+.63,1.38,C(0x517465));
 stage({-16,.09,4.5},.65,0);stage({-13,.09,-4},.65,1);stage({16,.09,7.3},-.45,2);
 smallHall({-19.6,.08,-6.75},5.24,3.64,.71,false);
 smallHall({-8.29,.08,-19.13},5.7,4.23,.16,true);
 smallHall({16.27,.08,-11.92},4.9,3.37,-.43,true);
 smallHall({20.62,.08,-2.1},4.78,3.47,-.88,true);
 smallHall({10.16,.08,-17.08},6.04,4.8,-.16,false);
 smallHall({-.23,.08,-20.4},7.8,3.4,pi,true);
 smallHall({16.4,.08,-4.46},3.78,2.85,-.31,false);
 rocket({16.4,3.52,-4.46});
 for(int j=-2;j<=2;j++)lamp({j*3.43f,.1,-15.89});
 for(int i=0;i<4;i++){
  V q={-8.1f-i*2.21f,.085,11.85f};box(q,1.88,.817,1.15,wood);box(q+Y*.813,2.02,.07,1.27,ice);
  cyl(q,.05,2.03,metal);cyl(q+Y*2.02,1.21,.59,i%2?stone:pale,.086,9);
  ball(q+Y*2.62,.061,gold);for(int j=0;j<9;j++)ball(q+V{R(-.78,.78),.98f,R(-.41,.41)},.136,j%2?C(0xfcd42b):C(0xec492e));
 }
 box({-15.61f,.087,10.55f},2.65,2.18,2.31,wood);
 box({-15.61f,2.28f,10.55f},2.99,.22,2.66,ice);
 box({-15.61f,.36f,11.73f},2.28,1.62,.07,dark);
 V field={12.4f,.089,15.2f};
 cyl(field,4.32,.039,pale,-1,88);cyl(field+Y*.04,4.18,.023,C(0xe9a962),-1,88);
 for(int s:{-1,1}){
  V q=field+X*(s*2.13);
  cyl(q+Y*.064,1.77,.006,C(0x99c858),-1,62);
  ring(q+Y*.062,1.79,.06,.011,ice,0,tau,62);
  box(q+X*1.93*s+Y*.12,.059,1.87,.068,metal);
  box(q+X*1.933*s+Y*1.66,.076,.54,.77,ice);
  ring(q+X*1.69*s+Y*1.73,.254,.039,.04,C(0xe76c24),0,tau,24);
 }
 ring(field+Y*.069,1.029,.07,.012,ice);
 box(field+Y*.071,.06,.009,8.23,ice);
 for(int s:{-1,1}){
  for(int i=0;i<31;i++){
   float a=i*.085+.255;V f=Z.rot(s*a)*23.12;
   bool front=s>0&&i<12;
   if(i%2==0||i%3==0)tree(f,(front?R(1.05,1.73):i<8?R(1.74,3.3):R(4.4,6.58)));
   if(i%3==1)pineTree(f,front?R(1.01,1.93):R(2.3,4.87));
   for(int j=0;j<5;j++)bush(f+V{R(-.87,.87),.24f,R(-1,1)},R(.34,.84),grass*R(.5,.98));
  }
  for(float a:{.23f,.49f,.72f,1.423f,1.6f,2.12f,2.5f}){
   V p=Z.rot(s*a)*21.69;flowers(p,.61,.65);if(s<0||a>1.3)lamp(p+X*.73);
  }
  for(float z:{17.83f,20.13f}){
   V f={s*4.68f,.105f,z};if(s<0)lamp(f,z<18);
   flowers(f+X*(s*1.07f),.65,1.27);
   for(int m=0;m<4;m++)bush(f+V{s*.55f,.27f,m*.61f},R(.29,.48),grass*.58);
   V b=f+Z*.18-X*s*.62;box(b,.47,.29,1.45,metal);box(b+Y*.29,.48,.07,1.57,wood);box(b+Y*.31+X*s*.21,.08,.3,1.57,wood);
  }
  for(float z:{1.46f,9.81f,12.7f}){
   V p=V{1.65f+s*(z==1.46f?6.92f:8.08f),.12,z};if(s<0||z<11)lamp(p,true);flowers(p+X*s*1.23,.67,.87);
  }
  if(s>0)lamp({s*11.3f,.1f,-1},true);
  for(int i=0;i<5;i++)bush({1.6f+s*(7.13f+i*.789f),.31f,2.52f},.466,grass*R(.56,.87));
  for(int i=0;i<5;i++)tree({float(s*R(7.96,10.49)),0,-8.51f-i*1.74f},R(3,5.83));
 }
 for(V u:vector<V>{{-8,0,17.41},{-12,0,15.4},{-16.61,0,13.3},{-7.1,0,-4.7},{-20,0,2.3},{10.52,0,1.4},{12.42,0,-2.76},{17,0,12.14},{20.51,0,2.11},{13,0,-9.5},{-17,0,-13.52}}){
  tree(u,u.x>0&&u.z>10?R(1.36,1.62):R(2.65,4.72));flowers(u+Z*.71,.98,.56);
 }
 for(V u:vector<V>{{7.71,0,19.59},{-6.88,0,19.02},{-18.76,0,11.79},{19.21,0,9.54},{-16.92,0,-2.1},{12.2,0,2.16},{9.94,0,-15.08},{-10,0,-8.8}}){
  tree(u,u.x>0&&u.z>10?1.64:R(2.38,3.46),0xdf94ce);flowers(u+Z*.56,.87,.69);
 }
 for(V u:vector<V>{{8.1,0,15.45},{12.43,0,1.7},{-6.5,0,16.26},{-10.52,0,16.12},{-15,0,15.67},{-18.2,0,8.26},{-19.83,0,7.57},{11.57,0,-11.9},{12.48,0,-14.77},{12.61,0,11.21},{7.05,0,18.2},{17.14,0,-3.21},{18.55,0,-6.87},{16.1,0,1.22}})pineTree(u,(u.x>0&&u.z>10)?R(1.26,2.1):R(2.75,5.12));
 for(int i=0;i<13;i++){
 V a=Z.rot(1.92+i*.208f)*22.98;
 tree(a,R(4.63,7.32));}
 for(int i=0;i<5;i++)tree({-16.f+i*1.57f,0,-9.7f},R(4.1,5.45));
 lamp({20.21f,.13f,12.39f});
 for(int i=0;i<3;i++)flowers({4.5f+i*.51f,.08f,19.4f+i*1.18f},.49,1.73);
 for(int i=0;i<2;i++)flowers({-12.f-i*2.6f,.08f,17.4f-i*1.78f},.54,1.13);
}
int main(int argc,char**argv){
 scenery();cerr<<T.size()<<" triangles, "<<B.size()<<" leaf and decorative primitives\n";
 sun.draw();
 int begin=atoi(argv[1]),stop=atoi(argv[2]),stride=atoi(argv[3]),w=atoi(argv[4]),ss=atoi(argv[5]);
 #pragma omp parallel for schedule(dynamic) num_threads(2)
 for(int i=begin;i<stop;i+=stride){frame(i,w,ss,atoi(argv[6]),argc>7);if(i%12==0)cerr<<i<<' ';}
}

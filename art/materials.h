// Plane materials and filtered environment lighting for the offline renderer.
// The pool ray and eye ray share a vertical scan line in this orthographic
// projection. Trace back into the z-buffer for broken, depth-aware reflections.
V poolSurface(const Img& pic,V p,int u,int v,float z,bool blue){
  auto& m=pic.m;
  float phase=sinf(p.z*21+5*sinf(p.x*7.2))+sinf(p.z*52+4*cosf(p.x*14))+sinf(p.x*2.8+p.z*4.6);
  float crest=sat(.48f+.21f*phase);
  int sx=u+int((crest-.41)*.2*m.size);
  V ref=blue?V{116,230,250}:V{130,172,205};
  float shade=1;
  for(int j=1;j<23;j++){
    float f=j*(.14f+.03f*j),t=z-f*.772f;
    int sy=v-int(f*.636f*m.size);
    if(sy<0)break;
    int q=sx+sy*m.w;
    if(pic.D[q]<t-.08f)continue;
    V c=pic.K[q];
    if(c.x>=0){
      ref=c;shade=.76+.38*crest;break;
    }
  }
  V color=blue?V{16,115,158}:V{20,67,80};
  V glint=V{205,188,134}*powf(crest,12)*(.4f+.49f*sinf(4*p.x+1.4*p.z));
  return color*(.71+.39*crest)+ref*(shade*(.12+.27*crest))+glint;
}
V paving(V p,V color,float ao,float sh,float noise){
  float x=fabs(p.x+.356),z=fabs(p.z+.49);
  float tile=floorf(x*.802)*51+floorf(z*1.59)*23;
  float groove=min(fabs(x*.802-roundf(x*.802)),fabs(z*1.59-roundf(z*1.59)));
  float albedo=.99f+.024f*sinf(tile)-.129f*sat(1-groove*38)+noise*.04;
  float lightStripe=powf(sat(1-fabs(sinf(.187f*p.x+.032f*p.z-.35f))*.97f),5);
  return color*(albedo*ao)+V{25,16,5}*(lightStripe*sh)+V{20,22,30}*(1-sh);
}
V enamel(V base,V normal,V halfV,float sun,float facing){
  float h=sat(halfV.dot(normal));
  float fresnel=powf(1-facing,4);
  V reflection=V{42,54,75}*(fresnel+.16);
  V specular=V{255,220,156}*(powf(h,72)*sun);
  return base+reflection+specular;
}
V rimGlass(V p,float nl,float facing){
  float a=atan2f(p.x,p.z),y=-p.y;
  float streak=powf(.5f+.5f*cosf(4*(a+.27)),46);
  float flare=powf(.5f+.5f*cosf(3*a+5.1),9);
  float band=expf(-y*2.9)+.74*expf((y-3.0)*4);
  V cc=V{3,41,29}+V{48,108,56}*band+V{43,52,7}*(streak*nl*nl)+V{6,42,29}*flare+V{11,52,37}*powf(1-facing,2);
  if(y<.082f||y>2.915f)cc=V{117,237,129}*(.79f+.24f*sat(nl))+V{107,36,30}*streak;
  return cc;
}

// Offline lens diffusion. Only bright surfaces feed the low-resolution
// buffers. Keep the silhouette transparent for the poster and drag frames.
const {min,max}=Math
export class Lens {
  constructor(width,height) {
    this.width=width
    this.height=height
    this.field=new Float32Array(width*height/16*3)
    this.scratch=new Float32Array(this.field.length)
  }
  diffuse() {
    const {width,height,field,scratch}=this
    const pitch=width/4*3
    for(let y=1;y<height/4-1;y++){
      for(let i=y*pitch+3;i<(y+1)*pitch-3;i++){
        scratch[i]=.25*(field[i-3]+field[i+3])+.5*field[i]
      }
    }
    for(let i=pitch;i<field.length-pitch;i++){
      field[i]=.25*(scratch[i-pitch]+scratch[i+pitch])+.5*scratch[i]
    }
  }
  expose(data) {
    const {width,height,field}=this, pitch=width/4*3
    field.fill(0)
    for(let y=0,i=0;y<height;y++){
      for(let x=0;x<width;x++,i+=4){
        if(!data[i+3])continue
        const r=data[i],g=data[i+1],b=data[i+2]
        const bright=max(0,max(.64*r+.36*g,.71*g+.29*b)-217)/38
        if(!bright)continue
        const j=(y>>2)*pitch+3*(x>>2),mul=bright*bright/16
        field[j]+=mul*r
        field[j+1]+=mul*g
        field[j+2]+=mul*b
      }
    }
    this.diffuse()
    this.diffuse()
    this.diffuse()
    for(let y=0,i=0;y<height;y++){
      const yy=y*.25-.375,row=yy|0,fy=yy-row
      for(let x=0;x<width;x++,i+=4){
        if(!data[i+3]||y>=height-2||x>=width-2)continue
        const xx=x*.25-.375,col=xx|0,fx=xx-col
        const k=row*pitch+3*col
        const r=data[i],g=data[i+1],b=data[i+2]
        const lum=r*.25+g*.66+b*.09
        // Cooler fill in the shade and a warmer highlight roll-off on stone.
        const toe=max(0,1-lum/155), tint=lum/255
        const mids=lum*(1-tint)
        for(let c=0;c<3;c++){
          const j=k+c
          const a=field[j]+(field[j+3]-field[j])*fx
          const b=field[j+pitch]+(field[j+pitch+3]-field[j+pitch])*fx
          const bloom=a+(b-a)*fy
          const channel=data[i+c]
          const cast=c===0?2*tint-3*toe:c===1?2*toe:6*toe-4*tint
          data[i+c]=channel+cast-mids*.14+.24*bloom*(1-channel/255)
        }
      }
    }
    return data
  }
}

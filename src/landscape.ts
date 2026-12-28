export type Ctx = CanvasRenderingContext2D
export const tau = Math.PI*2
export function seed(s:number) {
  return () => ((s = Math.imul(1664525,s) + 1013904223 >>> 0) / 4294967296)
}
export function fit(canvas:HTMLCanvasElement, width=canvas.clientWidth, height=canvas.clientHeight) {
  const scale = Math.min(2,window.devicePixelRatio || 1)
  canvas.width = Math.round(scale*width)
  canvas.height = Math.round(scale*height)
  const c = canvas.getContext('2d')!
  c.scale(scale,scale)
  return c
}
export function gradient(c:Ctx,top:number,bottom:number,...colors:string[]) {
  const g = c.createLinearGradient(0,top,0,bottom)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
}
export function poly(c:Ctx,fill:string|CanvasGradient,...p:number[]) {
  c.fillStyle=fill
  c.beginPath()
  for(let i=0;i<p.length;i+=2) c.lineTo(p[i],p[i+1])
  c.closePath()
  c.fill()
}
export function oval(c:Ctx,color:string|CanvasGradient,x:number,y:number,w:number,h:number,r=0){
  c.fillStyle=color
  c.beginPath()
  c.ellipse(x,y,w,h,r,0,tau)
  c.fill()
}
export function sparkle(c:Ctx,x:number,y:number,r:number,col='#fffde1'){
  c.save()
  c.translate(x,y)
  c.scale(r,r)
  c.fillStyle=col
  c.fill(new Path2D('M0 -1 Q.08 -.1 .73 0 Q.08 .1 0 1 Q-.08 .1 -.73 0 Q-.08 -.1 0 -1'))
  c.restore()
}
export function grain(c:Ctx,amount:number) {
  const {width,height} = c.canvas
  const img=c.getImageData(0,0,width,height), a=img.data, random=seed(9012)
  for(let i=0;i<a.length;i+=4){
    const d=(random()-.5)*amount
    a[i]+=d
    a[i+1]+=d
    a[i+2]+=d
  }
  c.putImageData(img,0,0)
}
export function iceberg(c:Ctx,x:number,y:number,w:number,h:number,hero=false) {
  c.save()
  c.translate(x,y)
  c.scale(w/400,h/100)
  oval(c,'#001a43a6',0,36,207,31)
  oval(c,'#53d9ef4a',0,33,223,19)
  const side=gradient(c,-12,60,'#7ae4f4','#36a9de','#135995')
  poly(c,side,-200,0,-145,-26,184,-18,200,6,185,44,126,55,38,63,-92,60,-169,46)
  poly(c,'#227eb7',-200,0,-156,17,-151,48,-169,46)
  poly(c,'#61daec',-156,17,-107,27,-117,55,-151,48)
  poly(c,'#9ff8fc88',-156,17,-140,23,-151,45)
  poly(c,'#258fce',-107,27,-32,31,-54,61,-92,60,-117,55)
  poly(c,'#a3f3ff70',-100,32,-55,31,-94,57)
  poly(c,'#207bb0',48,28,101,25,120,55,38,63)
  poly(c,'#7bd7f7',101,25,164,19,160,48,119,56)
  poly(c,'#318dc7',164,19,200,6,185,44,160,48)
  poly(c,'#b5f2ff',-200,0,-145,-30,105,-19,200,6,195,14,163,27,99,31,47,37,-57,35,-107,31,-155,22,-195,9)
  poly(c,gradient(c,-40,31,hero?'#aae4f8':'#83c3e9','#e1fbff','#fffef3'),-200,0,-163,-23,-93,-36,24,-40,132,-31,175,-13,200,6,163,20,99,25,47,31,-57,29,-107,25,-155,16)
  poly(c,'#ffffffaa',-199,0,-138,-19,-92,-18,-121,-11,-71,-8,-144,1)
  poly(c,'#a4def685',97,23,137,9,119,20,176,7,162,20)
  c.restore()
}

export function landscape(canvas:HTMLCanvasElement, playing=false) {
  const c=fit(canvas)
  const w=canvas.clientWidth/canvas.clientHeight*1000
  c.scale(canvas.clientHeight/1000,canvas.clientHeight/1000)
  const rng=seed(88)
  c.save()
  if(playing)c.scale(1,.69)
  const sky=playing?gradient(c,0,560,'#111d4b','#152c61','#243d72'):
    gradient(c,0,560,'#061437','#0d2f60','#185580','#4d98b4','#a2e6dc')
  c.fillStyle=sky
  c.fillRect(0,0,w,570)
  // Overlapping curtains of light, each built from uneven translucent vertical rays.
  for (let k=0;k<3;k++) {
    const phase=k===0?0:k===1?.053:.51
    for(let x=-100;x<w+120;x+=1) {
      const f=x/w
      const t=(f+phase)*tau
      const y=playing?207+140*Math.cos(t)+54*Math.sin(t*3)+31*Math.cos(t*6)+(k===1?4:k===2?265:0):
        243+90*Math.sin(t-.75)+41*Math.sin(t*2+.3)+19*Math.cos(t*3)+(k===1?43:k===2?-35:0)
      const strength=(k===0?.27:k===1?.12:.08)*(.39+.61*Math.abs(Math.cos(t)))*(.78+rng()*.22)
      const len=(playing?129:184)+45*Math.sin(t*3)+rng()*18
      const g=c.createLinearGradient(0,y-len,0,y+23)
      g.addColorStop(0,'#48e7e100')
      g.addColorStop(.58,'#34f0d34a')
      g.addColorStop(.87,'#64ffca9a')
      g.addColorStop(.93,'#71ffdbd9')
      g.addColorStop(1,'#41ddce00')
      c.globalAlpha=strength
      const shift=playing?-8:-54
      poly(c,g,x+shift,y-len,x+shift+6,y-len,x+4,y+23,x,y+23)
    }
  }
  c.globalAlpha=1
  for(let i=0;i<w*.19;i++){
    const x=rng()*w, y=rng()*462, r=rng()
    if(r>.93) sparkle(c,x,y,3+rng()*7,'#d0fcff')
    else oval(c,r>.6?'#fffce5':'#ceebff88',x,y,.45+1.4*r,.45+1.4*r)
  }
  // Distant ridges
  if(playing)c.globalAlpha=.47
  for(let x=-130;x<w+180;x+=50+rng()*85){
    const y=380+rng()*120
    poly(c,'#508eb3',x-180,566,x,y,x+160,566)
    poly(c,'#9fd6e4',x-68,y+70,x,y,x+62,y+72,x+15,y+38,x+29,y+62,x-6,y+23)
  }
  function peak(x:number,y:number,s:number) {
    c.save()
    c.translate(x,y);c.scale(s,s)
    poly(c,gradient(c,0,300,'#3273aa','#163566'),-380,330,-150,135,-113,115,-83,78,-64,73,0,0,52,35,103,95,126,103,355,330)
    poly(c,'#4993bb',0,0,12,125,58,172,32,175,114,320,-75,316,-28,212,-93,242,-44,136,-130,196)
    poly(c,'#23538f',0,0,74,115,77,95,180,215,126,188,202,302,98,236,10,120)
    poly(c,'#6daed1',-380,330,-150,135,-113,115,-83,78,-64,73,0,0,-35,111,-16,80,-80,189,-71,151,-133,203,-121,173)
    poly(c,'#b0e5f5',-215,190,-150,135,-113,115,-83,78,-64,73,0,0,52,35,103,95,126,103,210,187,120,131,136,157,74,99,78,128,19,62,32,94,-5,54,-66,131,-49,91,-118,156,-97,122)
    poly(c,'#e6faff',-113,115,-83,78,-64,73,0,0,-12,44,-54,78,-39,56)
    poly(c,'#e1faff',0,0,52,35,103,95,49,56,62,77)
    poly(c,'#92c3e4',0,0,14,39,19,62,32,94,-5,54,-17,71)
    poly(c,'#235185',-174,202,-115,162,-142,211,-214,284,-170,220,-248,268)
    c.restore()
  }
  for(const flip of [false,true]){
    c.save()
    if(flip){c.translate(w,0);c.scale(-1,1)}
    const size=Math.min(1,w/1140)*(playing?(flip?.87:.61):1)
    const px=playing?(flip?.065:.04):flip?.115:.16
    peak(w*.29,417,.52)
    peak(w*px,560-(flip?237:268)*size, size*(flip?.88:1))
    peak(-28,560-215*size,.91*size)
    for(let k=0;k<3;k++) {
      const edge=w*(playing?.13-k*.034:.41-k*.085)
      for(let x=-15;x<edge;x+=2+rng()*(4+2*k)){
        const y=546+k*9-(1-x/edge)*(64-6*k+17*Math.cos(x*.023+k))+rng()*6
        const h=(9+rng()*(26+25*k))*(.21+.79*(1-x/edge))
        const col=['#235684','#103661','#0a2549'][k]
        poly(c,col,x-10,y,x+11,y-5,x+13,571,x-10,571)
        for(let j=0;j<4;j++){
          const top=y-h+j*h*.2
          const a=h*(.08+.036*j)
          poly(c,col,x-a,top+.37*h,x,top,x+a,top+.37*h)
        }
      }
    }
    if(!playing)poly(c,'#85c9e6',0,532,w*.042,534,w*.094,550,w*.15,550,w*.235,565,0,570)
    poly(c,'#3568a1',0,546,w*.09,555,w*.167,558,w*.19,566,0,571)
    c.restore()
  }
  c.restore()
  const horizon=playing?389:565
  c.fillStyle=playing?gradient(c,389,1000,'#093757','#07415a','#052b48'):
    gradient(c,565,990,'#26608c','#113862','#0b254e','#061635')
  c.fillRect(0,horizon,w,1000-horizon)
  for(let i=0;i<w*.67;i++){
    const depth=rng()**2, y=horizon+depth*(1000-horizon),x=rng()*w
    const a=5+rng()*(26+depth*55)
    c.globalAlpha=(.07+rng()*.34)*(1-depth*.66)*(playing?.26:1)
    poly(c,i%4?'#5999c5':'#8cf3fa',x-a,y,x,y-1-depth*2,x+a,y,x+a*.25,y+1)
  }
  c.globalAlpha=1
  for(const side of [0,1]) {
    const point=(f:number)=>side?w-f*w:w*f
    if(playing){
      if(w<1060)continue
      c.save()
      if(side){c.translate(w,0);c.scale(-1,1)}
      c.globalAlpha=.77
      for(let i=0;i<9;i++){
        const a=40+rng()*84
        iceberg(c,w*(.06+rng()*.22),660+rng()*350,a,a*.19)
      }
      c.globalAlpha=1
      for(const [y,s] of [[424,.31],[770,side?.92:.8],[1025,1.12]]){
        c.save()
        c.translate(0,y);c.scale(s*Math.min(1,w/1800),s)
        poly(c,'#123559',0,-112,352,0,270,15,0,18)
        poly(c,'#bcd2f5',0,-170,86,-103,114,-108,201,-53,260,-51,338,-4,123,9,0,6)
        poly(c,'#809ed8',0,-57,37,-65,104,-33,162,-40,180,-22,258,-14,285,0,0,6)
        poly(c,'#d3e2fa',0,-128,47,-102,103,-95,190,-43,144,-57,171,-29,80,-67)
        for(const [x,base,h] of [[175,-52,77],[80,-87,169],[119,-76,86]]){
          for(let k=0;k<4;k++){
            const t=base-h+h*k*.19,m=h*(.102+.036*k)
            poly(c,'#102e51',x,t,x+m,t+h*.41,x,t+h*.35,x-m,t+h*.4)
            poly(c,'#87a0d1',x,t,x+m,t+h*.4,x+m*.54,t+h*.31)
          }
        }
        c.restore()
      }
      c.restore()
      continue
    }
    for(let i=0;i<12;i++){
      const d=rng()**2
      iceberg(c,point(rng()*.34),579+147*d,14+rng()*(42+80*d),4+15*d)
    }
    iceberg(c,point(.12),side?759:706,Math.min(218,w*.22),46)
    iceberg(c,point(.23),side?860:807,Math.min(78,w*.095),23)
    iceberg(c,point(.015),side?931:893,Math.min(404,w*.28),96)
    iceberg(c,point(.134),side?878:965,Math.min(117,w*.12),28)
  }
  for(let i=0;i<w/39;i++) sparkle(c,rng()*w,590+rng()*392,rng()*6+2,'#b4f5ffc9')
  if(playing){
    for(let i=0;i<w*4;i++){
      const x=rng()*w,y=rng()*1000
      oval(c,i%2?'#c5eafa09':'#000a270a',x,y,2+rng()*13,1+rng()*3,-.61)
    }
  }
  grain(c,playing?17:11)
}

import { type Ctx, fit, gradient, grain, iceberg, oval, poly, seed, sparkle, tau } from './landscape.ts'
export function star(c:Ctx,x:number,y:number,r:number,angle=0,glow=true) {
  c.save()
  c.translate(x,y); c.rotate(angle);c.scale(r/50,r/50)
  const halo=c.createRadialGradient(0,0,10,0,0,82)
  halo.addColorStop(0,'#ffe058ad');halo.addColorStop(1,'#ffcd3200')
  if(glow)oval(c,halo,0,0,82,82)
  const path=new Path2D('M-8 -42 Q0 -57 8 -42 L19 -24 L40 -20 Q56 -17 44 -4 L29 12 L31 34 Q32 48 18 42 L0 33 L-21 42 Q-34 47 -32 31 L-29 11 L-44 -5 Q-56 -18 -39 -21 L-19 -24Z')
  c.lineJoin='round'
  c.lineWidth=6;c.strokeStyle='#ea9021'
  c.translate(0,3);c.stroke(path);c.fillStyle='#ec8c18';c.fill(path)
  c.translate(0,-5);c.fillStyle=gradient(c,-44,42,'#fff995','#ffdd32','#ffb122')
  c.strokeStyle='#ffa225';c.stroke(path);c.fill(path)
  poly(c,'#fffac0b3',0,0,-15,-22,0,-44)
  poly(c,'#fff8b999',0,0,16,-20,43,-15)
  poly(c,'#fffcbd77',0,0,26,12,28,37)
  poly(c,'#ffffff66',0,0,-2,30,-25,36)
  oval(c,'#ffffdb',-5,-27,4,10,.49)
  oval(c,'#ffffdb',-30,-12,6,3,-.3)
  poly(c,'#ff921e77',0,22,23,8,41,-10,27,10,28,37)
  c.restore()
}

export function penguin(c:Ctx,x:number,y:number,size:number,mint=false,face=1,flutter=0,hero=false) {
  c.save()
  c.translate(x,y)
  c.scale(size*face/200,size/200)
  const ink='#081531',body=gradient(c,-100,70,'#203b60','#101f41','#071630')
  const scarf=mint?'#45efbd':'#ff554f', shade=mint?'#0e978a':'#b32344', stripe=mint?'#dcfff5':'#ffbbb0'
  function shape(color:string|CanvasGradient,d:string,line=0) {
    const p=new Path2D(d)
    if(line){ c.lineJoin='round';c.strokeStyle=ink;c.lineWidth=line;c.stroke(p) }
    c.fillStyle=color;c.fill(p)
  }
  c.rotate(hero?.15:0)
  c.save()
  c.translate(-42,1)
  c.rotate(flutter*.16)
  c.scale(hero?1:.55,1)
  shape(shade,'M2 -5 C-41 -6 -44 51 -104 30 L-110 53 Q-49 74 0 15Z',4)
  shape(scarf,'M6 9 C-36 -45 -77 22 -139 -14 L-133 -31 L-141 -50 C-88 -14 -42 -80 6 -12Z',4)
  shape(shade,'M-139 -14 L-133 -31 Q-115 -14 -72 -22 Q-113 -5 -139 -14')
  shape(stripe,'M-120 -40 L-110 -38 L-115 -6 L-125 -8 Z M-104 -37 L-100 -37 L-103 -6 L-108 -6')
  c.restore()
  shape('#ffa426','M-29 71 Q-79 71 -69 95 Q-63 109 -16 94 L-8 78Z',5)
  shape('#ffa426','M25 64 Q63 40 72 58 Q84 83 38 91 L20 86Z',5)
  shape('#ffc855','M43 61 Q65 46 68 62 L59 63 L56 68Z')
  shape(body,'M43 0 C87 -3 85 -38 96 -23 C110 0 97 29 62 43Z',4)
  shape(body,'M-60 -4 C-83 32 -88 93 -6 94 C69 95 81 39 51 -7Z',5)
  shape(gradient(c,0,95,'#fff6d9','#fffdf0','#c6e6f2'),'M-28 10 C-68 42 -46 91 4 91 C56 91 72 46 39 9Z')
  shape(body,'M-68 -18 C-75 -77 -39 -103 5 -103 C52 -103 81 -71 73 -17 C65 27 -60 32 -68 -18Z',5)
  shape('#436188','M-63 -46 Q-50 -103 11 -98 Q-43 -93 -63 -46')
  shape('#fffbdf','M13 -53 C46 -94 81 -46 64 -12 C48 14 -28 13 -46 -9 C-71 -49 -18 -90 13 -53')
  for(const a of [-18,46]){
    oval(c,ink,a,-32,6.6,9)
    oval(c,'white',a+1,-36,2.5,2.7)
    oval(c,'#ffab93',a-3,-15,10,5)
  }
  shape('#ee7620','M3 -21 Q12 -37 31 -22 Q28 -9 14 -9Z')
  shape('#ffb52a','M2 -21 Q13 -36 32 -22 Q24 -16 2 -21')
  shape(shade,'M-64 -11 C-22 3 26 8 62 -10 Q78 3 58 16 Q-6 39 -64 12Z',4)
  shape(scarf,'M-64 -11 Q8 10 62 -10 Q73 -4 64 7 Q21 24 -64 9 Q-74 1 -64 -11')
  shape(stripe,'M39 -3 L49 -6 L51 17 L42 19Z')
  shape(body,'M-48 7 Q-72 -1 -103 40 C-112 55 -69 62 -44 30',4)
  shape('#344c73','M-100 39 Q-77 10 -61 11 Q-81 23 -100 39')
  c.restore()
}

export function heroArt(canvas:HTMLCanvasElement){
  const c=fit(canvas,640,330)
  iceberg(c,310,250,474,110,true)
  oval(c,'#529dca77',305,248,98,14)
  oval(c,'#529dca77',328,246,61,11)
  c.strokeStyle='#ffffffb8';c.lineWidth=4;c.lineCap='round'
  c.beginPath();c.moveTo(278,246);c.bezierCurveTo(150,249,88,226,240,219);c.stroke()
  c.setLineDash([2,10])
  c.beginPath();c.moveTo(400,181);c.bezierCurveTo(526,163,547,71,484,78);c.bezierCurveTo(432,84,517,180,589,65);c.stroke()
  c.setLineDash([])
  star(c,485,79,42,.22)
  star(c,578,70,23,.45)
  star(c,103,136,27,-.27)
  for(const [x,y,r] of [[432,59,11],[463,135,7],[525,37,12],[151,51,12],[62,165,6],[134,164,8],[407,212,9],[478,245,14],[143,254,10]]) sparkle(c,x,y,r)
  for(let i=0;i<9;i++) oval(c,'#edfaff',148+i*9,205+Math.sin(i*1.8)*16,2+i*.36,2+i*.36)
  penguin(c,317,141,222,false,1,0,true)
  grain(c,10)
}

export function tile(c:Ctx,x:number,y:number,size:number,t:string,id:number){
  c.save()
  c.translate(x,y);c.scale(size/100,size/100)
  const rng=seed(9391*id)
  const square=(y:number,h:number,r:number,color:string|CanvasGradient)=>{
    c.fillStyle=color;c.beginPath();c.roundRect(-48.5,y,97,h,r);c.fill()
  }
  square(-47,96,15,'#4488bd')
  square(-48,94,15,'#8ed6f6')
  square(-49,92,15,'#e1f6ff')
  square(-45,87,14,gradient(c,-47,45,'#92d4ef',id%3?'#87cdec':'#8bd0ee','#a9e0f6'))
  c.save()
  c.clip()
  for(let i=0;i<100;i++){
    oval(c,i%3?'#f5ffff11':'#368cc70e',rng()*100-50,rng()*100-50,rng()*19,rng()*4+.7,-.78)
  }
  for(let i=0;i<4;i++){
    c.save();c.translate(i%2?-36:36,i<2?-39:36)
    for(let j=0;j<46;j++){
      const u=(rng()-.5)*21,v=(rng()-.5)*15
      oval(c,j%3?'#eafaff75':'#ecffffaa',u,v,rng()*2.5,rng()*1.9,-.75)
    }
    c.restore()
  }
  for(let i=0;i<30;i++) {
    oval(c,'#ffffffaa',rng()*94-47,(rng()-.5)*88,rng()*.95+.3,rng()*.92+.3)
  }
  c.restore()
  if(id%6===3) sparkle(c,31,-30,6)
  if(t==='#'){
    oval(c,'#28639885',2,28,43,12)
    poly(c,'#203357',-43,20,-37,-14,-15,-35,18,-33,38,-13,45,23,22,35,-17,35)
    poly(c,'#3a5782',-43,20,-37,-14,2,-11,-13,29)
    poly(c,'#54739d',-43,20,-37,-14,-18,-11)
    poly(c,'#314770',-13,29,2,-11,30,-16,23,20)
    poly(c,'#46658f',23,20,30,-16,42,18)
    poly(c,'#a6d2ec',-41,-7,-30,-30,-9,-44,22,-40,41,-10,31,-4,21,-8,6,1,-12,-7,-28,0)
    poly(c,'#f4fdff',-41,-12,-30,-33,-9,-44,22,-40,39,-14,24,-18,6,-6,-12,-13,-29,-7)
  }
  if(t==='S'){
    for (const [a,b,r] of [[-20,8,24],[2,-8,33],[25,8,20],[-8,19,27],[18,19,21]])
      oval(c,gradient(c,b-r*.45,b+r*.8,'#fff','#effaff','#bed9f6'),a,b,r,r*.72)
    for(let i=0;i<14;i++) oval(c,'#fff',rng()*78-39,rng()*50-38,2,2)
    c.strokeStyle='#70afda';c.lineWidth=3;c.lineCap='round'
    for(let i=0;i<6;i++){
      c.rotate(tau/6)
      c.stroke(new Path2D('M0 0V-17 M-5 -12 L0 -8 L5 -12'))
    }
  }
  if(t==='O'){
    square(-47,91,14,'#9661ea75')
    const ring=c.createRadialGradient(0,-2,1,0,-2,48)
    ;['#51258c','#7d38bc','#ad39e2','#ffeaff','#dc79ff','#ecabff00'].forEach((s,i)=>ring.addColorStop([0,.33,.52,.614,.76,1][i],s))
    oval(c,ring,0,-2,48,48)
    for(let i=0;i<18;i++)oval(c,'#fff6fd',30*Math.sin(i*tau/18),30*Math.cos(i*tau/18)-2,1.4,1.4)
    sparkle(c,-27,-26,11);sparkle(c,25,20,7)
  }
  const dir='^>v<'.indexOf(t)
  if(dir>=0){
    c.rotate(dir*tau/4)
    c.lineJoin='round';c.lineCap='round'
    const p=new Path2D('M-27 -4 L0 -30 L27 -4 M0 -28V24 M-15 19L-15 30 M15 10V20')
    for(const [col,width] of [['#eaffff',20],['#206695',14],['#2a92ae',9]] as const){
      c.strokeStyle=col;c.lineWidth=width;c.stroke(p)
    }
  }
  c.restore()
}

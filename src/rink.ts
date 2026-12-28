import {type Dir, type Game, type State, type Step,slide} from './game.ts'
import {fit,grain,sparkle,tau} from './landscape.ts'
import {penguin,star,tile} from './art.ts'

export class Rink {
  canvas:HTMLCanvasElement
  base = document.createElement('canvas')
  ctx!:CanvasRenderingContext2D
  size = 0
  game:Game
  face = 1
  preview?:Dir
  hint?:Dir
  animation?:{start:number,duration:number,from:State,steps:Step[],player:number}
  bump?:{dir:Dir,time:number}
  reduced:boolean
  pickup:()=>void
  #seen = 0
  trail:{at:number,time:number}[]=[]
  constructor(canvas:HTMLCanvasElement,game:Game,reduced:boolean,pickup:()=>void){
    this.canvas=canvas
    this.game=game
    this.reduced=reduced
    this.pickup=pickup
    this.resize()
  }
  resize(){
    const {canvas,game:{board}}=this
    this.ctx=fit(canvas)
    const c=fit(this.base,canvas.clientWidth,canvas.clientHeight)
    const size=this.size=canvas.clientWidth/board.n
    for(let i=0;i<board.tiles.length;i++)
      tile(c,(i%board.n+.5)*size,(Math.floor(i/board.n)+.5)*size,size,board.tiles[i],i)
    grain(c,9)
    this.paint()
  }
  animate(from:State,steps:Step[],player:number){
    this.preview=this.hint=this.bump=undefined
    this.#seen=0
    this.animation={start:performance.now(),duration:this.reduced?65:Math.min(450,117+steps.length*43),from,steps,player}
  }
  paint(now=performance.now()) {
    const {ctx:c,canvas,base,game:g,size,animation:a}=this
    const b=g.board
    c.clearRect(0,0,canvas.clientWidth,canvas.clientHeight)
    c.drawImage(base,0,0,canvas.clientWidth,canvas.clientHeight)
    const x=(i:number)=>(i%b.n+.5)*size, y=(i:number)=>(Math.floor(i/b.n)+.5)*size
    let {pos,mask}=g.state
    let px=x(pos),py=y(pos),scale=1, wave=0
    if(a){
      const t=Math.max(0,Math.min(1,(now-a.start)/a.duration))
      const k=(1-(1-t)**1.32)*a.steps.length
      const i=Math.floor(k), f=k-i
      const prev=i?a.steps[i-1].pos:a.from.pos
      const next=a.steps[i]
      mask=a.from.mask
      let count=0
      for(let j=0;j<i;j++){
        const s=a.steps[j]
        if(s.pickup){
          mask &= ~s.pickup
          count++
          if(count>this.#seen){
            this.pickup()
            this.#seen++
            if(!this.reduced)this.trail.push({at:s.pos,time:now})
          }
        }
      }
      if(next && !this.reduced) {
        wave=Math.sin(t*16)
        if(next.jump){
          scale=Math.abs(1-2*f)
          px=x(f<.5?prev:next.pos);py=y(f<.5?prev:next.pos)
        }else{
          if(x(next.pos)!==x(prev))this.face=Math.sign(x(next.pos)-x(prev))
          px=x(prev)+(x(next.pos)-x(prev))*f
          py=y(prev)+(y(next.pos)-y(prev))*f
        }
      } else if (this.reduced && t<1) {px=x(a.from.pos);py=y(a.from.pos)}
      if(t>=1)this.animation=undefined
    }
    for(const p of b.stars) if(mask&b.bits[p]) star(c,x(p),y(p)-size*.034,size*.302,p%2?.13:-.11)
    const d=this.preview ?? this.hint
    if(d && !a) {
      const path=slide(b,g.state,d)
      if(path.valid){
        c.lineCap='round';c.lineWidth=size*.057;c.strokeStyle='#084575df'
        c.setLineDash([.3,size*.147])
        c.beginPath();c.moveTo(px,py)
        for(const s of path.events){
          if(s.jump)c.moveTo(x(s.pos),y(s.pos))
          else c.lineTo(x(s.pos),y(s.pos))
        }
        c.stroke();c.setLineDash([])
        c.beginPath();c.arc(x(path.state.pos),y(path.state.pos),size*.373,0,tau)
        c.strokeStyle='#fff';c.lineWidth=size*.083;c.stroke()
        c.strokeStyle='#0a4e79';c.lineWidth=size*.046;c.stroke()
      }
    }
    if(this.bump){
      const t=(now-this.bump.time)/180
      const offset=this.reduced?0:Math.sin(Math.PI*t)*size*.08
      if(t>=1)this.bump=undefined
      else {
        px+=offset*(this.bump.dir==='R'?1:this.bump.dir==='L'?-1:0)
        py+=offset*(this.bump.dir==='D'?1:this.bump.dir==='U'?-1:0)
        c.strokeStyle='#e45d57';c.lineWidth=size*.05
        c.beginPath();c.arc(px,py,size*.425,0,tau);c.stroke()
      }
    }
    c.fillStyle='#14548c60'
    c.beginPath();c.ellipse(px,py+size*.324,size*.32,size*.09,0,0,tau);c.fill()
    penguin(c,px,py-size*.04,size*.78*scale,(a?.player??g.player)===1,this.face,wave)
    this.trail=this.trail.filter(s=>now-s.time<300)
    for(const {at,time} of this.trail){
      const age=(now-time)/300
      c.globalAlpha=1-age
      for(let i=0;i<5;i++){
        const r=size*(.27+age*.23)
        sparkle(c,x(at)+r*Math.cos(tau*i/5),y(at)+r*Math.sin(tau*i/5),size*.088,'#fff6a0')
      }
      if(at!==pos)star(c,x(at),y(at)-size*.32*age,size*.17*(1-age),age)
      c.globalAlpha=1
    }
    return !!(this.animation||this.bump||this.trail.length)
  }
}

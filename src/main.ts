import './style.css'
import data from './boards.json'
import {DuelSession,Game,dirs,parseBoard,shortest,result,budget,type Dir,type Mode} from './game.ts'
import {Progress} from './save.ts'
import {fit,landscape} from './landscape.ts'
import {heroArt,star,tile,penguin} from './art.ts'
import {Rink} from './rink.ts'
import {icon,logo} from './icons.ts'
import {sound} from './sound.ts'

const boards=data.map(parseBoard), progress=new Progress(boards)
const app=document.querySelector('main')!, dialog=document.querySelector('dialog')!
const sea=document.querySelector<HTMLCanvasElement>('#sea')!
const reduced=()=>progress.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches
const num=(n:number)=>String(n+1).padStart(2,'0')
const fmt=(n:number)=>n.toLocaleString('en-US')
const names={U:'Up',R:'Right',D:'Down',L:'Left'}
const btn=(action:string,label:string,symbol='',style='plain')=>
  `<button data-action="${action}" class="${style}">${symbol?icon(symbol):''}${label}</button>`
const circle=(action:string,label:string,symbol=action)=>
  `<button data-action="${action}" aria-label="${label}" title="${label}" class="circle">${icon(symbol)}</button>`
const homeLink=()=>`<button class="brand" data-action="home" aria-label="Home" title="Home">${logo}
  <svg class="chips" viewBox="0 0 200 35" aria-hidden="true">
    <path fill="#64add9" d="M20 23L44 20L39 28L23 28ZM55 21L105 8L160 13L152 22L122 30L58 26ZM165 6L190 3L185 13L167 13Z"/>
    <path fill="#c9eeff" d="M20 23L31 17L44 20L32 25ZM55 21L87 9L133 5L160 13L119 22ZM165 6L179 0L190 3L179 9Z"/>
  </svg></button>`
const audioButton=()=>circle('sound',progress.muted?'Unmute':'Mute',progress.muted?'muted':'sound')
const temp=()=>progress.temporary?'<small>Storage unavailable. Progress lasts for this tab.</small>':''
let mode:Mode='solo',level=0,screen='home',modal='',parentModal=''
let game:Game, rink:Rink|undefined
let session=new DuelSession()
let frame=0,pendingPause=false,tip='',lastUnlock=0,hover:Dir|undefined
let drag:{x:number,y:number,id:number,dir?:Dir}|undefined
let opener:HTMLElement|undefined
const active=()=>screen==='play' && !!rink && !dialog.open && !rink.animation
function close(){
  dialog.close()
  modal=''
  if(opener?.isConnected)opener.focus({preventScroll:true})
  opener=undefined
}
function show(id:string,title:string,body:string,canClose=true){
  drag=undefined
  hover=undefined
  if(rink)rink.preview=undefined
  if(!dialog.open)opener=document.activeElement as HTMLElement
  modal=id
  dialog.innerHTML=`<section>${canClose?circle('close','Close'):''}<h2 id="dialog-title">${title}</h2>${body}</section>`
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  dialog.querySelector<HTMLElement>('button:not(.circle),button:last-child')?.focus({preventScroll:true})
}
function enter(id:string){
  if((screen==='play')!==(id==='play'))landscape(sea,id==='play')
  close()
  parentModal=''
  cancelAnimationFrame(frame)
  drag=rink=hover=undefined
  pendingPause=false
  screen=id
  app.className=id
  app.scrollTop=0
}
function home(){
  enter('home')
  app.innerHTML=`
    <div class="top-actions">${audioButton()}${circle('settings','Settings')}</div>
    <div class="cover">
      <h1>${logo}</h1>
      <canvas class="hero" aria-label="A penguin in a coral scarf skating after golden stars"></canvas>
      <nav>
        ${btn('solo','Solo'+icon('next'),'solo','mode gold')}
        ${btn('duel','Local Duel'+icon('next'),'duel','mode mint')}
        ${btn('help','How to Play','help','learn')}
      </nav>
    </div>`
  heroArt(app.querySelector('canvas')!)
}
function select(m:Mode){
  enter('select')
  mode=m
  const solo=m==='solo'
  const continuing=!solo && session.attempts.length>0
  const cards=boards.map((b,i)=>{
    const locked=solo&&i>progress.unlocked
    const best=progress.record(i)
    const feature=solo?i===progress.unlocked:i===2
    const detail=locked?icon('lock'):solo?(best?`<span class="medal ${best.medal}" aria-label="${best.medal}" title="${best.medal}">${icon('star')}</span>${fmt(best.score)}`:progress.cleared[i]?'Assisted':'Par '+b.par):budget(b)+' slides'
    return `<button data-action="level" data-index="${i}" class="card ${feature?'feature':''}" ${locked?'disabled':''}>
      <strong>${num(i)}</strong><span>${detail}</span></button>`
  }).join('')
  app.innerHTML=`<header>${homeLink()}${btn('home','Home','home')}</header>
    <section class="picker">
      <h1>${solo?'Solo':'Local Duel'}</h1>
      <p>${solo?progress.cleared.filter(Boolean).length+' / '+boards.length+' cleared &nbsp; · &nbsp; Campaign <b>'+fmt(progress.total)+'</b>':continuing?sessionLine():'Two players · One penguin · Two legs'}</p>
      ${continuing?btn('scores','Session scores','flag','action mint'):btn('continue',solo?'Continue  ·  '+num(progress.unlocked):'First match? Try 03','flag','action '+(solo?'gold':'mint'))}
      <div class="cards">${cards}</div>${solo?temp():''}
    </section>`
}
const lessons=[
  ['ice','.', 'Slide to the edge. Pick up every star you cross.'],
  ['rock','#','Rocks stop you one tile short. Use them to line up a turn.'],
  ['snow','S','Soft snow stops you on entry. Slide off in any direction.'],
  ['portal','O','Portals keep your direction. Slide out of the other ring.'],
  ['wind','^>v<','Wind turns you in the arrow’s direction, even backwards.']
]
function start(i:number){
  enter('play')
  level=i
  game=new Game(boards[i],mode)
  const next=lessons.find(([key,symbols])=>!progress.tips.includes(key) &&
    [...symbols].some(s=>game.board.tiles.includes(s)))
  tip=next?.[2]??''
  if(next){progress.tips.push(next[0]);progress.save()}
  const arrows=['L','U','D','R'].map(d=>`<button data-action="move" data-dir="${d}" title="${names[d as Dir]}" aria-label="${names[d as Dir]}">${icon('arrow')}</button>`).join('')
  app.innerHTML=`<header>${homeLink()}
      <div class="counter"><span>${game.duel?'Duel':'Solo'}</span> ${num(i)} <small>/ ${boards.length}</small></div>
      <div class="tools">${circle('help','How to Play')}${circle('pause','Pause')}</div>
    </header>
    <section class="stage">
      <div id="left" class="side"></div><div id="right" class="side"></div>
      <div class="frame"><canvas id="board" role="img"></canvas></div>
    </section>
    <div class="under">
      <div id="status" aria-live="polite"></div>
      <div class="controls">
        <div class="arrows">${arrows}</div>
        <div class="actions">${game.duel?'':btn('undo','Undo','undo')+btn('hint','Hint','hint')}${btn('restart','Restart','restart')}</div>
      </div>
      <div id="tip" aria-live="polite"></div>
    </div>`
  rink=new Rink(app.querySelector('canvas')!,game,reduced(),()=>sound('star',progress.muted))
  hud()
}
function hud(gain=0){
  const g=game, b=g.board
  const got=b.stars.filter(p=>!(b.bits[p]&g.state.mask)).length
  const best=progress.record(level)
  const left=document.getElementById('left')!,right=document.getElementById('right')!
  const status=document.getElementById('status')!
  if(g.duel){
    ;[left,right].forEach((node,i)=>{
      node.className='side player p'+i+(i===g.player?' current':'')
      node.innerHTML=`<div class="pennant"><b>P${i+1}</b><strong>${String(g.scores[i]).padStart(2,'0')}<canvas aria-hidden="true"></canvas></strong><span>${i?'Arrows':'WASD'}</span></div>`
      star(fit(node.querySelector('canvas')!,64,64),32,31,27,.07,false)
    })
    status.innerHTML=`Leg ${g.leg} / 2 <em>P${g.player+1}’s turn</em> ${g.left} slide${g.left===1?'':'s'} left`
  }else{
    left.innerHTML=`<div class="stat">${icon('star')}<span>Stars</span><strong>${got} / ${b.stars.length}</strong></div>`
    right.innerHTML=`<div class="stat">${icon('trophy')}<span>Best</span><strong>${best?fmt(best.score):'—'}</strong></div>`
    status.innerHTML=`Slides <b>${g.state.slides}</b> <i></i> Par <b>${b.par}</b> ${g.assisted?'<small>Assisted</small>':''}`
    app.querySelector<HTMLButtonElement>('[data-action=undo]')!.disabled=!g.history.length
  }
  if(gain&&!reduced()){
    const box=g.duel&&g.player===0?right:left
    box.insertAdjacentHTML('beforeend','<div class="pop">+'+gain+'</div>')
  }
  const duelTip=session.attempts.length?sessionLine(g.scores):'Take turns. Every star scores one point.'
  const defaultText=g.duel?duelTip:'Swipe, tap an arrow or use WASD / arrow keys.'
  document.getElementById('tip')!.textContent=rink?.hint?'Hint · Slide '+names[rink.hint].toLowerCase():tip||defaultText
  rink?.canvas.setAttribute('aria-label',`Board ${num(level)}, ${b.n} by ${b.n}. Penguin row ${Math.floor(g.state.pos/b.n)+1}, column ${1+g.state.pos%b.n}. ${b.stars.length-got} stars left.`)
}
function redraw(){
  cancelAnimationFrame(frame)
  if(!rink)return
  const move=rink.animation
  if(rink.paint())frame=requestAnimationFrame(redraw)
  if(move&&!rink.animation)finish(move.steps.filter(s=>s.pickup).length)
}
function finish(gain:number){
  lastUnlock=performance.now()
  if(game.board.tiles[game.state.pos]==='S')sound('snow',progress.muted)
  hud(gain)
  if(game.ended){
    session.record(level,game)
    results()
  }
  else if(pendingPause)pause()
  else if(hover&&rink)rink.preview=hover
  pendingPause=false
}
function commit(d:Dir){
  if(!active()||!rink)return
  drag=undefined
  const from=game.state,player=game.player,steps=game.move(d)
  if(steps){
    sound('slide',progress.muted)
    rink.animate(from,steps,player)
  }else{
    sound('bump',progress.muted)
    rink.bump={dir:d,time:performance.now()}
  }
  redraw()
}
function preview(d?:Dir){
  if(!active()||!rink)return
  rink.preview=d
  redraw()
}
function sessionLine([p1,p2]=[0,0]){
  return `Session · P1 ${fmt(session.totals[0]+p1)}  /  P2 ${fmt(session.totals[1]+p2)}`
}
function scorecard(final=false){
  const [a,b]=session.totals
  const lead=a===b?'Tied':a>b?'P1 leads':'P2 leads'
  const rows=session.attempts.map(({level,p1,p2},i)=>
    `<tr><th scope="row">${i+1}</th><td>${num(level)}</td><td>${p1}</td><td>${p2}</td></tr>`
  ).reverse().join('')
  return `<div class="scorecard">
    ${final?'':`<div class="standing">${icon('trophy')} Session · ${lead}</div>`}
    <div class="history" tabindex="0" role="region" aria-label="Completed matches, newest first">
      <table aria-label="Duel session scores">
        <thead><tr><th>Match</th><th>Board</th><th>P1</th><th>P2</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><th scope="row" colspan="2">Session total</th><td>${fmt(a)}</td><td>${fmt(b)}</td></tr></tfoot>
      </table>
    </div></div>`
}
function endSession(){
  const title=session.winner==='Draw'?'Session tied':session.winner+' the session'
  show('result',title,scorecard(true)+btn('duel','New session','flag','action mint')+btn('home','Home','home'),false)
  session=new DuelSession()
}
function results(){
  const g=game
  if(g.duel){
    const score=`<div class="summary"><b>P1 &nbsp; ${g.scores[0]}</b> <b>${g.scores[1]} &nbsp; P2</b></div>`
    if(g.leg===1)show('handover','Leg 1 complete',score+'<p>Pass to P2. The board resets and both scores carry over.</p>'+btn('leg','Start leg 2','next','action mint')+btn('restart','Restart','restart')+btn('home','Home','home'),false)
    else {
      const next=num((level+1)%boards.length)
      show('result',`Board ${num(level)} · ${g.winner}`,score+scorecard()+
        btn('next','Next level · '+next,'next','action gold')+
        btn('again','Rematch','restart')+btn('boards','Change board','grid')+'<br>'+
        btn('end','End session','trophy')+btn('home','Home','home'),false)
    }
  }else{
    const again=btn('again','Replay','restart','action mint')
    const exit=btn('boards','All boards','grid')+btn('home','Home','home')
    const improved=progress.complete(g)
    const {score,medal}=result(g.board,g.state.slides)
    const next=level<boards.length-1?btn('next','Next board','next','action gold'):''
    const label=g.assisted?'Assisted · No record saved':medal+' medal'+(improved?' · New best':'')
    show('result',next?'Board '+num(level)+' clear!':'Campaign clear!',
      `<div class="points ${medal}">${icon('star')} ${fmt(score)}</div>
       <p>${g.state.slides} slides · Par ${g.board.par}<br>${label}<br>Campaign ${fmt(progress.total)}</p>`+temp()+next+again+exit,false)
  }
}
function pause(){
  if(screen!=='play'||dialog.open)return
  if(rink?.animation){pendingPause=true;return}
  const scores=game.duel && session.attempts.length?scorecard():''
  show('pause','Paused',scores+btn('close','Resume','next','action gold')+btn('restart',game.duel?'Restart match':'Restart','restart','action mint')+
    btn('boards','Boards','grid')+btn('home','Home','home')+'<br>'+btn('help','Help','help')+btn('settings','Settings','settings'))
}
function settings(){
  show('settings','Settings',btn('sound','Sound · '+(progress.muted?'Off':'On'),progress.muted?'muted':'sound','action mint')+
    btn('motion','Reduced motion · '+(reduced()?'On':'Off'),'','action mint')+
    (matchMedia('(prefers-reduced-motion: reduce)').matches?'<p>Your device requests reduced motion.</p>':'')+temp()+btn('close','Done','check'))
}
function help(){
  const explain=[
    'Slide until blocked. Collect every star along the way.',
    'Stop before a rock or the edge of the rink.',
    'Stop on snow. Leave freely on the next turn.',
    'Jump between rings and keep sliding in the same direction.',
    'Follow the wind arrow as soon as you enter.'
  ]
  show('help','How to Play',`
    <p>Swipe the rink, tap a direction or use the keyboard. Hover an arrow or drag to preview.</p>
    ${explain.map((text,i)=>'<div class="lesson"><canvas data-example="'+i+'" aria-hidden="true"></canvas><span>'+text+'</span></div>').join('')}
    <p><b>Solo</b> · WASD or arrows. Aim for par to earn gold. Z undoes. Hints mark a run assisted.</p>
    <p><b>Local Duel</b> · P1 uses WASD, P2 uses arrows. Take turns moving the same penguin. Each player opens one leg. You share twice the board’s par in slides per leg. Collecting the last star ends the leg early. Each star scores one point. The higher total across both legs wins.</p>
    <p>Every completed match counts toward your session, including rematches. Choose End session to see the final winner. Reloading clears Duel scores.</p>
    <p>R restarts · Esc pauses</p>${btn('close','Got it','check','action gold')}`)
  dialog.querySelectorAll('canvas').forEach((canvas,i)=>{
    const c=fit(canvas,144,72)
    const row=['P.*.','P..#','P.S.','POO.','P.^.'][i]
    for(let j=0;j<4;j++)tile(c,18+j*36,53,36,row[j],j)
    if(i===4)tile(c,90,17,36,'.',7)
    if(i===0)star(c,90,52,11)
    penguin(c,18,51,27)
    c.strokeStyle='#153355';c.lineWidth=2.5;c.lineCap='round';c.setLineDash([1,5])
    c.stroke(new Path2D(['M34 53H126','M34 53H90','M34 53H90','M34 53H54M90 53H126','M34 53H90V17'][i]))
    c.beginPath();c.arc([126,90,90,126,90][i],i===4?17:53,6,0,Math.PI*2);c.setLineDash([]);c.stroke()
  })
}
function back(){
  if(modal==='result'||modal==='handover')return
  const target=parentModal
  parentModal=''
  close()
  if(target==='pause')pause()
  if(target==='handover')results()
  if(active())redraw()
}
function hint(){
  if(!rink)return
  const next=shortest(game.board,game.state)
  if(!next){show('stuck','No route left','<p>Undo a slide or restart this board to try again.</p>'+btn('close','Got it','check'));return}
  game.assisted=true
  rink.hint=next.dir
  hud();redraw()
}
function act(action:string,el?:HTMLElement){
  if(rink?.animation){
    if(action==='pause')pendingPause=true
    return
  }
  switch(action){
    case 'home': home();break
    case 'solo': case 'duel': select(action);break
    case 'boards': select(mode);break
    case 'level': start(Number(el!.dataset.index));break
    case 'continue': start(mode==='solo'?progress.unlocked:2);break
    case 'next': start((level+1)%boards.length);break
    case 'scores': show('scores','Session scores',scorecard()+btn('close','Choose board','grid','action mint')+btn('end','End session','trophy'));break
    case 'end': endSession();break
    case 'again': start(level);break
    case 'leg': close();game.nextLeg();rink!.face=1;hud();redraw();break
    case 'move': commit(el!.dataset.dir as Dir);break
    case 'undo':
      if(active()&&!game.duel){game.undo();rink!.hint=undefined;rink!.trail=[];hud();redraw()}
      break
    case 'hint':
      if(game.assisted)hint()
      else show('hint','Use a hint?', '<p>This marks the whole attempt as assisted, even after undo. You can still unlock the next board, but this score won’t count toward records.</p>'+btn('assist','Show next move','hint','action gold')+btn('close','Cancel'))
      break
    case 'assist':close();hint();break
    case 'restart':
      if(game.duel){
        parentModal=modal
        show('restart','Restart match?','<p>This board starts over from leg 1. Completed matches keep their scores.</p>'+btn('again','Restart match','restart','action gold')+btn('close','Cancel'))
      }else start(level)
      break
    case 'pause':pause();break
    case 'close':back();break
    case 'help':parentModal=modal;help();break
    case 'settings':parentModal=modal;settings();break
    case 'sound':
      progress.muted=!progress.muted;progress.save()
      if(dialog.open)settings()
      else el!.outerHTML=audioButton()
      break
    case 'motion':
      progress.reduced=!progress.reduced;progress.save()
      if(rink)rink.reduced=reduced()
      settings();break
  }
}
const target=(e:Event)=>(e.target as HTMLElement).closest<HTMLElement>('button')
document.addEventListener('click',e=>{
  const el=target(e)
  if(!el||el.matches(':disabled')||(dialog.open&&!dialog.contains(el)))return
  if(el.dataset.dir && (e.timeStamp<lastUnlock || (e.detail&&blockedTap)))return
  act(el.dataset.action!,el)
})
dialog.addEventListener('cancel',e=>{e.preventDefault();back()})
const keys=['w','d','s','a','arrowup','arrowright','arrowdown','arrowleft']
window.addEventListener('keydown',e=>{
  if(e.repeat){if(['Enter',' '].includes(e.key))e.preventDefault();return}
  if(e.metaKey||e.ctrlKey||e.altKey||dialog.open)return
  if(screen!=='play'){
    if(e.key==='Escape'&&screen==='select')home()
    return
  }
  const k=e.key.toLowerCase(),i=keys.indexOf(k)
  if(i>=0){
    e.preventDefault()
    if(e.timeStamp>=lastUnlock&&(!game.duel||Math.floor(i/4)===game.player))commit(dirs[i%4])
  }else if(k==='escape'){e.preventDefault();pause()}
  else if(k==='r')act('restart')
  else if(k==='z')act('undo')
})
let blockedTap=false
app.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  blockedTap=!active()
  if(!active()||e.target!==rink?.canvas)return
  rink!.canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,id:e.pointerId}
})
function direction(e:PointerEvent){
  if(!drag)return
  const x=e.clientX-drag.x,y=e.clientY-drag.y
  if(Math.max(Math.abs(x),Math.abs(y))<16)return
  return Math.abs(x)>Math.abs(y)?x>0?'R':'L':y>0?'D':'U'
}
app.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return
  const d=direction(e)
  if(d!==drag.dir)preview(drag.dir=d)
})
app.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId)return
  const d=direction(e)
  drag=undefined
  preview()
  if(d)commit(d)
})
app.addEventListener('pointercancel',()=>{drag=undefined;preview()})
app.addEventListener('pointerover',e=>{
  const d=target(e)?.dataset.dir
  if(d&&e.pointerType==='mouse')preview(hover=d as Dir)
})
app.addEventListener('pointerout',e=>{
  if(hover&&target(e)?.dataset.dir){hover=undefined;preview()}
})
window.addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('resize',()=>{
  landscape(sea,screen==='play')
  if(rink){
    const move=rink.animation
    rink.resize()
    if(move&&!rink.animation)finish(move.steps.filter(e=>e.pickup).length)
  }
})
landscape(sea)
home()

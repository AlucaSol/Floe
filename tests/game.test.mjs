import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../src/boards.json' with {type:'json'}
import cases from './original.json' with {type:'json'}
import {parseBoard, DuelSession, Game, slide, shortest, result, budget} from '../src/game.ts'
import {Progress} from '../src/save.ts'
const boards=data.map(parseBoard)
const make=(...rows)=>parseBoard({rows,par:1})
const play=(g,path)=>{for(const d of path) assert.ok(g.move(d),d)}
assert.equal(boards.length,cases.length)
cases.forEach(([rows,path],i)=>test('Board '+(i+1)+' clears optimally',()=>{
  assert.deepEqual(data[i].rows,rows)
  const g=new Game(boards[i],'solo')
  play(g,path)
  assert.equal(g.state.mask,0)
  assert.equal(g.state.slides,g.board.par)
  assert.equal(shortest(g.board,g.board.start).length,path.length)
}))
test('validation',()=>{
  for (const r of [['P*','.'],['P*','..','..'],['P?','.*'],['..','.*'],['PP','.*'],['P.','..'],['PO','.*']])
    assert.throws(()=>make(...r))
})
test('block, no wrapping, multi-star and rock',()=>{
  const b=make('P**#','....','....','....')
  for(const d of 'UL') assert.equal(slide(b,b.start,d).state,b.start)
  const s=slide(b,b.start,'R')
  assert.deepEqual(s.state,{pos:2,mask:0,slides:1})
  assert.equal(slide(b,s.state,'R').valid,false)
})
test('snow stops on every entry',()=>{
  const g=new Game(make('PS*','...','...'),'solo')
  for(const pos of [1,0,1,2]) {play(g,pos?'R':'L');assert.equal(g.state.pos,pos)}
})
test('portals keep direction and can be resting points',()=>{
  const b=make('PO.','O.*','...')
  assert.deepEqual(slide(b,b.start,'R').events.map(e=>e.pos),[1,3,4,5])
  const g=new Game(make('PO.','*O#','...'),'solo')
  play(g,'R');assert.equal(g.state.pos,4)
  play(g,'L');assert.equal(g.state.pos,3)
})
test('wind reverses once, rollback on return and cycle',()=>{
  const b=make('.P*<','....','....','....')
  const s=slide(b,b.start,'R')
  assert.equal(s.state.pos,0)
  assert.equal(s.events.filter(e=>e.pickup).length,1)
  for(const board of [make('P*<','...','...'),make('P>*<','....','....','....')])
    assert.deepEqual(slide(board,board.start,'R'),{valid:false,state:board.start,events:[]})
})
test('off-route hint, dead end, undo and scoring',()=>{
  const g=new Game(boards[2],'solo')
  play(g,'RL')
  assert.deepEqual(shortest(g.board,g.state),{dir:'R',length:2})
  g.undo();g.undo();assert.deepEqual(g.state,g.board.start)
  play(g,'LRU')
  assert.deepEqual(result(g.board,g.state.slides),{score:1600,medal:'Gold'})
  assert.equal(result(g.board,5).medal,'Silver')
  assert.deepEqual(result(g.board,100),{score:100,medal:'Bronze'})
  const trap=make('P..','.*.','...')
  assert.equal(shortest(trap,trap.start),null)
})
test('assistance survives undo, only better clean records persist',()=>{
  let raw
  const load=()=>new Progress(boards,()=>({getItem:()=>raw,setItem:(k,v)=>raw=v}))
  const p=load(),g=new Game(boards[0],'solo')
  g.assisted=true
  play(g,'R');g.undo();play(g,'RU');p.complete(g)
  assert.equal(load().unlocked,1);assert.equal(load().total,0)
  for(const [path,assisted,score] of [['RLRU',false,1100],['RU',true,1100],['RU',false,1200],['RLRU',false,1200]]){
    const game=new Game(boards[0],'solo')
    play(game,path);game.assisted=assisted;p.complete(game)
    assert.equal(load().total,score)
  }
  const mem=new Progress(boards,()=>{throw Error()})
  mem.complete(g);assert.equal(mem.unlocked,1)
})
test('Duel gives both players a shared limit of twice par on every board',()=>{
  for(const board of boards) assert.equal(budget(board),2*board.par)
})
test('03 early finish, invalid inputs, swapped opener, tie and no solo progress',()=>{
  const g=new Game(boards[2],'duel')
  assert.equal(g.left,6)
  play(g,'L');assert.deepEqual(g.scores,[1,0])
  g.move('L');g.undo();assert.equal(g.player,1);assert.equal(g.left,5)
  play(g,'R');assert.deepEqual(g.scores,[1,2])
  play(g,'U');assert.deepEqual(g.scores,[4,2]);assert.ok(g.ended)
  assert.equal(g.move('D'),undefined)
  g.nextLeg();assert.equal(g.player,1);assert.equal(g.state,g.board.start)
  play(g,'LRU');assert.deepEqual(g.scores,[6,6]);assert.equal(g.winner,'Draw')
  const p=new Progress([g.board],()=>{throw Error()});p.complete(g);assert.ok(!p.cleared[0])
})
test('03 zero-point turns, fresh budget in leg two, and a hard stop with stars left',()=>{
  const g=new Game(boards[2],'duel')
  play(g,'RLR');assert.equal(g.player,1);assert.equal(g.left,3);assert.deepEqual(g.scores,[2,1])
  play(g,'U');assert.equal(g.left,2);assert.deepEqual(g.scores,[2,4])
  g.nextLeg();assert.equal(g.left,6)
  play(g,'LRLRL');assert.equal(g.left,1);assert.equal(g.ended,false)
  play(g,'R');assert.equal(g.left,0)
  assert.ok(g.state.mask && g.ended);assert.deepEqual(g.scores,[4,5]);assert.equal(g.winner,'P2 wins')
  assert.equal(g.move('U'),undefined)
})
test('03 a tactical detour can still score on the sixth and final slide',()=>{
  const g=new Game(boards[2],'duel')
  play(g,'RLRLRU')
  assert.equal(g.left,0)
  assert.equal(g.state.mask,0)
  assert.deepEqual(g.scores,[2,4])
})
test('Duel session counts each completed match once, including rematches',()=>{
  const session=new DuelSession()
  const first=new Game(boards[2],'duel')
  play(first,'LRU')
  session.record(2,first)
  first.nextLeg()
  play(first,'R')
  session.record(2,first)
  assert.deepEqual(session.attempts,[])
  play(first,'LRU')
  session.record(2,first)
  session.record(2,first)
  assert.deepEqual(session.totals,[8,4])
  assert.equal(session.winner,'P1 wins')

  const next=new Game(boards[3],'duel')
  play(next,'URDL')
  next.nextLeg()
  play(next,'URDL')
  session.record(3,next)
  assert.deepEqual(session.totals,[12,8])
  const rematch=new Game(boards[2],'duel')
  play(rematch,'RLRU')
  rematch.nextLeg()
  play(rematch,'LRU')
  session.record(2,rematch)
  assert.deepEqual(session.attempts,[
    {level:2,p1:8,p2:4},
    {level:3,p1:4,p2:4},
    {level:2,p1:4,p2:8}
  ])
  assert.deepEqual(session.totals,[16,16])
  assert.equal(session.winner,'Draw')
})
test('Duel sessions start fresh and ignore Solo and abandoned matches',()=>{
  const session=new DuelSession()
  const solo=new Game(boards[0],'solo')
  play(solo,'RU')
  session.record(0,solo)
  const unfinished=new Game(boards[0],'duel')
  play(unfinished,'R')
  session.record(0,unfinished)
  assert.deepEqual(session.attempts,[])
  assert.deepEqual(session.totals,[0,0])
  const game=new Game(boards[2],'duel')
  play(game,'RLRU')
  game.nextLeg()
  play(game,'LRU')
  session.record(2,game)
  assert.equal(session.winner,'P2 wins')
  assert.deepEqual(new DuelSession().totals,[0,0])
})

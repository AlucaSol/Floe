export const dirs = ['U','R','D','L'] as const
export type Dir = typeof dirs[number]
export type State = { pos: number, mask: number, slides: number }
export type Step = { pos: number, jump?: boolean, pickup?: number }
export type Slide = { state: State, events: Step[], valid: boolean }

export function parseBoard({rows, par}: {rows: string[], par: number}) {
  const n = rows.length, tiles = rows.join('')
  const locations = (symbol: string) => [...tiles].flatMap((c,i) => c === symbol ? [i] : [])
  const starts = locations('P'), stars = locations('*'), portals = locations('O')
  if (!n || rows.some(row => row.length !== n || /[^P.*#SO^>v<]/.test(row)) ||
      starts.length !== 1 || !stars.length || stars.length > 30 ||
      ![0,2].includes(portals.length) || !Number.isInteger(par) || par < 1)
    throw Error('Invalid board')
  const bits = Array<number>(n*n).fill(0)
  stars.forEach((p,i) => bits[p] = 1 << i)
  const start = {pos: starts[0], mask: (1 << stars.length) - 1, slides: 0}
  return { n, tiles, stars, bits, portals, par, start }
}
export type Board = ReturnType<typeof parseBoard>

export function slide(b: Board, state: State, direction: Dir): Slide {
  const invalid = { valid: false, state, events: [] }
  const events: Step[] = [], entered = new Set<number>()
  let {pos, mask} = state
  let dir = dirs.indexOf(direction)
  const {n,tiles,bits,portals} = b
  while (true) {
    const x = pos % n + [0,1,0,-1][dir]
    const y = Math.floor(pos / n) + [-1,0,1,0][dir]
    const next = y*n + x
    if (x < 0 || x >= n || y < 0 || y >= n || tiles[next] === '#') break
    const key = next * 4 + dir
    if (entered.has(key)) return invalid
    entered.add(key)
    pos = next
    const tile = tiles[pos]
    events.push({ pos, pickup: mask & bits[pos] })
    mask &= ~bits[pos]
    if (tile === 'S') break
    if (tile === 'O') {
      pos = portals[0] === pos ? portals[1] : portals[0]
      events.push({pos, jump: true})
    }
    const wind = '^>v<'.indexOf(tile)
    if (wind >= 0) dir = wind
  }
  if (pos === state.pos) return invalid
  return {state: {pos,mask,slides:state.slides+1}, events, valid:true}
}

// FIFO traversal only carries the initial direction, never a reference route.
export function shortest(b: Board, from: State) {
  const key = (s:State) => s.mask*b.tiles.length + s.pos
  const visited = new Set([key(from)])
  const queue: { state:State, first?:Dir }[] = [{state:from}]
  for (let i=0; i<queue.length; i++) {
    const {state, first} = queue[i]
    for (const dir of dirs) {
      const next = slide(b,state,dir).state
      if (visited.has(key(next))) continue
      if (!next.mask) return {dir:first ?? dir, length:next.slides-from.slides}
      visited.add(key(next))
      queue.push({state:next, first:first ?? dir})
    }
  }
  return null
}

export function result(b:Board, slides:number) {
  const extra = slides - b.par
  return {
    score: Math.max(100,1000 + b.stars.length*100 - extra*50),
    medal: extra <= 0 ? 'Gold' : extra <= 2 ? 'Silver' : 'Bronze'
  }
}
export type Mode = 'solo'|'duel'
export const budget = (b: Board) => 2 * b.par

type Scores = [number,number]
function winner([a,b]:Scores) {
  return a===b ? 'Draw' : a>b ? 'P1 wins' : 'P2 wins'
}

export class Game {
  board: Board
  mode: Mode
  state: State
  history: State[] = []
  assisted = false
  scores: Scores = [0,0]
  leg = 1
  constructor(board:Board, mode:Mode) {
    this.board = board
    this.state = board.start
    this.mode = mode
  }
  get duel() { return this.mode === 'duel' }
  get player() { return this.duel ? (this.leg-1+this.state.slides)%2 : 0 }
  get left() { return budget(this.board) - this.state.slides }
  get ended() { return !this.state.mask || (this.duel && !this.left) }
  get winner() { return winner(this.scores) }
  move(dir:Dir) {
    if (this.ended) return
    const move = slide(this.board,this.state,dir)
    if (!move.valid) return
    if (this.duel) this.scores[this.player] += move.events.filter(e=>e.pickup).length
    else this.history.push(this.state)
    this.state = move.state
    return move.events
  }
  undo() {
    if (!this.duel) this.state = this.history.pop() ?? this.state
  }
  nextLeg() {
    if (!this.duel || !this.ended || this.leg!==1) return
    this.leg = 2
    this.state = this.board.start
  }
}

// A rematch is a fresh Game, even when it uses the same board.
export class DuelSession {
  attempts: {level:number, p1:number, p2:number}[] = []
  totals: Scores = [0,0]
  #counted = new WeakSet<Game>()

  record(level:number, game:Game) {
    if (!game.duel || game.leg!==2 || !game.ended || this.#counted.has(game)) return
    this.#counted.add(game)
    const [p1,p2] = game.scores
    this.attempts.push({level,p1,p2})
    this.totals[0] += p1
    this.totals[1] += p2
  }

  get winner() { return winner(this.totals) }
}

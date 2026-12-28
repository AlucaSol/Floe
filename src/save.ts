import { type Board, type Game, result } from './game.ts'
export const storageKey = 'floe-v1'

export class Progress {
  unlocked = 0
  cleared: boolean[] = []
  best: number[] = [] // slides
  tips: string[] = []
  muted = false
  reduced = false
  temporary = false
  #storage?: Pick<Storage,'getItem'|'setItem'>
  #boards: Board[]
  constructor(boards:Board[], getStorage:()=>Pick<Storage,'getItem'|'setItem'> = ()=>window.localStorage) {
    this.#boards = boards
    try {
      this.#storage = getStorage()
      const data = JSON.parse(this.#storage.getItem(storageKey) ?? '{}')
      this.muted = data?.muted === true
      this.reduced = data?.reduced === true
      this.tips = Array.isArray(data?.tips) ? data.tips.filter((t:unknown)=>typeof t==='string') : []
      boards.forEach((board,i) => {
        if (i>this.unlocked || data?.cleared?.[i] !== true) return
        this.cleared[i] = true
        this.unlocked = Math.min(boards.length-1,i+1)
        const best = data?.best?.[i]
        if (Number.isSafeInteger(best) && best>=board.par) this.best[i]=best
      })
    } catch { this.temporary = !this.#storage }
  }
  save() {
    try {
      this.#storage?.setItem(storageKey, JSON.stringify(this))
    } catch { this.temporary = true }
  }
  complete(g:Game) {
    const i = this.#boards.indexOf(g.board)
    if (i<0 || i>this.unlocked || g.duel || !g.ended) return false
    this.cleared[i] = true
    this.unlocked = Math.min(this.#boards.length-1,Math.max(this.unlocked,i+1))
    const improved = !g.assisted && (!this.best[i] ||
      result(g.board,g.state.slides).score > result(g.board,this.best[i]).score)
    if (improved) this.best[i] = g.state.slides
    this.save()
    return improved
  }
  record(i:number) { return this.best[i] ? result(this.#boards[i],this.best[i]) : null }
  get total() { return this.#boards.reduce((sum,_,i)=>sum+(this.record(i)?.score ?? 0),0) }
}

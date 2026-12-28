let audio:AudioContext|undefined
export function sound(effect:'star'|'slide'|'bump'|'snow',mute:boolean){
  if(mute || !window.AudioContext)return
  try {
    const ac=audio??=new AudioContext()
    if(ac.state==='suspended')void ac.resume()
    const now=ac.currentTime, gain=ac.createGain()
    const len=effect==='star'?.18:effect==='slide'?.24:.105
    gain.gain.setValueAtTime(.0001,now)
    gain.gain.exponentialRampToValueAtTime(effect==='star'?.067:.13,now+.012)
    gain.gain.exponentialRampToValueAtTime(.0001,now+len)
    gain.connect(ac.destination)
    if(effect==='slide'||effect==='snow'){
      const noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*len),ac.sampleRate)
      const samples=noise.getChannelData(0)
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
      const source=ac.createBufferSource(),filter=ac.createBiquadFilter()
      source.buffer=noise;filter.type='bandpass'
      filter.frequency.value=effect==='snow'?670:3200
      filter.frequency.linearRampToValueAtTime(1100,now+len)
      source.connect(filter).connect(gain);source.start()
    }else{
      const osc=ac.createOscillator()
      osc.frequency.value=effect==='star'?950:139
      osc.frequency.exponentialRampToValueAtTime(effect==='star'?1630:62,now+.07)
      osc.connect(gain);osc.start();osc.stop(now+len)
    }
  }catch { /* Audio can be unavailable even when the constructor exists. */ }
}

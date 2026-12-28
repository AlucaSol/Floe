const icons:Record<string,string>={
  solo:'M17 7a5 5 0 1 1-10 0a5 5 0 1 1 10 0 M3 20q0-6 9-6t9 6q0 2-2 2H5q-2 0-2-2',
  duel:'M12 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0 M1 19q0-5 7-5t7 5q0 2-2 2H3q-2 0-2-2 M14 5a4 4 0 1 1 1 6q1-3-1-6 M14 14Q23 12 23 19Q23 21 21 21H17Q18 17 14 14',
  next:'M9 5L16 12L9 19',
  settings:'M10 2h4l.7 2.5 2.2 1.2 2.5-.6 2 3.6-1.8 1.9v2.8l1.8 1.9-2 3.6-2.5-.6-2.2 1.2L14 22h-4l-.7-2.5-2.2-1.2-2.5.6-2-3.6 1.8-1.9v-2.8L2.6 8.7l2-3.6 2.5.6 2.2-1.2z M15.5 12a3.5 3.5 0 1 1-7 0a3.5 3.5 0 0 1 7 0',
  help:'M22 12a10 10 0 1 1-20 0a10 10 0 0 1 20 0 M9 9a3 3 0 1 1 4.8 2.4Q12 12.5 12 14 M12 17h.01',
  home:'M2 11L12 3L22 11 M5 10v11h5v-7h4v7h5V10',
  back:'M20 12H4l7-7 M4 12l7 7',
  undo:'M9 5L3 11l6 6 M3 11h12q6 0 6 5q0 5-6 5',
  hint:'M9 17Q9 15 7 13a7 7 0 1 1 10 0q-2 2-2 4z M10 21h4',
  restart:'M4 10a8.5 8.5 0 1 1 1 7 M4 4v6h6',
  pause:'M5 4h5v16H5z M14 4h5v16h-5z',
  close:'M6 6l12 12 M6 18L18 6',
  arrow:'M12 20V4 M5 11l7-7 7 7',
  lock:'M6 10h12v11H6z M8 10V7a4 4 0 0 1 8 0v3',
  sound:'M3 9h4l5-5v16l-5-5H3z M16 9q3 3 0 6 M19 6q6 6 0 12',
  muted:'M3 9h4l5-5v16l-5-5H3z M16 10l5 5m0-5-5 5',
  star:'M12 2l3.2 6.5 7 1-5 5 1.1 7L12 18l-6.3 3.5 1.1-7-5-5 7-1Z',
  trophy:'M6 3h12v5q0 7-6 7T6 8Z M6 5H2Q2 12 7 12 M18 5h4q0 7-5 7 M12 15v5 M7 21h10',
  flag:'M5 22V3Q9 1 13 4T21 4v10q-4 2-8 0t-8-1',
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  check:'M4 13L9 18L20 6',
}
export function icon(name:string) {
  const filled=['star','solo','duel','pause'].includes(name)
  return `<svg aria-hidden="true" class="i ${name}" viewBox="0 0 24 24" fill="${filled?'currentColor':'none'}" stroke="currentColor" stroke-width="${filled?.7:name==='arrow'||name==='next'?3.4:2.3}" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`
}

export const logo=`<svg class="logo" aria-label="FLOE" role="img" viewBox="0 0 480 161">
<defs>
<path id="letters" fill-rule="evenodd" d="M8 104V12Q8 2 18 2H101Q108 2 106 12L102 28Q101 33 94 33H49V49H89Q95 49 94 55L91 72Q90 78 83 78H49V104Q49 113 40 113H17Q8 113 8 104Z
M115 11Q115 1 125 1H147Q156 1 156 9V80H197Q204 80 203 87L200 106Q199 113 191 113H124Q115 113 115 104Z
M268 -2C350 -2 345 117 266 117C183 117 187 -2 268 -2Z M267 30C239 30 239 85 266 85C292 85 295 30 267 30Z
M336 12Q336 2 345 2H429Q437 2 435 11L432 26Q431 32 425 32H376V45H417Q424 45 423 51L421 65Q420 70 413 70H376V84H427Q434 84 433 91L430 106Q429 113 421 113H345Q336 113 336 104Z"/>
</defs>
<g transform="translate(34 28) rotate(-3 215 50) skewX(-9)">
<use href="#letters" y="12" fill="#082047" stroke="#082047" stroke-width="14" stroke-linejoin="round"/>
<use href="#letters" y="9" fill="#3599c3" stroke="#3599c3" stroke-width="3"/>
<use href="#letters" y="5" fill="#8addf5" stroke="#8addf5" stroke-width="3"/>
<use href="#letters" fill="#fff9df" stroke="#fff9df" stroke-width="3"/>
<path fill="white" d="M13 25V14Q13 6 21 6H97L25 12Z M121 30V12Q121 6 128 6H146L130 11Z M220 35Q235 2 271 4Q239 10 220 35 M342 30V14Q342 7 350 7H425L353 12Z"/>
</g>
<path fill="#fffad9" d="M459 3Q459 21 475 23Q459 24 457 42Q456 24 443 23Q457 21 459 3 M10 84Q11 96 21 97Q11 98 10 109Q9 98 0 97Q9 96 10 84"/>
</svg>`

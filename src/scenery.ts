// Separate planes for the distant river illustration and the nearby cart.
// The skyline uses deterministic geometry, so resizing never re-rolls the city.
const skyline = Array.from({ length: 62 }, (_, i) => {
  const x = i * 24,
    h = 11 + ((7 * i) % 19) + (i % 9 === 0 ? 38 : i % 5 === 0 ? 18 : 0)
  return '<path d="M' + x + ' 630v-' + h + 'h6v-4h12v4h4v' + h + 'Z"/>'
}).join('')
const ribs = Array.from({ length: 65 }, (_, i) => {
  const x = i * 11,
    y = 33 * (1 - Math.cos(((x - 32) * Math.PI) / 161)) * 0.5
  return '<path d="M' + x + ' 0v-' + y + '"/>'
}).join('')
const water = Array.from({ length: 82 }, (_, i) => {
  const x = ((i * 71) % 1470) - 30,
    y = 643 + ((i * i) % 76),
    w = ((i * 7) % 94) + 10
  return (
    '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + ((i % 3) + 1) + '" rx="2"/>'
  )
}).join('')
export function scenery() {
  const river = document.querySelector<HTMLElement>('#scenery')!
  river.innerHTML = `<svg viewBox="0 0 1440 860" preserveAspectRatio="none">
 <defs>
   <linearGradient id="reflection" x2="0" y2="1"><stop stop-color="#f5cc94"/><stop offset="1" stop-color="#fff0d3" stop-opacity="0"/></linearGradient>
   <linearGradient id="ember"><stop stop-color="#e33814"/><stop offset=".55" stop-color="#ff831b"/><stop offset="1" stop-color="#ffda54"/></linearGradient>
   <linearGradient id="sunrise" x2="0" y2="1"><stop stop-color="#ff9854"/><stop offset="1" stop-color="#fed197"/></linearGradient>
   <mask id="coast"><rect width="1440" height="860" fill="white"/><ellipse cx="357" cy="515" rx="301" ry="375" fill="url(#fade)"/></mask>
   <radialGradient id="fade"><stop/><stop offset=".47" stop-opacity=".88"/><stop offset="1" stop-opacity="0"/></radialGradient>
   <path id="bird" d="M0 0Q10 -3 16 4Q19 -5 34 -7Q24 -4 17 9Q9 2 0 0Z"/>
   <path id="cloud" d="M0 0q12 -7 28 -5c-2 -7 13 -19 35 -16q22 -43 71 -26c15 5 23 14 27 25q29 -9 48 15l44 5q-47 9 -253 2Z"/>
   <g id="tower"><path d="M0 0v-70h3v-10h5v-4h6v-15h2v15h7v4h4v10h4V0"/><path stroke="#fff5d9" stroke-width="2.5" d="M4 -56v48m7 -48v48m7 -48v48m7 -48v48"/></g>
 </defs>
 <g class="sunrise" opacity=".42">
   <circle cx="1110" cy="375" r="268" fill="url(#sunrise)"/>
   <g class="cloud-bank" fill="#fff9ea">
     <use href="#cloud" transform="translate(1217 282) scale(1.4 .85)"/>
     <use href="#cloud" transform="translate(587 338) scale(1.25 .73)"/>
     <use href="#cloud" transform="translate(-87 272)"/>
   </g>
 </g>
 <g class="flock" fill="#ae6439" opacity=".7">
  <use href="#bird" transform="translate(637 194) rotate(-9)"/>
  <use href="#bird" transform="translate(684 163) scale(.67) rotate(12)"/>
  <use href="#bird" transform="translate(663 220) scale(.51) rotate(17)"/>
 </g>
 <g class="coast" mask="url(#coast)">
  <g opacity=".5">
   <path fill="#f4cf9e" d="M0 454Q28 469 38 492Q48 502 67 497L117 539L134 537L181 569Q235 603 311 576L541 550L613 506L636 512L692 462L732 471L822 393L1085 552L1324 427L1385 411L1440 355V648H0Z"/>
   <path fill="#f0bd84" d="M0 496L38 503Q85 550 154 572T210 606L324 625L512 594L603 532L627 532L651 513L673 524L781 470L1100 613L1299 509L1440 434V640H0Z"/>
   <g fill="#dc9b65">${skyline}<use href="#tower" x="38" y="624"/><use href="#tower" x="556" y="631"/><use href="#tower" x="1385" y="630"/></g>
  </g>
  <rect x="0" y="631" width="1440" height="143" fill="url(#reflection)" opacity=".78"/>
  <g class="glints" fill="#fffae1" opacity=".94">${water}</g>
  <g class="boat">
    <path fill="#fff7e6" d="M151 678h127l-43 4h-103Z"/>
    <path fill="#8e4327" d="M148 664q39 6 88-2l-16 13h-59Z"/>
    <path fill="#fff8dd" stroke="#9c4e2b" stroke-width="2" d="M167 665v-14h42l10 14Z"/>
    <path fill="#c1381f" d="M161 652h55l-9-6h-36Z"/>
    <path stroke="#117773" stroke-width="6" stroke-dasharray="7 4" d="M172 658h36"/>
  </g>
  <g class="bridge" transform="translate(55 627)" stroke="#cc722b" fill="#cc722b" opacity=".63">
   <path fill="none" stroke="#cc722b" stroke-width="4" d="M-200 1H0"/>
   <path d="M0 -1H801v5H0Z"/>
   <path d="M50 0v17h7V3L68 0M272 0l11 4v13h7V0M421 0l11 4v13h7V0M607 0l11 4v13h7V0"/>
   <path d="M79 -21Q143 -63 211 -35 T349 -13 T501 -38 T681 -4 L741 -14" fill="none" stroke-width="9"/>
   <g stroke-width="2" opacity=".77">${ribs}</g>
   <path fill="none" stroke="#ffcf67" stroke-width="3" d="M79-21Q143-63 211-35T349-13T501-38T681-4L741-14"/>
   <g transform="translate(55 -29)" stroke-linejoin="round">
     <g class="flame" stroke="none">
       <path fill="url(#ember)" d="M3 0C-22-7-30-37-68-33L-56-26Q-90-23-115-53Q-119-29-99-18Q-120-18-132-29Q-118 3-74-5L-84 0Q-46 11-23 4Q-9 1 3 0Z"/>
       <path fill="#ffe65c" d="M3 0Q-17-3-49-22L-42-13Q-70-19-92-29Q-78-11-61-9L-70-6Q-39 1 3 0Z"/>
       <path fill="#fff9cb" d="M3 0Q-18-6-35-13L-30-7L-54-8Q-25 0 3 0Z"/>
       <path fill="#ff9b28" d="M-93-42l-21-17 10 14ZM-128-37l-9-9 2 7ZM-87-35l-6-9 10 9Z"/>
     </g>
     <path fill="#ffba37" stroke="#a45220" stroke-width="1.6" d="M30 10L7 9-4 4 12 4 15 1-6-3-10-10-1-9 5-15 15-14 5-27 26-16 36-24 35-14 52-12 37-5 47 0 31 2Z"/>
     <path d="M1-7L10-8 13-5 4-5ZM21-12L33-10 24-7Z" fill="#703218" stroke="none"/>
     <circle cx="16" cy="-9" r="3.4" fill="#fff7cf"/><circle cx="15" cy="-9" r="1.7" fill="#4e2a17" stroke="none"/>
   </g>
   <g class="traffic" stroke="none"><path fill="#13665b" d="M110 -3v-9h23l6 9Z"/><path fill="#fffaeb" d="M116-10h13v4h-13z"/></g>
  </g>
 </g>
 </svg>`
  const paper = document.createElement('canvas')
  paper.width = paper.height = 192
  const ctx = paper.getContext('2d')!,
    pixels = ctx.createImageData(192, 192)
  for (let j = 0; j < pixels.data.length; j += 4) {
    let n = 255 * Math.random()
    pixels.data.set([n, n, n, 255], j)
  }
  ctx.putImageData(pixels, 0, 0)
  document.querySelector<HTMLElement>('#paper')!.style.backgroundImage =
    'url(' + paper.toDataURL() + ')'
  return river
}

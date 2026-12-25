export const drinks = [
  {
    id: 'den',
    name: 'Đen đá',
    note: 'Đắng giòn, thơm mùi hạt rang. Để đá tan một chút, vị ngọt mới hiện ra.',
    recipe: 'Pha phin · Rót lên đá · Khuấy nhẹ',
    color: '#481e10',
    base: '#361406',
    layer: 0,
    shot: 'black',
  },
  {
    id: 'sua',
    name: 'Sữa đá',
    note: 'Đậm vị cà phê, ngọt bùi ở đáy ly. Khuấy từ dưới lên cho sữa tan đều.',
    recipe: 'Lót sữa đặc · Pha phin · Thêm đá',
    color: '#934425',
    base: '#ffda91',
    layer: 14,
    shot: 'milk',
  },
  {
    id: 'bac',
    name: 'Bạc xỉu',
    note: 'Sữa là chính, cà phê chỉ điểm hương. Nhấp một ngụm thấy béo dịu, ít đắng.',
    recipe: 'Hai lớp sữa · Một ít cà phê · Khuấy lạnh',
    color: '#b76632',
    base: '#fff0c3',
    layer: 39,
    shot: 'latte',
  },
  {
    id: 'muoi',
    name: 'Cà phê muối',
    note: 'Kem mằn mặn ôm lấy vị đắng. Thử nhấp qua lớp kem trước khi khuấy.',
    recipe: 'Lót sữa · Pha phin · Phủ kem muối',
    color: '#713417',
    base: '#f0ad62',
    layer: 9,
    shot: 'salt',
  },
]
export type Drink = (typeof drinks)[number]

// Layered enamel-print glasses, using only the menu's own palette.
export function illustration(drink: (typeof drinks)[number]) {
  const { color, base, layer, id } = drink
  const y = 87 - layer
  return `<svg viewBox="0 0 90 106" aria-hidden="true">
    <ellipse cx="45" cy="96" rx="35" ry="5" fill="#91481c" opacity=".17"/>
    <path d="M13 30L21 89Q45 100 69 89L77 30" fill="#ffeabf" stroke="#76351b" stroke-width="2"/>
    <path d="M17 34L24 87Q45 95 66 87L73 34Z" fill="${color}"/>
    <path d="M${24 - layer / 8} ${y}q21 6 ${42 + layer / 4} 0L66 87Q45 95 24 87Z" fill="${base}"/>
    <ellipse cx="45" cy="32" rx="30" ry="8" fill="${color}"/>
    <path d="M51 31L65 5" stroke="#a52515" stroke-width="5" stroke-linecap="round"/>
    <g fill="#ffc570" stroke="#ffe4a6" stroke-width="2"><rect x="24" y="21" width="15" height="14" rx="4" transform="rotate(-15 31 28)"/><rect x="46" y="24" width="17" height="12" rx="4" transform="rotate(18 55 30)"/></g>
    ${id === 'muoi' ? '<path fill="#fff9e7" stroke="#c68949" d="M15 29q4-11 16-10 15-13 28 0 14 0 16 10v8q-13 8-23 3t-17 1q-9 6-20-4Z"/>' : ''}
    <ellipse cx="45" cy="30" rx="32" ry="10" fill="none" stroke="#803a1d" stroke-width="2"/>
    <path d="M22 41l4 31M68 43l-3 22" stroke="#fff4cb" stroke-width="3" stroke-linecap="round" opacity=".78"/>
    <path d="M34 56q0-9 5-8t5 3h3q5-7 9 0 7 16-11 16-13 0-11-11Z" fill="#fff3cf" stroke="#864324"/><path d="M39 54v2m12-2v2m-10 4q4 4 8 0" stroke="#864324" stroke-width="2" fill="none" stroke-linecap="round"/>
  </svg>`
}

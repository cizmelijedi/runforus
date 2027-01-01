// Rounded arcade lettering drawn on a small grid.
const glyph={
 P:'M5 88V6Q5 1 11 1H42Q73 1 73 32Q73 63 42 63H32V88ZM32 22V43H40Q48 43 48 32Q48 22 40 22Z',
 R:'M5 88V5Q5 1 11 1H43Q73 1 73 30Q73 50 58 55L77 88H46L33 61H31V88ZM31 22V41H40Q49 41 49 31Q49 22 40 22Z',
 O:'M1 45Q1 0 41 0Q81 0 81 45Q81 90 41 90Q1 90 1 45Z',
 A:'M0 88L23 1H59L81 88H53L51 74H30L27 88ZM35 54H47L41 23Z',
 N:'M4 88V1H31L54 45L52 1H76V88H51L27 45L29 88Z',
 I:'M6 88V1H34V88Z',
 C:'M72 16L56 35Q51 24 42 24Q29 24 29 45Q29 65 43 65Q51 65 57 54L73 73Q64 90 40 90Q1 90 1 45Q1 0 40 0Q63 0 72 16Z',
 '!':'M6 3L38 0L33 55L11 57ZM7 76Q7 62 22 62Q37 62 37 76Q37 90 22 90Q7 90 7 76Z'
}
const line=(word,xs,y)=>[...word].map((c,i)=>'<path transform="translate('+xs[i]+' '+y+') rotate('+[ -4,0,3,5,-3,8][i]+' 40 45)" d="'+glyph[c]+'"/>').join('')
const upper=line('PROP',[55,132,214,300],19),lower=line('PANIC!',[22,93,175,255,297,375],115)
const layer=(dy,color,stroke=0)=>'<g transform="translate(0 '+dy+')" stroke-width="'+stroke+'" stroke="'+color+'" fill="'+color+'">'+upper+lower+'</g>'
export const logo='<svg class="ppLogo" role="img" aria-label="Prop Panic!" viewBox="0 0 452 244" fill-rule="evenodd" stroke-linejoin="round"><g transform="translate(18,5) skewX(-5)">'+
 layer(11,'#071f35',20)+layer(0,'#102e48',16)+
 '<g transform="translate(0 6)" fill="#86cddc">'+upper+'</g><g transform="translate(0 7)" fill="#fa6925">'+lower+'</g><g fill="#fffce9">'+upper+'</g><g fill="#ffcd34">'+lower+'</g>'+
 '<g transform="translate(254,65) rotate(5)"><ellipse rx="34" ry="33" fill="#112d45"/><g fill="#fffce7"><ellipse cx="-13" rx="13" ry="21"/><ellipse cx="14" rx="13" ry="21"/></g><g fill="#112d45"><ellipse cx="-9" cy="3" rx="8" ry="12"/><ellipse cx="18" cy="3" rx="8" ry="12"/></g><g fill="white"><circle cx="-6" cy="-2" r="3"/><circle cx="20" cy="-2" r="3"/></g></g>'+
 '<path fill="#ff6848" stroke="#102b42" stroke-width="6" d="M379 69l39-39 11 23-45 25ZM384 87l46-14-2 22-45 1Z"/><path fill="#fff9c5" d="M32 44l5 16 14 6-14 4-5 18-5-18-14-5 14-5Z"/></g></svg>'
const paths={
 paw:'M9 11Q12 8 15 11L20 17Q21 21 17 21L12 20L7 21Q3 21 4 17ZM4 7a2 2 0 1 0 0 4a2 2 0 1 0 0-4M9 2a2 2 0 1 0 0 4a2 2 0 1 0 0-4M15 2a2 2 0 1 0 0 4a2 2 0 1 0 0-4M20 7a2 2 0 1 0 0 4a2 2 0 1 0 0-4',
 play:'M7 4L21 12 7 20Z',back:'M19 12H4M11 5L4 12 11 19',next:'M6 12H20M13 5L20 12 13 19',
 key:'M14 12a5 5 0 1 0-3-3L3 17v4h4v-3h3v-2Z',
 star:'M12 2L15 9 22 9 17 14 19 21 12 17 5 21 7 14 2 9 9 9Z',
 book:'M12 7Q8 3 2 5V19Q8 17 12 21Q16 17 22 19V5Q16 3 12 7V21',
 bag:'M4 20V9Q4 5 8 5H16Q20 5 20 9V20Q20 22 18 22H6Q4 22 4 20ZM9 5V2H15V5M8 21V14H16V21M9 10H15',
 bolt:'M14 2L4 14H11L10 22 20 10H13Z',
 mask:'M2 7Q5 5 12 7Q18 5 22 7V12Q21 19 15 17L12 14 9 17Q3 19 2 12ZM6 11L9 12M18 11L15 12',
 cup:'M6 3H18V8Q18 15 12 15Q6 15 6 8ZM6 5H2Q2 12 7 11M18 5H22Q22 12 17 11M12 15V21M7 21H17',
 bell:'M3 18L6 14V10Q6 4 12 4Q18 4 18 10V14L21 18ZM10 21H14M12 2V4',
 wind:'M2 8H12C17 8 16 1 11 4M4 12H18C23 12 22 4 18 7M2 16H13C18 16 17 23 12 20',
 heart:'M12 21L4 13C-3 5 7 0 12 7C17 0 27 5 20 13Z',
 spark:'M8 6L10 12 16 14 10 16 8 22 6 16 1 14 6 12ZM18 2V10M14 6H22M19 17V21M17 19H21',
 crown:'M2 6L7 11 12 4 17 11 22 6 19 18H5ZM6 21H18',
 medal:'M8 14L6 22 12 19 18 22 16 14M19 9A7 7 0 1 1 5 9 7 7 0 0 1 19 9ZM10 9L12 11 15 7',
 locker:'M3 3H21V21H3ZM12 3V21M6 7H9M15 7H18M6 10H9M15 10H18M9 15V16M15 15V16',
 replay:'M4 9A9 9 0 1 1 4 16M4 3V9H10M10 9L15 12 10 15Z',
 sound:'M3 9H7L13 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
 mute:'M3 9H7L13 4V20L7 15H3ZM17 9L22 15M22 9L17 15',
 games:'M7 6H17Q20 6 21 10L22 17Q22 21 18 18L16 15H8L6 18Q2 21 2 17L3 10Q4 6 7 6ZM6 11H10M8 9V13M16 11H16.1M18 9H18.1',
 lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',yes:'M4 12L10 18 21 6',
 home:'M2 11L12 2 22 11M5 10V21H19V10M10 21V15H14V21',look:'M1 12Q12 -3 23 12Q12 27 1 12ZM15 12A3 3 0 1 1 9 12 3 3 0 0 1 15 12Z'
}
export const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(name==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'

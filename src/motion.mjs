const motion = (duration, amplitude, opacity, delay = 0) =>
  ({ enabled: true, duration, amplitude, opacity, delay, x: 0, y: 0 })

export const effects = {
  body: motion(4.6, 6.8, 1),
  ears: { ...motion(11.8, 3.5, 1, 2.1), rightDuration: 16.4, rightDelay: 5.3 },
  steam: { ...motion(4.2, 94, .28), count: 5 },
  water: { ...motion(4, 12, .35), count: 44 },
  ship: { ...motion(30, 22, 1, -4), bob: 1.5 },
  clouds: motion(45, 54, .42, -7),
  lamp: motion(7.8, .09, 1, -1),
  circle: { ...motion(1.15, 1, .93, .35), secondDuration: .65, overlap: .75 },
  corner: motion(13, 4, 1, 3.1)
}

export const signature = { text: 'MIKE WANG', x: 1086, y: 672, size: 32, spacing: 6 }

// Coordinates are measured in the original 2172 x 724 artwork.
const springSky = 'M1565 16H1840V50L1750 67 1640 89 1565 115Z'
const summerSky = 'M1564 16H1820V74L1710 103 1610 125 1564 122Z'
const autumnSky = 'M1648 16H1835V67L1740 93 1654 119Z'
const winterSky = 'M1564 17H1824V49L1720 82 1564 111Z'
const quay = 'M1568 282H1810L1785 348 1568 339Z'
const bay = 'M1570 282H1890L1878 347 1570 338Z'

export const scenes = {
  // cup x/y, paper tip x/y, sky, water, cloud x/y, hull variant
  'spring-day':   [1814,401,2152,557,springSky,quay,1582,71,'spring'],
  'spring-night': [1814,401,2155,557,'M1696 16H1835V53L1696 88Z',quay,1700,55,'spring'],
  'summer-day':   [1804,397,2144,558,summerSky,bay,1590,81,'summer'],
  'summer-night': [1804,397,2145,558,'M1758 17H1845V70L1758 90Z',bay,1761,52,'summer'],
  'autumn-day':   [1812,401,2152,557,autumnSky,quay,1655,74,'autumn'],
  'autumn-night': [1814,401,2155,557,'M1662 16H1832V68L1662 114Z',quay,1670,70,'autumn'],
  'winter-day':   [1805,403,2143,559,winterSky,quay,1575,79,'winter'],
  'winter-night': [1805,403,2144,558,'M1740 18H1830V60L1740 86Z',quay,1741,57,'winterNight']
}

const hulls = {
  spring: 'M1614 255L1693 255 1693 229 1722 229 1722 212 1707 212 1707 209 1722 209 1722 191 1726 191 1726 209 1733 209 1733 212 1726 212 1726 228 1756 225 1756 217 1768 217 1768 177 1772 177 1772 216 1788 216 1788 232 1793 232 1793 246 1825 241 1809 277 1631 274 1621 269 1621 263 1614 261Z',
  autumn: 'M1616 254L1695 254 1695 230 1725 228 1725 200 1729 200 1729 228 1758 225 1758 216 1770 216 1770 179 1774 179 1774 215 1790 215 1790 232 1794 232 1794 244 1827 238 1812 277 1625 273Z',
  summer: 'M1600 248L1659 251 1659 229 1696 228 1696 203 1711 203 1711 184 1715 184 1715 203 1727 203 1727 226 1756 222 1756 213 1763 213 1763 179 1767 179 1767 213 1783 213 1783 227 1787 227 1787 244 1817 239 1798 277 1624 272 1624 263 1601 262Z',
  winter: 'M1600 246L1660 249 1660 226 1695 224 1695 202 1709 202 1709 182 1713 182 1713 202 1727 202 1727 222 1757 220 1757 211 1762 211 1762 178 1766 178 1766 211 1783 211 1783 226 1787 226 1787 242 1821 236 1802 275 1625 271 1625 263 1600 262Z',
  winterNight: 'M1616 253L1685 254 1685 230 1719 228 1719 195 1723 195 1723 228 1750 225 1750 215 1762 215 1762 178 1766 178 1766 215 1780 215 1780 231 1786 231 1786 244 1819 239 1802 277 1625 274Z'
}

function vessel(variant) {
  const summer = variant==='summer' || variant==='winter'
  const night = variant==='winterNight'
  const autumn = variant==='autumn'
  const main = summer ? 173 : night ? 177 : 181
  const aft = summer ? 124 : night ? 132 : 136
  const cross = summer ? 22 : autumn ? 23 : night ? 23 : 26
  return `${hulls[variant]} M${1590+main-2} 178h4v43h-4Z
    M${1590+main-7} ${168+cross}h14v4h-14Z
    M${1590+main-15} ${summer?211:autumn?212:215}h32v7h-32Z
    M${1590+aft-2} ${summer?188:191}h4v43h-4Z
    M${1590+aft-5} ${summer?190:193}h10v4h-10Z
    M${1590+aft-7} ${summer?200:autumn||night?205:207}h14v4h-14Z
    ${summer?'':`M${night?1802:1809} ${autumn?221:225}h4v21h-4Z M${night?1799:1806} ${autumn?226:228}h11v4h-11Z`}`
}

export function masks(key) {
  const [,,x,y,,,,,variant] = scenes[key]
  return {
    body: { box: [24,320,346,241], pivot: [180,560], feather: 1,
      d: 'M32 522Q41 432 126 387Q229 320 357 345C314 379 319 439 331 481Q341 508 313 542Q223 491 126 537L39 554Z' },
    left: { box: [433,351,101,118], pivot: [475,440], feather: 1,
      d: 'M446 432Q441 394 456 369Q465 351 480 366L520 411Q532 424 510 433Q481 441 463 458Q446 457 446 432Z' },
    right: { box: [586,341,98,110], pivot: [632,417], feather: .8,
      d: 'M595 383Q623 374 661 350Q677 342 675 365Q671 390 656 425L652 439Q629 401 595 383Z' },
    ship: { box: [1596,172,236,112], pivot: [1710,265], d: vessel(variant) },
    corner: { box: [x-36,y-9,43,44], pivot: [x-29,y+11], feather: .6,
      d: `M${x-32} ${y-5}l26 3q9 0 5 10l-8 23q-5-21-23-36Z` }
  }
}

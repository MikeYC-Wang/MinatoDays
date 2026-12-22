export function validateQuad(q, name, width, height) {
  const invalid = () => { throw Error(`無效四邊形：${name}`) }
  if (!Array.isArray(q) || q.length !== 4 || !q.every(p =>
    Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) &&
    p[0] >= 0 && p[0] < width && p[1] >= 0 && p[1] < height)) invalid()
  const [a,b,c,d] = q
  if (a[0] >= b[0] || d[0] >= c[0] || a[1] >= d[1] || b[1] >= c[1]) invalid()
  for (let i = 0; i < 4; i++) {
    const [x,y] = q[i], [u,v] = q[(i+1)%4], [s,t] = q[(i+2)%4]
    if ((u-x)*(t-y) <= (v-y)*(s-x)) invalid()
  }
}

export function point([a,b,c,d], u, v) {
  return a.map((x,i) => (1-v)*((1-u)*x + u*b[i]) + v*((1-u)*d[i] + u*c[i]))
}

export function cell(q, col, row, cols, rows) {
  const u = (col + .5) / cols, v = (row + .5) / rows
  const [x,y] = point(q,u,v)
  const [dx,dy] = point(q,1,v).map((n,i) => n - point(q,0,v)[i])
  const length = Math.hypot(dx,dy)
  const [sx,sy] = point(q,u,1).map((n,i) => n - point(q,u,0)[i])
  return {
    transform: `translate(${x} ${y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})`,
    width: length / cols, height: (dx*sy - dy*sx) / length / rows
  }
}

import test from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { calendar } from '../src/calendar.mjs'
import { local, modes, overlay, render, verify } from '../src/render.mjs'
import { validateQuad } from '../src/geometry.mjs'
import { animated, verifySvg } from '../src/animation.mjs'
import { effects } from '../src/motion.mjs'

test('拒絕交叉、反序及越界座標', () => {
  const a = [1,1], b = [9,1], c = [9,9], d = [1,9]
  for (const q of [[a,b,d,c],[a,d,c,b],[a,b,c],[a,b,c,[-1,8]]]) {
    assert.throws(() => validateQuad(q,'test',10,10),/test/)
  }
})

test('四、五、六週和長月份只畫一組雙筆朱圈', () => {
  for (const date of ['2026-02-01','2026-08-31','2026-09-30','2026-12-31','2027-01-01','2028-02-29']) {
    const data = calendar(date)
    const svg = overlay(data,`${data.season}-day`).toString()
    const ring=svg.match(/<g id="circle".*?<\/g>/s)[0]
    assert.equal(ring.match(/<path /g).length,2)
    assert.doesNotMatch(ring,/animate|dash/)
    const live=animated(data,'day').toString()
    assert.equal(live.match(/attributeName="stroke-dashoffset"/g).length,2)
    assert.ok(live.includes(`aria-label="${date}"`))
    assert.equal(svg.match(/stroke-width="1.6"/g).length,8+data.weeks+2)
    assert.doesNotMatch(svg,/NaN|Infinity/)
  }
})

for (const month of ['04','07','10','12']) {
  const data = calendar(`2026-${month}-22`)
  for (const mode of modes) {
    const key = `${data.season}-${mode}`
    test(`${key}：動畫自包含、靜態備援與署名`, async () => {
      const svg=animated(data,mode)
      await verifySvg(svg)
      assert.ok(svg.length<6000000)
      assert.ok(svg.equals(animated(data,mode)))
      const text=svg.toString()
      for(const id of Object.keys(effects)) assert.ok(text.includes(`id="${id}"`),id)
      assert.doesNotMatch(text,/<script|foreignObject|<text|href="(?!#|data:image)/i)
      const raster=await sharp(svg).removeAlpha().raw().toBuffer()
      const still=overlay(data,key).toString()
      assert.equal(text.slice(text.indexOf('<g id="signature"')),still.slice(still.indexOf('<g id="signature"')))
      for(const [x,y] of [[1170,212],[1100,410],[1086,672]]) {
        const i=(y*2172+x)*3
        assert.ok(raster[i]+raster[i+1]+raster[i+2]>0)
      }
    })
    test(`${key}：解碼、尺寸、重現性與印刷區外像素`, async () => {
      const ref = local(`references/${key}.png`)
      await verify(ref,ref)
      const png = await render(data,mode)
      await verify(png,key)
      assert.ok(png.equals(await render(data,mode)))
      const rgb = source => sharp(source).removeAlpha().raw().toBuffer()
      const before = await rgb(local(`backgrounds/${key}.png`))
      const after = await rgb(png)
      let changes = 0, signature = 0
      for (let i = 0; i < before.length; i += 3) {
        if (before[i] === after[i] && before[i+1] === after[i+1] && before[i+2] === after[i+2]) continue
        const x = i/3 % 2172, y = Math.floor(i/3/2172)
        if(x>=830 && x<=1342 && y>=650 && y<=695) {
          signature++
          continue
        }
        // Independent paper edges measured from the artwork, below the wave.
        assert.ok(x > 795+.06*y && x < 1443+.14*y &&
          y > 202-.041*(x-820) && y < 600-.06*(x-820), `紙面外變動 ${x},${y}`)
        changes++
      }
      assert.ok(changes > 10000)
      assert.ok(signature > 1500)
    })
  }
}

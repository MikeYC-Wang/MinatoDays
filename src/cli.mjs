import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { calendar } from './calendar.mjs'
import { local, modes, render, verify } from './render.mjs'
import { animated, verifySvg } from './animation.mjs'

async function build(args) {
  if (args.length && (args.length !== 2 || args[0] !== '--date')) {
    throw Error('用法：npm run build -- --date YYYY-MM-DD')
  }
  const data = calendar(args[1])
  const stage = await mkdtemp(local('.minato-build-'))
  const dist = local('dist')
  const backup = join(stage,'previous')
  const next = join(stage,'next')
  let keepBackup = false
  try {
    await mkdir(next)
    for (const mode of modes) {
      const file = join(next,`calendar-${mode}.png`)
      await writeFile(file, await render(data, mode))
      await verify(file,file)
      const svg = animated(data,mode)
      await verifySvg(svg)
      await writeFile(join(next,`calendar-${mode}.svg`),svg)
    }
    if (existsSync(dist)) await rename(dist,backup)
    try {
      await rename(next,dist)
    } catch (error) {
      if (existsSync(backup)) {
        keepBackup = true
        await rename(backup,dist)
        keepBackup = false
      }
      throw error
    }
    console.log(`${data.date} Asia/Taipei · ${data.season} · ${dist}`)
  } finally {
    if (!keepBackup) await rm(stage, { recursive:true })
  }
}

build(process.argv.slice(2)).catch(error => {
  console.error(error.message)
  process.exitCode = 1
})

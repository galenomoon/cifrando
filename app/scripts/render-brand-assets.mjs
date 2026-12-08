import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const BACKGROUND_COLOR = '#1e1e1e'
const ICON_SIZE = 1024
const SPLASH_SIZE = 2732
const SPLASH_LOGO_SIZE = 900
const FULL_ICON_FOREGROUND_SCALE = 1.25

function resolveAppPath(relativePath) {
  return fileURLToPath(new URL(`../${relativePath}`, import.meta.url))
}

const foregroundSvg = readFileSync(resolveAppPath('brand/icon-foreground.svg'))
const monochromeSvg = readFileSync(resolveAppPath('brand/icon-monochrome.svg'))

function createSolidBackground(size) {
  return sharp({ create: { width: size, height: size, channels: 4, background: BACKGROUND_COLOR } })
}

async function renderSvg(svg, size) {
  return sharp(svg, { density: 300 }).resize(size, size).png().toBuffer()
}

async function composeOnBackground(svg, canvasSize, logoSize) {
  const logo = await renderSvg(svg, logoSize)
  const offset = Math.round((canvasSize - logoSize) / 2)
  return createSolidBackground(canvasSize).composite([{ input: logo, left: offset, top: offset }]).png().toBuffer()
}

async function writeAsset(relativePath, buffer) {
  const target = resolveAppPath(relativePath)
  mkdirSync(target.slice(0, target.lastIndexOf('/')), { recursive: true })
  writeFileSync(target, buffer)
  console.log(`gerado ${relativePath}`)
}

const fullIconForegroundSize = Math.round(ICON_SIZE * FULL_ICON_FOREGROUND_SCALE)
const fullIcon = await sharp(await composeOnBackground(foregroundSvg, fullIconForegroundSize, fullIconForegroundSize))
  .extract({
    left: Math.round((fullIconForegroundSize - ICON_SIZE) / 2),
    top: Math.round((fullIconForegroundSize - ICON_SIZE) / 2),
    width: ICON_SIZE,
    height: ICON_SIZE,
  })
  .png()
  .toBuffer()

await writeAsset('assets/icon-only.png', fullIcon)
await writeAsset('assets/icon-foreground.png', await renderSvg(foregroundSvg, ICON_SIZE))
await writeAsset('assets/icon-background.png', await createSolidBackground(ICON_SIZE).png().toBuffer())
await writeAsset('assets/icon-monochrome.png', await renderSvg(monochromeSvg, ICON_SIZE))
await writeAsset('assets/splash.png', await composeOnBackground(foregroundSvg, SPLASH_SIZE, SPLASH_LOGO_SIZE))
await writeAsset('assets/splash-dark.png', await composeOnBackground(foregroundSvg, SPLASH_SIZE, SPLASH_LOGO_SIZE))
await writeAsset('public/maskable-icon-512x512.png', await sharp(await composeOnBackground(foregroundSvg, ICON_SIZE, ICON_SIZE)).resize(512, 512).png().toBuffer())
await writeAsset('public/apple-touch-icon-180x180.png', await sharp(fullIcon).resize(180, 180).png().toBuffer())

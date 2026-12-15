import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { FaAndroid, FaApple, FaWindows } from 'react-icons/fa'
import { LuGlobe } from 'react-icons/lu'
import sharp from 'sharp'

const BANNER_WIDTH = 1200
const BANNER_HEIGHT = 630
const OUTPUT_PATH = 'public/link-preview-banner.jpg'
const CHROME_PATH = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

const PLATFORMS = [
  { label: 'Android', Icon: FaAndroid },
  { label: 'iPhone', Icon: FaApple },
  { label: 'Mac', Icon: FaApple },
  { label: 'Windows', Icon: FaWindows },
  { label: 'Navegador', Icon: LuGlobe },
]

const SHEET_LINES = [
  ['section', '[Refrão]'],
  ['chords', 'G        D/F#      Em7'],
  ['lyrics', 'Toca de novo aquela do começo'],
  ['chords', 'C9              D4   D'],
  ['lyrics', 'Que o palco inteiro canta junto'],
  ['section', '[Ponte]'],
  ['chords', 'Am7       C9        D'],
  ['lyrics', 'Liga o som que a gente segura'],
]

function resolveAppPath(relativePath) {
  return fileURLToPath(new URL(`../${relativePath}`, import.meta.url))
}

function resolveFontUrl(packageName, fileName) {
  return pathToFileURL(resolveAppPath(`../node_modules/@fontsource/${packageName}/files/${fileName}`)).href
}

function renderIcon(Icon) {
  return renderToStaticMarkup(createElement(Icon, { size: 22 }))
}

function buildBannerHtml() {
  const appIconSvg = readFileSync(resolveAppPath('brand/icon.svg'), 'utf8')
  const platformChips = PLATFORMS.map(({ label, Icon }) => `<li>${renderIcon(Icon)}<span>${label}</span></li>`).join('')
  const sheetLines = SHEET_LINES.map(([kind, text]) => `<div class="${kind}">${text}</div>`).join('')
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<style>
  @font-face { font-family: Inter; font-weight: 400; src: url(${resolveFontUrl('inter', 'inter-latin-400-normal.woff2')}); }
  @font-face { font-family: Inter; font-weight: 500; src: url(${resolveFontUrl('inter', 'inter-latin-500-normal.woff2')}); }
  @font-face { font-family: Inter; font-weight: 700; src: url(${resolveFontUrl('inter', 'inter-latin-700-normal.woff2')}); }
  @font-face { font-family: Mono; font-weight: 400; src: url(${resolveFontUrl('jetbrains-mono', 'jetbrains-mono-latin-400-normal.woff2')}); }
  @font-face { font-family: Mono; font-weight: 700; src: url(${resolveFontUrl('jetbrains-mono', 'jetbrains-mono-latin-700-normal.woff2')}); }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${BANNER_WIDTH}px; height: ${BANNER_HEIGHT}px; overflow: hidden; }
  body {
    font-family: Inter, sans-serif;
    color: #dadada;
    background:
      radial-gradient(620px 420px at 92% 38%, rgba(138, 92, 245, 0.38), transparent 70%),
      radial-gradient(500px 300px at 0% 110%, rgba(138, 92, 245, 0.12), transparent 70%),
      #1a1a1a;
    display: grid;
    grid-template-columns: 640px 1fr;
    padding: 60px 0 60px 68px;
    position: relative;
  }
  .brand { display: flex; align-items: center; gap: 16px; }
  .brand svg { width: 60px; height: 60px; border-radius: 14px; box-shadow: 0 0 0 1px #363636; }
  .brand span { font-size: 30px; font-weight: 700; color: #f2f2f2; letter-spacing: -0.5px; }
  h1 { margin-top: 44px; font-size: 62px; line-height: 1.06; font-weight: 700; letter-spacing: -2px; color: #ffffff; }
  h1 em { font-style: normal; color: #b9a3ff; }
  p { margin-top: 22px; font-size: 26px; color: #b3b3b3; }
  p b { color: #e6e6e6; font-weight: 500; }
  ul { position: absolute; left: 68px; bottom: 58px; display: flex; gap: 10px; list-style: none; }
  li { display: flex; align-items: center; gap: 9px; padding: 10px 16px; border-radius: 999px; background: #262626; border: 1px solid #363636; font-size: 19px; font-weight: 500; color: #e6e6e6; }
  li svg { color: #b9a3ff; }
  .sheet {
    position: absolute; right: 44px; top: 110px; width: 470px;
    border-radius: 18px; background: #232323; border: 1px solid #3a3a3a;
    box-shadow: 0 40px 80px rgba(0, 0, 0, 0.55);
    transform: rotate(-4deg);
    overflow: hidden;
  }
  .sheet header { display: flex; justify-content: space-between; align-items: center; padding: 16px 22px; border-bottom: 1px solid #363636; font-size: 18px; font-weight: 500; color: #b3b3b3; }
  .sheet header span { font-family: Mono; font-size: 16px; color: #a68af9; background: #2f2f2f; padding: 4px 10px; border-radius: 8px; }
  .lines { padding: 20px 26px 26px; font-family: Mono; font-size: 19px; line-height: 1.75; white-space: pre; }
  .section { color: #777777; }
  .chords { color: #a68af9; font-weight: 700; }
  .lyrics { color: #e6e6e6; }
</style>
</head>
<body>
  <main>
    <div class="brand">${appIconSvg}<span>Cifrando</span></div>
    <h1>Cifras e repertórios <em>prontos para o palco.</em></h1>
    <p><b>Grátis</b>, sem anúncios e funciona <b>offline</b>.</p>
  </main>
  <ul>${platformChips}</ul>
  <section class="sheet">
    <header>Aquela do começo<span>Tom: G</span></header>
    <div class="lines">${sheetLines}</div>
  </section>
</body>
</html>`
}

const workDirectory = mkdtempSync(path.join(tmpdir(), 'cifrando-banner-'))
const htmlPath = path.join(workDirectory, 'banner.html')
const screenshotPath = path.join(workDirectory, 'banner.png')
writeFileSync(htmlPath, buildBannerHtml())
execFileSync(CHROME_PATH, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
  '--allow-file-access-from-files',
  `--window-size=${BANNER_WIDTH},${BANNER_HEIGHT}`,
  '--virtual-time-budget=3000',
  `--screenshot=${screenshotPath}`,
  pathToFileURL(htmlPath).href,
])
const banner = await sharp(screenshotPath).resize(BANNER_WIDTH, BANNER_HEIGHT).jpeg({ quality: 88, mozjpeg: true }).toBuffer()
writeFileSync(resolveAppPath(OUTPUT_PATH), banner)
console.log(`gerado ${OUTPUT_PATH} (${Math.round(banner.length / 1024)} KB)`)

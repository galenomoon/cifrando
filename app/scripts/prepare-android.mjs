import { execSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const BACKGROUND_COLOR = '#1e1e1e'
const MONOCHROME_ICON_SIZE = 432
const TARGET_ABIS = ['arm64-v8a', 'x86_64']
const ADAPTIVE_ICON_INSET = '16.7%'

function resolveAppPath(relativePath) {
  return fileURLToPath(new URL(`../${relativePath}`, import.meta.url))
}

function run(command) {
  console.log(`> ${command}`)
  execSync(command, { cwd: resolveAppPath(''), stdio: 'inherit' })
}

function patchFile(relativePath, patch) {
  const path = resolveAppPath(relativePath)
  const original = readFileSync(path, 'utf8')
  const patched = patch(original)
  if (patched === original) return
  writeFileSync(path, patched)
  console.log(`ajustado ${relativePath}`)
}

function requireMatch(content, pattern, description) {
  if (!pattern.test(content)) throw new Error(`Não encontrei ${description} no projeto Android gerado`)
}

function readVersion() {
  const versionCode = Number(process.env.APP_VERSION_CODE ?? '1')
  const versionName = process.env.APP_VERSION_NAME ?? `1.0.${versionCode}`
  if (!Number.isInteger(versionCode) || versionCode < 1) throw new Error('APP_VERSION_CODE precisa ser um inteiro positivo')
  return { versionCode, versionName }
}

function patchAppBuildGradle(content) {
  const { versionCode, versionName } = readVersion()
  requireMatch(content, /versionCode \d+/, 'versionCode')
  requireMatch(content, /buildTypes \{\s*release \{/, 'o bloco buildTypes.release')
  const abiFilters = TARGET_ABIS.map(abi => `'${abi}'`).join(', ')
  return content
    .replace(/versionCode \d+/, `versionCode ${versionCode}`)
    .replace(/versionName "[^"]*"/, `versionName "${versionName}"`)
    .replace(/\n\s*ndk \{ abiFilters [^}]*\}/, '')
    .replace(/(versionName "[^"]*")/, `$1\n        ndk { abiFilters ${abiFilters} }`)
    .replace(/\n    signingConfigs \{[\s\S]*?\n    \}\n(?=    buildTypes)/, '\n')
    .replace(
      /(\n    buildTypes \{)/,
      `
    signingConfigs {
        release {
            def keystorePath = System.getenv('ANDROID_KEYSTORE_PATH')
            if (keystorePath) {
                storeFile file(keystorePath)
                storePassword System.getenv('ANDROID_KEYSTORE_PASSWORD')
                keyAlias System.getenv('ANDROID_KEY_ALIAS')
                keyPassword System.getenv('ANDROID_KEY_PASSWORD') ?: System.getenv('ANDROID_KEYSTORE_PASSWORD')
            }
        }
    }$1`,
    )
    .replace(/(release \{\n)(\s*)(minifyEnabled)/, (match, opening, indent, minify) => {
      if (content.includes('signingConfig signingConfigs.release')) return match
      return `${opening}${indent}if (System.getenv('ANDROID_KEYSTORE_PATH')) signingConfig signingConfigs.release\n${indent}${minify}`
    })
}

async function writeMonochromeIcon() {
  const target = resolveAppPath('android/app/src/main/res/drawable-nodpi/ic_launcher_monochrome.png')
  mkdirSync(target.slice(0, target.lastIndexOf('/')), { recursive: true })
  await sharp(resolveAppPath('assets/icon-monochrome.png')).resize(MONOCHROME_ICON_SIZE, MONOCHROME_ICON_SIZE).png().toFile(target)
}

const INSTALL_PACKAGES_PERMISSION = '<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />'

function addInstallPackagesPermission(content) {
  if (content.includes('REQUEST_INSTALL_PACKAGES')) return content
  requireMatch(content, /<\/manifest>/, 'o fim do AndroidManifest')
  return content.replace('</manifest>', `    ${INSTALL_PACKAGES_PERMISSION}\n</manifest>`)
}

function addMonochromeLayer(content) {
  if (content.includes('<monochrome')) return content
  const monochromeLayer = [
    '    <monochrome>',
    `        <inset android:drawable="@drawable/ic_launcher_monochrome" android:inset="${ADAPTIVE_ICON_INSET}" />`,
    '    </monochrome>',
  ].join('\n')
  return content.replace('</adaptive-icon>', `${monochromeLayer}\n</adaptive-icon>`)
}

if (!existsSync(resolveAppPath('android'))) run('npx cap add android')
run(`npx capacitor-assets generate --android --iconBackgroundColor '${BACKGROUND_COLOR}' --iconBackgroundColorDark '${BACKGROUND_COLOR}' --splashBackgroundColor '${BACKGROUND_COLOR}' --splashBackgroundColorDark '${BACKGROUND_COLOR}'`)
await writeMonochromeIcon()
const adaptiveIconFolder = 'android/app/src/main/res/mipmap-anydpi-v26'
for (const fileName of readdirSync(resolveAppPath(adaptiveIconFolder))) {
  patchFile(`${adaptiveIconFolder}/${fileName}`, addMonochromeLayer)
}
patchFile('android/app/build.gradle', patchAppBuildGradle)
patchFile('android/app/src/main/AndroidManifest.xml', addInstallPackagesPermission)
run('npx cap sync android')

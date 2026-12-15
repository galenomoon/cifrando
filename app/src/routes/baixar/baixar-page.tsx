import { ChordSheetPreview } from './_components/chord-sheet-preview'
import { DownloadCard } from './_components/download-card'
import { FeatureCard } from './_components/feature-card'
import { IosInstallCard } from './_components/ios-install-card'
import { isIosBrowser } from '../../utils/is-ios-browser'
import { APP_FEATURES } from './_constants/app-features'
import { DOWNLOAD_PLATFORMS } from './_constants/download-platforms'

export function BaixarPage() {
  const isIos = isIosBrowser()
  const [androidPlatform, ...otherPlatforms] = DOWNLOAD_PLATFORMS
  return (
    <div className="h-full overflow-y-auto bg-surface">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-5 py-12 md:px-10 md:py-20">
        <section className="grid items-center gap-10 md:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <img src="/icon.svg" alt="" className="size-12 rounded-xl" />
              <span className="text-[18px] font-semibold text-text">Cifrando</span>
            </div>
            <h1 className="text-[36px] font-semibold leading-tight tracking-tight text-text md:text-[48px]">
              Suas cifras e repertórios, prontos para o palco.
            </h1>
            <p className="max-w-xl text-[16px] leading-relaxed text-text-muted">
              Tudo que você procura no Cifra Club, mais rápido e sem anúncios. Monte o set, transponha, escreva as suas e toque mesmo sem internet.
            </p>
            <a
              href={isIos ? '#iphone' : '#baixar'}
              className="flex h-11 w-fit items-center rounded-lg bg-interactive px-5 text-[14px] font-semibold text-on-interactive hover:brightness-110"
            >
              {isIos ? 'Instalar no iPhone' : 'Baixar grátis'}
            </a>
          </div>
          <ChordSheetPreview />
        </section>

        <section aria-labelledby="funcionalidades" className="flex flex-col gap-6">
          <h2 id="funcionalidades" className="text-[24px] font-semibold text-text">
            O que dá para fazer
          </h2>
          <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
            {APP_FEATURES.map(feature => (
              <FeatureCard key={feature.title} feature={feature} />
            ))}
          </ul>
        </section>

        <section id="baixar" aria-labelledby="downloads" className="flex scroll-mt-8 flex-col gap-6">
          <div>
            <h2 id="downloads" className="text-[24px] font-semibold text-text">
              Baixe no seu aparelho
            </h2>
            <p className="mt-2 text-[15px] text-text-muted">Sempre a versão mais nova. Login só é preciso para sincronizar e compartilhar.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:[&>*:nth-child(-n+3)]:col-span-2 lg:[&>*:nth-child(n+4)]:col-span-3">
            <DownloadCard platform={androidPlatform} />
            <IosInstallCard />
            {otherPlatforms.map(platform => (
              <DownloadCard key={platform.name} platform={platform} />
            ))}
          </div>
        </section>

        <footer className="border-t border-border pt-6 text-[13px] text-text-faint">Cifrando · feito por músico, para músicos.</footer>
      </main>
    </div>
  )
}

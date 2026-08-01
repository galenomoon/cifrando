# PWA — Cifrando

**Data:** 2026-08-01  
**Status:** Aprovado

---

## Objetivo

Tornar o cifrando instalável como app nativo no mobile (Android e iOS) com suporte offline agressivo, banner de instalação e splash screen.

---

## Referência

Implementação baseada no projeto `lune-system-web`, que já usa a mesma stack em produção.

---

## Stack

- `@ducanh2912/next-pwa` — wrapper Next.js para Workbox
- CSS transitions puras — sem framer-motion (não está no projeto)
- `react-icons` — já instalado

---

## Arquitetura

### Arquivos novos

| Arquivo | Descrição |
|---|---|
| `public/manifest.webmanifest` | Configuração do app instalável |
| `public/icons/icon-192x192.png` | Ícone padrão Android |
| `public/icons/icon-512x512.png` | Ícone splash screen |
| `public/icons/icon-maskable-192x192.png` | Ícone maskable 192px |
| `public/icons/icon-maskable-512x512.png` | Ícone maskable 512px |
| `public/icons/apple-touch-icon.png` | Ícone iOS 180px |
| `hooks/use-pwa-install.ts` | Hook de detecção e instalação |
| `app/_components/pwa-install-banner.tsx` | Banner de instalação |

### Arquivos modificados

| Arquivo | Mudança |
|---|---|
| `next.config.ts` | Wrapper `withPWA` com Workbox |
| `app/layout.tsx` | Metadata PWA, viewport, `<PWAInstallBanner />` |

---

## Manifest

```json
{
  "name": "cifrando",
  "short_name": "cifrando",
  "description": "Escreva e compartilhe suas cifras",
  "start_url": "/app",
  "scope": "/",
  "display": "standalone",
  "background_color": "#1F1F1F",
  "theme_color": "#1F1F1F",
  "orientation": "portrait-primary",
  "lang": "pt-BR",
  "icons": [
    { "src": "/icons/icon-192x192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "/icons/icon-512x512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
    { "src": "/icons/icon-maskable-192x192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable" },
    { "src": "/icons/icon-maskable-512x512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

---

## Service Worker (next.config.ts)

```ts
withPWA({
  dest: "public",
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: true,
  workboxOptions: {
    disableDevLogs: true,
    skipWaiting: true,
    clientsClaim: true,
  },
  disable: process.env.NODE_ENV === "development",
})
```

Desabilitado em dev para evitar conflitos de cache durante desenvolvimento.

---

## Hook `usePWAInstall`

Estados: `idle | available | ios | installed`

- Detecta `beforeinstallprompt` (Android/Chrome)
- Detecta iOS via `navigator.userAgent`
- Verifica `display-mode: standalone` para não mostrar banner se já instalado
- Persiste dismissal no `localStorage` com chave `pwa-banner-dismissed`

---

## Banner `PWAInstallBanner`

- Posição: `fixed bottom-0` no mobile, sem variante desktop
- Fundo: `bg-[#1F1F1F]` com borda sutil
- Transição: `transition-transform duration-300` (sem framer-motion)
- Ícone: `public/icons/icon-192x192.png` via `<img>` (não `next/image` para evitar otimização desnecessária em ícone estático)

### Android
- Linha 1: "cifrando"
- Linha 2: "Instale para acesso rápido"
- Botões: "Agora não" | "Instalar"

### iOS
- Mesma estrutura mas sem botões
- Instrução: `Toque em [ícone share] depois "Adicionar à Tela de Início"`

---

## Metadata (layout.tsx)

```ts
export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "cifrando",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
}

export const viewport: Viewport = {
  themeColor: "#1F1F1F",
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  viewportFit: "cover",
}
```

---

## Fora do escopo

- Push notifications
- Background sync
- Modo offline para edição (o editor requer conexão para autosave)

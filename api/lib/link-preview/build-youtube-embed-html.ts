import { escapeHtml } from './escape-html'

export function buildYoutubeEmbedHtml(embedUrl: string, origin: string) {
  const playerUrl = `${embedUrl}?playsinline=1&origin=${encodeURIComponent(origin)}`
  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <title>Player</title>
    <style>html,body{margin:0;height:100%;background:#000}iframe{display:block;border:0;width:100%;height:100%}</style>
  </head>
  <body>
    <iframe src="${escapeHtml(playerUrl)}" title="YouTube" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
  </body>
</html>`
}

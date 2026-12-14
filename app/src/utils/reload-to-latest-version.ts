export async function reloadToLatestVersion() {
  const registration = await navigator.serviceWorker?.getRegistration().catch(() => undefined)
  await registration?.update().catch(() => undefined)
  window.location.reload()
}

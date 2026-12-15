import { useSyncExternalStore } from 'react'
import { readIosInstallBannerDismissed, subscribeToIosInstallBannerDismissal } from '../stores/ios-install-banner-store'

export function useIosInstallBannerDismissed() {
  return useSyncExternalStore(subscribeToIosInstallBannerDismissal, readIosInstallBannerDismissed)
}

import { createPersistedToggle } from './create-persisted-toggle'

const iosInstallBannerDismissal = createPersistedToggle('cifrando:ios-install-banner-dismissed', false)

export const readIosInstallBannerDismissed = iosInstallBannerDismissal.read
export const dismissIosInstallBanner = iosInstallBannerDismissal.toggle
export const subscribeToIosInstallBannerDismissal = iosInstallBannerDismissal.subscribe

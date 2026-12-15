const IOS_DEVICE_PATTERN = /iPhone|iPad|iPod/

function isIosDevice() {
  if (IOS_DEVICE_PATTERN.test(navigator.userAgent)) return true
  return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1
}

function isOpenedFromHomeScreen() {
  return (navigator as Navigator & { standalone?: boolean }).standalone === true
}

export function isIosBrowser() {
  return isIosDevice() && !isOpenedFromHomeScreen()
}

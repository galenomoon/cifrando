const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'

function findCommonPrefixLength(lower: string, upper: string) {
  let length = 0
  while ((lower[length] ?? '0') === upper[length]) length++
  return length
}

function computeMidpoint(lower: string, upper: string | null): string {
  if (upper !== null) {
    const prefixLength = findCommonPrefixLength(lower, upper)
    if (prefixLength > 0) return upper.slice(0, prefixLength) + computeMidpoint(lower.slice(prefixLength), upper.slice(prefixLength))
  }
  const lowerDigit = lower ? DIGITS.indexOf(lower[0]) : 0
  const upperDigit = upper !== null ? DIGITS.indexOf(upper[0]) : DIGITS.length
  if (upperDigit - lowerDigit > 1) return DIGITS[Math.round((lowerDigit + upperDigit) / 2)]
  if (upper !== null && upper.length > 1) return upper.slice(0, 1)
  return DIGITS[lowerDigit] + computeMidpoint(lower.slice(1), null)
}

export function generatePositionBetween(before: string | null, after: string | null): string {
  if (before !== null && after !== null && before >= after) throw new Error('A posição anterior precisa vir antes da seguinte')
  return computeMidpoint(before ?? '', after)
}

export function generatePositionAfter(last: string | null): string {
  return generatePositionBetween(last, null)
}

export function findLongestLineLength(content: string): number {
  return content.split(/\r?\n/).reduce((longest, line) => Math.max(longest, line.trimEnd().length), 0)
}

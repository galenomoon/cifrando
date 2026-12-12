export type SectionHeader = {
  name: string
  bar: number | null
}

const SECTION_HEADER_PATTERN = /^\[(.+)\](?:\s*@\s*([1-9]\d*))?$/

export function parseSectionHeader(line: string): SectionHeader | null {
  const match = SECTION_HEADER_PATTERN.exec(line.trim())
  if (!match) return null
  return { name: match[1], bar: match[2] ? Number(match[2]) : null }
}

export function findSectionAtBar<Section extends { bar: number | null }>(sections: Section[], bar: number): Section | null {
  const startedSections = sections.filter((section): section is Section & { bar: number } => section.bar !== null && section.bar <= bar)
  if (startedSections.length === 0) return null
  return startedSections.reduce((latest, section) => (section.bar >= latest.bar ? section : latest))
}

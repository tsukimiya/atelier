export function dynBlock(tags: string[]): string {
  if (tags.length < 2) return ''
  const unique = [...new Set(tags)]
  if (unique.length < 2) return ''
  return `{${unique.join('|')}}`
}

export function weightTag(tag: string, weight: number): string {
  if (weight === 1.0) return tag
  return `(${tag}:${weight.toFixed(1)})`
}

export function splitPromptChunks(prompt: string): string[] {
  const chunks: string[] = []
  let depth = 0
  let current = ''
  for (const ch of prompt) {
    if (ch === '(' || ch === '[' || ch === '{') depth++
    else if (ch === ')' || ch === ']' || ch === '}') depth--
    if (ch === ',' && depth === 0) {
      if (current.trim()) chunks.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  if (current.trim()) chunks.push(current.trim())
  return chunks
}

export function normalizePromptText(prompt: string): string {
  return prompt
    .replace(/\s*,\s*/g, ',')
    .replace(/,+/g, ',')
    .replace(/^,/, '')
    .replace(/,$/, '')
    .replace(/,/g, ', ')
    .trim()
}

export function dedupePromptText(prompt: string): string {
  const chunks = splitPromptChunks(prompt)
  const seen = new Set<string>()
  const unique = chunks
    .map((c) => c.trim().toLowerCase())
    .filter((c) => {
      if (seen.has(c)) return false
      seen.add(c)
      return true
    })
  return unique.join(', ')
}

export function mergePromptText(a: string, b: string): string {
  const aNorm = a.trim()
  const bNorm = b.trim()
  if (!aNorm && !bNorm) return ''
  if (!aNorm) return dedupePromptText(bNorm)
  if (!bNorm) return dedupePromptText(aNorm)
  return dedupePromptText(`${aNorm}, ${bNorm}`)
}

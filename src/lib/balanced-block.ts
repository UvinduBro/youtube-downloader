export function extractBalancedBlock(text: string, openIndex: number, openChar: string, closeChar: string): string {
  let depth = 0
  let isInString = false
  let isEscaped = false

  for (let i = openIndex; i < text.length; i++) {
    const char = text[i]

    if (isEscaped) {
      isEscaped = false
      continue
    }

    if (char === "\\" && isInString) {
      isEscaped = true
      continue
    }

    if (char === "\"" || char === "'") {
      isInString = !isInString
      continue
    }

    if (isInString) continue

    if (char === openChar) depth++
    if (char === closeChar) depth--

    if (depth === 0) return text.slice(openIndex, i + 1)
  }

  throw new Error("Couldn't find a matching closing bracket while parsing YouTube's player script")
}

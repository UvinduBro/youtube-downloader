const ILLEGAL_FILENAME_CHARACTERS = new Set(["<", ">", ":", "\"", "/", "\\", "|", "?", "*"])
const MAX_FILENAME_LENGTH = 150

export function sanitizeFilename(name: string): string {
  const cleaned = [...name].filter((char) => !ILLEGAL_FILENAME_CHARACTERS.has(char)).join("").trim()
  return cleaned.slice(0, MAX_FILENAME_LENGTH) || "youtube-video"
}

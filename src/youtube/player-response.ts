import { extractBalancedBlock } from "../lib/balanced-block.js"
import type { PlayerResponse } from "./types.js"

const PLAYER_JS_PATH_PATTERNS = [/"PLAYER_JS_URL":"(.*?)"/, /"jsUrl":"(.*?)"/]

export async function fetchWatchPageHtml(videoId: string): Promise<string> {
  const response = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
    headers: { "Accept-Language": "en-US,en;q=0.9" },
  })

  if (!response.ok) throw new Error(`Couldn't load the YouTube watch page (HTTP ${response.status})`)

  return response.text()
}

export function extractPlayerResponse(html: string): PlayerResponse {
  const json = extractJsonAfterMarker(html, "ytInitialPlayerResponse")
  if (!json) throw new Error("Couldn't find video info on the page - YouTube may have changed its page format")

  return JSON.parse(json) as PlayerResponse
}

export function extractPlayerJsUrl(html: string): string {
  for (const pattern of PLAYER_JS_PATH_PATTERNS) {
    const path = html.match(pattern)?.[1]
    if (path) return `https://www.youtube.com${path.replace(/\\u0026/g, "&")}`
  }

  throw new Error("Couldn't find the YouTube player script - YouTube may have changed its page format")
}

function extractJsonAfterMarker(html: string, marker: string): string | undefined {
  const markerIndex = html.indexOf(marker)
  if (markerIndex === -1) return undefined

  const openIndex = html.indexOf("{", markerIndex)
  if (openIndex === -1) return undefined

  return extractBalancedBlock(html, openIndex, "{", "}")
}

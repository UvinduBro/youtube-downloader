import { sanitizeFilename } from "../lib/sanitize-filename.js"
import { extractPlayerJsUrl, extractPlayerResponse, fetchWatchPageHtml } from "./player-response.js"
import { selectBestProgressiveFormat } from "./select-format.js"
import { resolveFormatUrl } from "./signature-decipher.js"

const PLAYABILITY_ERROR_MESSAGES: Record<string, string> = {
  LOGIN_REQUIRED: "This video requires sign-in (age-restricted or private) - not supported yet",
  ERROR: "This video is unavailable",
  UNPLAYABLE: "This video can't be played outside YouTube",
}

export async function buildDownloadForVideo(videoId: string): Promise<{ url: string; filename: string }> {
  const html = await fetchWatchPageHtml(videoId)
  const playerResponse = extractPlayerResponse(html)

  if (playerResponse.playabilityStatus.status !== "OK") {
    const message = PLAYABILITY_ERROR_MESSAGES[playerResponse.playabilityStatus.status]
    throw new Error(message ?? playerResponse.playabilityStatus.reason ?? "This video can't be downloaded")
  }

  const format = selectBestProgressiveFormat(playerResponse.streamingData?.formats)
  const playerJsUrl = extractPlayerJsUrl(html)
  const url = await resolveFormatUrl(format, playerJsUrl)

  const title = playerResponse.videoDetails?.title ?? videoId
  const extension = format.mimeType.includes("webm") ? "webm" : "mp4"
  const filename = `${sanitizeFilename(title)}.${extension}`

  return { url, filename }
}

import { MessageType } from "./messages.js"
import type { DownloadVideoResponse } from "./messages.js"

const VIDEO_ID_PATTERN = /[?&]v=([a-zA-Z0-9_-]{11})/

const elStatus = document.querySelector<HTMLParagraphElement>("#status")
const elDownloadButton = document.querySelector<HTMLButtonElement>("#downloadButton")

await init()

async function init(): Promise<void> {
  if (!elStatus || !elDownloadButton) return

  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true })
  const videoId = activeTab?.url ? extractVideoId(activeTab.url) : undefined

  if (!videoId) {
    elStatus.textContent = "Open a YouTube video to download it"
    return
  }

  elStatus.textContent = "Ready to download"
  elDownloadButton.hidden = false
  elDownloadButton.addEventListener("click", () => handleDownloadClick(videoId))
}

function extractVideoId(url: string): string | undefined {
  return url.match(VIDEO_ID_PATTERN)?.[1]
}

async function handleDownloadClick(videoId: string): Promise<void> {
  if (!elStatus || !elDownloadButton) return

  elDownloadButton.disabled = true
  elStatus.textContent = "Downloading…"

  const response = (await chrome.runtime.sendMessage({ type: MessageType.DownloadVideo, videoId })) as DownloadVideoResponse

  elStatus.textContent = response.ok ? "Download started - check your downloads" : response.error
  elDownloadButton.disabled = false
}

import { buildDownloadForVideo } from "./youtube/download.js"
import { MessageType } from "./messages.js"
import type { DownloadVideoMessage, DownloadVideoResponse } from "./messages.js"

chrome.runtime.onMessage.addListener((message: unknown, _sender, sendResponse) => {
  if (!isDownloadVideoMessage(message)) return false

  handleDownloadVideo(message.videoId).then(sendResponse)
  return true
})

function isDownloadVideoMessage(message: unknown): message is DownloadVideoMessage {
  return typeof message === "object" && message !== null && (message as { type?: unknown }).type === MessageType.DownloadVideo
}

async function handleDownloadVideo(videoId: string): Promise<DownloadVideoResponse> {
  try {
    const { url, filename } = await buildDownloadForVideo(videoId)
    await chrome.downloads.download({ url, filename })
    return { ok: true }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Something went wrong" }
  }
}

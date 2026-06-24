export enum MessageType {
  DownloadVideo = "downloadVideo",
}

export type DownloadVideoMessage = {
  type: MessageType.DownloadVideo
  videoId: string
}

export type DownloadVideoResponse = { ok: true } | { ok: false; error: string }

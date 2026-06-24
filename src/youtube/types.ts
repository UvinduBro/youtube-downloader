export type VideoFormat = {
  itag: number
  mimeType: string
  height?: number
  width?: number
  url?: string
  signatureCipher?: string
}

export type PlayabilityStatus = {
  status: string
  reason?: string
}

export type PlayerResponse = {
  playabilityStatus: PlayabilityStatus
  streamingData?: {
    formats?: VideoFormat[]
  }
  videoDetails?: {
    title: string
  }
}

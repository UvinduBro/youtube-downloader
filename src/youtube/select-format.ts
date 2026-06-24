import type { VideoFormat } from "./types.js"

export function selectBestProgressiveFormat(formats: VideoFormat[] | undefined): VideoFormat {
  let best: VideoFormat | undefined

  for (const candidate of formats ?? []) {
    if (candidate.height === undefined) continue
    if (!best || candidate.height > (best.height ?? 0)) best = candidate
  }

  if (!best) throw new Error("This video has no combined video+audio stream - try a different video")

  return best
}

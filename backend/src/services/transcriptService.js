import { YoutubeTranscript } from "youtube-transcript";

export async function fetchTranscript(videoId) {
  try {
    const transcript = await YoutubeTranscript.fetchTranscript(videoId);
    const transcriptText = transcript
      .map((chunk) => chunk.text?.replace(/\s+/g, " ").trim())
      .filter(Boolean)
      .join(" ");

    return {
      available: transcriptText.length > 0,
      transcriptText,
      segmentCount: transcript.length,
    };
  } catch (_error) {
    return {
      available: false,
      transcriptText: "",
      segmentCount: 0,
    };
  }
}


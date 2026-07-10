import Groq from "groq-sdk";
import { fetchTranscript } from "./transcriptService.js";

function getGroqApiKey() {
  return process.env.GROQ_API_KEY;
}

function getGroqModel() {
  return process.env.GROQ_MODEL || "openai/gpt-oss-20b";
}

function getGroqClient() {
  const groqApiKey = getGroqApiKey();
  return groqApiKey ? new Groq({ apiKey: groqApiKey }) : null;
}

function splitIntoSentences(text) {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 40);
}

function inferDifficulty(title, transcriptText) {
  const joined = `${title} ${transcriptText}`.toLowerCase();
  if (/(advanced|system design|optimization|derivation|internals)/.test(joined)) {
    return "Advanced";
  }

  if (/(beginner|introduction|basics|roadmap|getting started)/.test(joined)) {
    return "Beginner";
  }

  return "Intermediate";
}

function buildFallbackSummary(video, transcriptText) {
  const sourceText = transcriptText || video.description || video.title;
  const sentences = splitIntoSentences(sourceText);
  const takeaways = sentences.slice(0, 3);
  const tlDr =
    sentences[0] ||
    `${video.title} is a high-signal tutorial from ${video.channelTitle} with a ${video.likabilityRatio}% likability ratio.`;

  return {
    provider: "fallback",
    tlDr: tlDr.slice(0, 260),
    keyTakeaways:
      takeaways.length > 0
        ? takeaways
        : [
            "The transcript was unavailable, so the summary is based on the public video metadata.",
            "This video ranked highly because its like-to-view ratio suggests strong learner satisfaction.",
            "Use the watch link to validate depth, pace, and whether the instructor matches your level.",
          ],
    whyItMatters: `This video stands out because learners engaged positively with it, giving TubeTrend AI a strong confidence signal for ${video.channelTitle}.`,
    difficulty: inferDifficulty(video.title, transcriptText),
    transcriptHighlights: takeaways.slice(0, 2),
  };
}

async function buildGroqSummary(video, transcriptText) {
  const client = getGroqClient();
  const prompt = `
You are summarizing an educational YouTube transcript for students.
Return strict JSON with keys:
- tlDr: string
- keyTakeaways: string[]
- whyItMatters: string
- difficulty: string
- transcriptHighlights: string[]

Use concise, factual language. Avoid marketing fluff.

Video title: ${video.title}
Channel: ${video.channelTitle}
Likability ratio: ${video.likabilityRatio}%
Transcript:
${transcriptText.slice(0, 12000)}
`;

  const completion = await client.chat.completions.create({
    model: getGroqModel(),
    response_format: { type: "json_object" },
    temperature: 0.2,
    messages: [
      {
        role: "system",
        content:
          "You summarize educational videos and return valid JSON only.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error("Groq returned an empty summary payload");
  }

  const parsed = JSON.parse(content);
  return {
    provider: "groq",
    tlDr: parsed.tlDr,
    keyTakeaways: parsed.keyTakeaways || [],
    whyItMatters: parsed.whyItMatters,
    difficulty: parsed.difficulty,
    transcriptHighlights: parsed.transcriptHighlights || [],
  };
}

export async function generateSummary(video) {
  const transcript = await fetchTranscript(video.id);
  const summary = getGroqClient() && transcript.available
    ? await buildGroqSummary(video, transcript.transcriptText)
    : buildFallbackSummary(video, transcript.transcriptText);

  return {
    ...summary,
    transcriptAvailable: transcript.available,
    transcriptWordCount: transcript.transcriptText
      ? transcript.transcriptText.split(/\s+/).length
      : 0,
    transcriptPreview: transcript.transcriptText.slice(0, 320),
  };
}

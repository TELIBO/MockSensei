import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

const MAX_AUDIO_SIZE = 25 * 1024 * 1024;

export async function POST(request) {
  try {
    if (!auth().userId) {
      return NextResponse.json(
        { error: "You must be signed in to record an answer." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (
      !file ||
      typeof file === "string" ||
      typeof file.size !== "number" ||
      typeof file.arrayBuffer !== "function" ||
      file.size === 0
    ) {
      return NextResponse.json(
        { error: "A non-empty audio file is required." },
        { status: 400 }
      );
    }

    if (file.size > MAX_AUDIO_SIZE) {
      return NextResponse.json(
        { error: "The recording is too large. Keep it under 25 MB." },
        { status: 413 }
      );
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is not configured." },
        { status: 500 }
      );
    }

    const groqFormData = new FormData();
    groqFormData.append(
      "file",
      file,
      file.name || (file.type.includes("mp4") ? "answer.mp4" : "answer.webm")
    );
    groqFormData.append(
      "model",
      process.env.GROQ_TRANSCRIPTION_MODEL || "whisper-large-v3"
    );
    groqFormData.append("response_format", "verbose_json");

    const response = await fetch(
      "https://api.groq.com/openai/v1/audio/transcriptions",
      {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
        body: groqFormData,
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            data?.error?.message ||
            `Groq transcription failed with status ${response.status}.`,
        },
        { status: response.status }
      );
    }

    const segments = Array.isArray(data?.segments) ? data.segments : [];
    const hasSpeechConfidence = segments.some(
      (segment) => typeof segment?.no_speech_prob === "number"
    );
    const speechSegments = segments.filter(
      (segment) =>
        typeof segment?.no_speech_prob === "number" &&
        segment.no_speech_prob < 0.6
    );
    if (
      typeof data?.text !== "string" ||
      !data.text.trim() ||
      (hasSpeechConfidence && speechSegments.length === 0)
    ) {
      return NextResponse.json(
        { error: "No speech was detected in the recording. Try again." },
        { status: 422 }
      );
    }

    return NextResponse.json({ text: data.text.trim() });
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || "Failed to transcribe the recording." },
      { status: 500 }
    );
  }
}

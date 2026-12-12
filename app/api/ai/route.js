import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

export async function POST(request) {
  try {
    if (!auth().userId) {
      return NextResponse.json(
        { error: "You must be signed in to generate an AI response." },
        { status: 401 }
      );
    }

    const { prompt } = await request.json();

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "A prompt string is required." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is not configured." },
        { status: 500 }
      );
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.7,
          max_completion_tokens: 8192,
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            data?.error?.message ||
            `Groq request failed with status ${response.status}.`,
        },
        { status: response.status }
      );
    }

    const text = data?.choices?.[0]?.message?.content;
    if (!text) {
      return NextResponse.json(
        { error: "Groq returned an empty response." },
        { status: 502 }
      );
    }

    return NextResponse.json({ text });
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || "Failed to generate an AI response." },
      { status: 500 }
    );
  }
}

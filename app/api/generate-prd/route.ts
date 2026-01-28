import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export const runtime = "edge"; // Use Edge Runtime for streaming

/**
 * API Route: /api/generate-prd
 * Streams PRD generation from Gemini API
 * API key provided by client via Settings Dialog
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { systemPrompt, userPrompt, model = "gemini-2.5-flash", temperature = 0.5, apiKey } = body;

    if (!apiKey) {
      return NextResponse.json(
        { error: "API key required. Please set your API key in Settings." },
        { status: 400 }
      );
    }

    if (!systemPrompt || !userPrompt) {
      return NextResponse.json(
        { error: "Missing required fields: systemPrompt, userPrompt" },
        { status: 400 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const geminiModel = genAI.getGenerativeModel({
      model,
      generationConfig: {
        temperature,
      },
    });

    const fullPrompt = `${systemPrompt}\n\n---\n\nUser Input:\n${userPrompt}`;

    // Stream the response
    const result = await geminiModel.generateContentStream(fullPrompt);

    // Create a ReadableStream to send chunks to the client
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result.stream) {
            const text = chunk.text();
            controller.enqueue(encoder.encode(text));
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (error: unknown) {
    console.error("API Error (generate-prd):", error);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const err = error as any;
    const status = err?.status || 500;
    const message = err?.message || "Internal server error";

    return NextResponse.json(
      { error: message },
      { status }
    );
  }
}

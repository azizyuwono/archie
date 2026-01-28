import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * API Route: /api/generate-assets
 * Generates code assets (Master Prompt + .cursorrules) via Gemini API
 * API key provided by client via Settings Dialog
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { systemPrompt, userPrompt, model = "gemini-2.5-flash", temperature = 0.2, apiKey } = body;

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
        responseMimeType: "application/json",
        temperature,
      },
    });

    const fullPrompt = `${systemPrompt}\n\n---\n\nUser Input:\n${userPrompt}`;

    const result = await geminiModel.generateContent(fullPrompt);
    const response = await result.response;
    const text = response.text();

    // Parse JSON from the response
    let json;
    try {
      // Extract JSON from markdown code blocks if present
      const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
      if (fenceMatch) {
        json = JSON.parse(fenceMatch[1].trim());
      } else {
        json = JSON.parse(text);
      }
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError, "Raw text:", text.slice(0, 200));
      return NextResponse.json(
        { error: "Failed to parse AI response as JSON" },
        { status: 500 }
      );
    }

    return NextResponse.json(json);
  } catch (error: unknown) {
    console.error("API Error (generate-assets):", error);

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

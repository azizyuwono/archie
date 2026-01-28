import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * API Route: /api/validate-key
 * Validates Gemini API key using zero-cost countTokens method
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { model = "gemini-2.5-flash", apiKey } = body;

    if (!apiKey) {
      return NextResponse.json(
        { valid: false, error: "API key required. Please set your API key in Settings." },
        { status: 400 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const geminiModel = genAI.getGenerativeModel({ model });

    // Zero-cost validation using countTokens
    await geminiModel.countTokens("validate");

    return NextResponse.json({ valid: true });
  } catch (error: unknown) {
    console.error("API Key Validation Error:", error);
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const err = error as any;
    return NextResponse.json(
      { valid: false, error: err?.message || "Validation failed" },
      { status: 400 }
    );
  }
}

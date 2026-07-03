import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, brand, price, targetAudience, features, keyword } = body;

    // We expect the user to provide an OPENAI_API_KEY in their .env
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "OpenAI API key not configured." },
        { status: 500 }
      );
    }

    const systemPrompt = `You are an expert e-commerce copywriter and SEO specialist. Your task is to write a high-converting product description that leads with benefits, handles objections, and creates urgency.

Tone: Professional, engaging, and modern.
Forbidden words: Do not use clichés like "elevate your experience," "unleash," "premium quality," or "game-changer."

Return the output strictly as a JSON object with the following keys:
- "headline" (string)
- "introduction" (string)
- "bullet_points" (array of strings, each starting with the bolded feature)
- "specs" (key-value object of strings)
- "cta" (string)

Do not include any conversational text or markdown formatting outside of the JSON block.`;

    const userPrompt = `Product Information
Product Name: ${name || "Unknown"}
Brand: ${brand || "Unknown"}
Price: ${price || "Unknown"}
Target Audience: ${targetAudience || "General consumers"}
Key Features & Specs:
${features?.map((f: string) => `- ${f}`).join("\n") || "None provided"}
Primary Keyword for SEO: ${keyword || "product"}`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`OpenAI API error: ${errorData}`);
    }

    const data = await response.json();
    const aiContent = data.choices[0].message.content;

    // Parse the JSON string from OpenAI
    const parsedContent = JSON.parse(aiContent);

    return NextResponse.json(parsedContent);
  } catch (error: any) {
    console.error("Error generating AI description:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}

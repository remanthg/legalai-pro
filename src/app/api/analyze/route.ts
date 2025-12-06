import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';
// @ts-ignore
import PDFParser from 'pdf2json';

// Initialize Groq SDK
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // 1. Process File (Extract Text)
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const text = await new Promise<string>((resolve, reject) => {
      const parser = new PDFParser(null, 1);
      parser.on('pdfParser_dataError', (errData: any) => reject(errData.parserError));
      parser.on('pdfParser_dataReady', () => resolve((parser as any).getRawTextContent()));
      parser.parseBuffer(buffer);
    });

    // 2. AI Analysis using Groq
    // Using Mixtral-8x7b-32768 for high-quality, fast analysis
    const systemPrompt = `
    You are 'Athena', an AI legal assistant specialized in contract analysis. Your goal is to analyze the provided contract text and identify risks, explaining them in plain English.
    
    You MUST return ONLY a raw JSON object with this exact structure, ensuring all values are properly escaped and the JSON is valid:
    {
      "summary": "Brief executive summary of the document (max 3 sentences)",
      "risks": [
        { 
            "severity": "High" | "Medium" | "Low", 
            "clause": "Quote the exact legalese (max 20 words)", 
            "explanation": "Plain English explanation", 
            "recommendation": "What to negotiate or change" 
        }
      ],
      "score": 0-100 (Integer where 100 is safest)
    }
    `;

    // Truncate text to fit the model's context window (32k tokens for Mixtral)
    const truncatedText = text.slice(0, 20000);

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: `Analyze the following contract text: \n\n ${truncatedText}`
        }
      ],
      model: "openai/gpt-oss-20b", // Fast and capable model
      response_format: { type: "json_object" }, // Requesting JSON output
    });

    // Groq's JSON output should be clean, allowing direct parsing
    const textResponse = completion.choices[0]?.message?.content?.trim() || "{}";
    
    // Ensure the response is valid JSON
    const analysis = JSON.parse(textResponse);

    return NextResponse.json({ success: true, analysis });

  } catch (error) {
    console.error('Analysis failed:', error);
    // Return the specific error if it's an API error
    return NextResponse.json({ error: 'Analysis failed', details: (error as Error).message }, { status: 500 });
  }
}
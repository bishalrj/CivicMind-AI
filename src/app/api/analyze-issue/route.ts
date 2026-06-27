import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { ai, DEFAULT_GEMINI_MODEL } from '@/lib/gemini';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { imageBase64, mimeType, location, description, latitude, longitude } = body;

    if (!imageBase64) {
      return NextResponse.json({ success: false, error: "Image is required" }, { status: 400 });
    }

    let resolvedLocation = location;
    if (latitude && longitude) {
      try {
        const nomRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`, {
          headers: { 'User-Agent': 'CivicMindAI/1.0' }
        });
        if (nomRes.ok) {
          const nomData = await nomRes.json();
          if (nomData && nomData.display_name) {
            const parts = nomData.display_name.split(',').map((p: string) => p.trim());
            resolvedLocation = parts.slice(0, 2).join(', ');
          } else {
            resolvedLocation = location || "Location Unavailable";
          }
        } else {
          resolvedLocation = location || "Location Unavailable";
        }
      } catch (err) {
        console.error("Reverse geocoding error:", err);
        resolvedLocation = location || "Location Unavailable";
      }
    } else {
      resolvedLocation = location || "Location Unavailable";
    }

    const prompt = `
      Analyze the provided image and description to report a civic issue.
      Description provided by user: "${description || 'None'}"
      Location of issue: "${resolvedLocation}"
      
      Respond with ONLY a JSON object containing the following fields:
      - category (string): best matching category (e.g., "Infrastructure", "Sanitation", "Utilities", "Safety", "Roadways")
      - severity (string): "Low", "Medium", "High", or "Critical"
      - urgency_score (number): 1-100 indicating how urgently it needs fixing
      - ai_summary (string): A short 1-2 sentence professional summary of the issue
      - recommended_action (string): Next step for the city department
      - automated_insights (array of strings): 2-3 specific observations from the image (e.g., "Graffiti on public property", "Pothole is approx 2ft wide")
    `;

    const response = await ai.models.generateContent({
      model: DEFAULT_GEMINI_MODEL,
      contents: [
        prompt,
        {
          inlineData: {
            data: imageBase64,
            mimeType: mimeType || "image/jpeg"
          }
        }
      ],
      config: {
        responseMimeType: "application/json",
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini");
    }

    const aiResult = JSON.parse(resultText);

    const newId = `ISS-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
    
    const newIssue = {
      id: newId,
      category: aiResult.category || 'Uncategorized',
      severity: aiResult.severity || 'Medium',
      status: 'Reported',
      location: resolvedLocation,
      latitude: latitude || null,
      longitude: longitude || null,
      description: description || aiResult.ai_summary || '',
      image_url: `data:${mimeType || "image/jpeg"};base64,${imageBase64}`,
      ai_summary: aiResult.ai_summary,
      urgency_score: aiResult.urgency_score,
      recommended_action: aiResult.recommended_action,
      automated_insights: aiResult.automated_insights || [],
    };

    const { error: dbError } = await supabase.from('issues').insert(newIssue);

    if (dbError) {
      console.error("Supabase Error:", dbError);
      throw new Error(`Failed to save to database: ${dbError.message}`);
    }

    return NextResponse.json({ success: true, id: newId, issue: newIssue });
  } catch (error: any) {
    console.error("Gemini AI Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

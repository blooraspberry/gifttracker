import { NextRequest, NextResponse } from "next/server";

type FriendSummaryPayload = {
  friend: {
    name: string;
    relationship?: string | null;
    notes?: string | null;
    likes?: string | null;
    dislikes?: string | null;
  };
  gifts: Array<{
    gift_name: string;
    category?: string | null;
    occasion?: string | null;
    notes?: string | null;
    date_received?: string | null;
  }>;
  giftIdeas: Array<{
    idea_title: string;
    notes?: string | null;
    price_range?: string | null;
    status?: string | null;
  }>;
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as FriendSummaryPayload;

    const prompt = `
You are helping summarize a person's gift preferences for a personal gift tracker app.

Return JSON with this shape:
{
  "summary": "2-4 sentence taste summary",
  "giftStrategy": ["bullet 1", "bullet 2", "bullet 3"],
  "avoid": ["thing 1", "thing 2", "thing 3"]
}

Friend:
Name: ${body.friend.name}
Relationship: ${body.friend.relationship ?? ""}
Likes: ${body.friend.likes ?? ""}
Dislikes: ${body.friend.dislikes ?? ""}
Notes: ${body.friend.notes ?? ""}

Past gifts:
${body.gifts
  .map(
    (g, i) =>
      `${i + 1}. ${g.gift_name}; category=${g.category ?? ""}; occasion=${g.occasion ?? ""}; notes=${g.notes ?? ""}; date=${g.date_received ?? ""}`
  )
  .join("\n")}

Gift ideas:
${body.giftIdeas
  .map(
    (g, i) =>
      `${i + 1}. ${g.idea_title}; price_range=${g.price_range ?? ""}; status=${g.status ?? ""}; notes=${g.notes ?? ""}`
  )
  .join("\n")}

Be specific. If the data is sparse, say so briefly and make cautious suggestions.
Only return valid JSON.
`.trim();

    const ollamaResp = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "qwen2.5-coder:3b",
        prompt,
        stream: false,
        format: "json",
      }),
    });

    if (!ollamaResp.ok) {
      const text = await ollamaResp.text();
      return NextResponse.json(
        { error: `Ollama request failed: ${text}` },
        { status: 500 }
      );
    }

    const data = await ollamaResp.json();
    const parsed = JSON.parse(data.response);

    return NextResponse.json(parsed);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to generate friend summary." },
      { status: 500 }
    );
  }
}
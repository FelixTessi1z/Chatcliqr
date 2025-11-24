import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';
import { NextRequest, NextResponse } from 'next/server';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!
});

export async function POST(req: NextRequest) {
  try {
    const { message, bot_id } = await req.json();

    const demoBotId = process.env.NEXT_PUBLIC_DEMO_BOT_ID!;
    const isDemo = bot_id === demoBotId;

    // Fetch bot
    const { data: bot } = await supabase
      .from("bots")
      .select("instructions, name")
      .eq("id", bot_id)
      .single();

    if (!bot) {
      return NextResponse.json({ error: "Bot not found" }, { status: 404 });
    }

    // Embeddings search (optional for now)
    let context = "";

    // Hybrid routing
    const useMini =
      message.length < 200
        ? true
        : false;

    const model = useMini ? "gpt-5-mini" : "gpt-5";

    const completion = await openai.chat.completions.create({
      model,
      messages: [
        {
          role: "system",
          content: bot.instructions + "\nContext: " + context
        },
        { role: "user", content: message }
      ],
      max_tokens: 200,
    });

    const reply = completion.choices[0].message.content;

    // Log only if NOT demo
    if (!isDemo) {
      await supabase.from("bot_messages").insert({
        bot_id,
        user_message: message,
        bot_response: reply,
        model_used: model
      });
    }

    return NextResponse.json({ reply, model_used: model });

  } catch (err) {
    console.error(err);
    return NextResponse.json({ reply: "Something went wrong." });
  }
}

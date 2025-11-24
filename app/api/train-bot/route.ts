import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';
import { NextRequest, NextResponse } from 'next/server';

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

export async function POST(request: NextRequest) {
  try {
    const { bot_id, sources } = await request.json();

    // Chunk sources
    const chunks = sources.flatMap((source: { content: string }) => 
      source.content.split('\n\n').filter((chunk: string) => chunk.length > 50).slice(0, 20)
    );

    // Embeddings
    const embeddings = await Promise.all(
      chunks.map(async (chunk: string) => {
        const response = await openai.embeddings.create({
          model: 'text-embedding-3-small',
          input: chunk,
        });
        return { chunk, embedding: response.data[0].embedding };
      })
    );

    // Store
    const { error } = await supabase
      .from('embeddings')
      .insert(embeddings.map((e: { chunk: string; embedding: number[] }) => ({ 
        bot_id, 
        chunk_text: e.chunk, 
        embedding: e.embedding 
      })));

    if (error) throw error;

    return NextResponse.json({ success: true, chunks: embeddings.length });
  } catch (error) {
    console.error('Training error:', error);
    return NextResponse.json({ error: 'Training failed' }, { status: 500 });
  }
}
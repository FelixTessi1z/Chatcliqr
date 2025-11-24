'use client';
import { useState } from 'react';
import Link from 'next/link';  // Added import for Link
import { supabase } from '@/lib/supabaseClient';  // Adjust if needed
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Bot {
  id: string;
  name: string;
}

export default function CreateBot() {
  const [name, setName] = useState('');
  const [instructions, setInstructions] = useState('');
  const [sources, setSources] = useState('');  // Comma-separated URLs/text
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [bot, setBot] = useState<Bot | null>(null);  // Scoped bot state

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      alert('Login required');
      setLoading(false);
      return;
    }

    // Insert bot
    const { data, error } = await supabase
      .from('bots')
      .insert([{ user_id: user.id, name, instructions }])
      .select()
      .single();

    if (error) {
      alert(error.message);
      setLoading(false);
      return;
    }

    setBot(data);  // Set scoped bot

    // Train (sources as array)
    const sourceArray = sources.split(',').map(s => ({ type: 'text', content: s.trim() }));
    await fetch('/api/train-bot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bot_id: data.id, sources: sourceArray }),
    });

    setSuccess(true);
    setLoading(false);
  };

  if (success && bot) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Success!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>Bot "{bot.name}" created! ID: {bot.id}</p>
            <Button asChild>
              <Link href={`/bots/${bot.id}`}>
                Preview Bot
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create Your Bot</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-4">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Bot Name"
              className="w-full p-2 border rounded"
              required
            />
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Instructions (e.g., 'You are a helpful support bot.')"
              className="w-full p-2 border rounded h-24"
              required
            />
            <input
              value={sources}
              onChange={(e) => setSources(e.target.value)}
              placeholder="Sources (URLs or text, comma-separated)"
              className="w-full p-2 border rounded"
            />
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Creating...' : 'Create & Train Bot'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
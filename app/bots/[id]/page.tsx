'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

interface Message {
  user: string;
  bot: string;
}

export default function BotPreview({ params }: { params: { id: string } }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');

  const sendMessage = async () => {
    if (!input.trim()) return;

    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: input, bot_id: params.id }),
    });

    if (!response.ok) {
      console.error('Error:', await response.text());
      return;
    }

    const { reply } = await response.json();
    setMessages([...messages, { user: input, bot: reply }]);
    setInput('');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="glass p-4 border-b">
        <h1 className="text-2xl font-bold">Chatcliqr Preview</h1>
        <p className="text-muted-foreground">Chat with your bot (ID: {params.id})</p>
      </header>
      <div className="flex-1 p-4 max-w-2xl mx-auto space-y-4 overflow-y-auto">
        {messages.map((msg, i) => (
          <div key={i} className="space-y-2">
            <p className="text-blue-600"><strong>You:</strong> {msg.user}</p>
            <p className="bg-card p-3 rounded-lg"><strong>Bot:</strong> {msg.bot}</p>
          </div>
        ))}
      </div>
      <div className="p-4 border-t bg-background">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 p-3 border rounded-lg focus:ring-primary"
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          />
          <button onClick={sendMessage} className="px-6 py-3 bg-primary text-primary-foreground rounded-lg">
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
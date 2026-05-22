import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, X, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { MarketData } from '../types';

interface Message {
  role: 'user' | 'model';
  content: string;
}

interface AIChatProps {
  dashboardData: MarketData | null;
  isOpen: boolean;
  onClose: () => void;
}

export const AIChat: React.FC<AIChatProps> = ({ dashboardData, isOpen, onClose }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: 'Good morning. I am your Treasury Risk Advisor. How can I assist you with today\'s market overview or multi-shock simulations?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          dashboardData,
          history: messages
        })
      });

      const data = await response.json();
      if (data.text) {
        setMessages(prev => [...prev, { role: 'model', content: data.text }]);
      } else {
        throw new Error('No response from AI');
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', content: 'I apologize, but my reasoning engine is currently unavailable. Please verify API configurations.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-16 right-6 w-96 h-[500px] bg-ey-charcoal border border-ey-yellow/30 shadow-2xl rounded-sm z-[100] flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
      <div className="bg-ey-charcoal-light p-4 border-b border-white/10 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Bot size={18} className="text-ey-yellow" />
          <span className="ey-header text-xs">CFO ADVISOR</span>
        </div>
        <button onClick={onClose} className="text-ey-mid-gray hover:text-white transition-colors">
          <X size={18} />
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-white/10">
        {messages.map((m, i) => (
          <div key={i} className={cn("flex gap-3", m.role === 'user' ? "flex-row-reverse" : "flex-row")}>
            <div className={cn(
              "w-8 h-8 rounded-sm flex items-center justify-center flex-shrink-0 border",
              m.role === 'user' ? "bg-ey-yellow/10 border-ey-yellow/20" : "bg-white/5 border-white/10"
            )}>
              {m.role === 'user' ? <User size={14} className="text-ey-yellow" /> : <Bot size={14} className="text-white" />}
            </div>
            <div className={cn(
              "p-3 rounded-sm text-[11px] leading-relaxed max-w-[80%]",
              m.role === 'user' ? "bg-ey-yellow text-ey-charcoal font-medium" : "bg-white/5 text-ey-light-gray"
            )}>
              {m.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-sm flex items-center justify-center bg-white/5 border border-white/10">
              <Loader2 size={14} className="text-ey-yellow animate-spin" />
            </div>
            <div className="p-3 rounded-sm bg-white/5 text-[11px] text-ey-mid-gray">
              Analyzing patterns...
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-ey-charcoal-light border-t border-white/10 flex gap-2">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask for summary or pattern insights..."
          className="flex-1 bg-ey-charcoal border border-white/10 p-2 text-[11px] text-white focus:outline-none focus:border-ey-yellow/50 transition-colors"
        />
        <button 
          onClick={handleSend}
          disabled={isLoading}
          className="bg-ey-yellow text-ey-charcoal p-2 rounded-sm disabled:opacity-50 hover:bg-ey-yellow-dark transition-colors"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
};

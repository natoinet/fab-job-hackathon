import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, GapAnalysisReport, StrategyPlan } from '../types';
import { generateTailleurGreeting, runTailleurChat } from '../services/geminiService';
import ComicButton from './ComicButton';
import { Send, MessageSquare, Loader2, User, Scissors } from 'lucide-react';

interface TailleurChatProps {
  currentCV: string;
  analysis: GapAnalysisReport;
  strategy: StrategyPlan;
  onUpdateCV: (newCV: string) => void;
}

const TailleurChat: React.FC<TailleurChatProps> = ({ currentCV, analysis, strategy, onUpdateCV }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initChat = async () => {
      setIsLoading(true);
      try {
        const greeting = await generateTailleurGreeting(analysis);
        setMessages([{ role: 'model', text: greeting }]);
      } catch (e) {
        console.error("Failed to generate greeting", e);
        setMessages([{ role: 'model', text: "The Tailleur is ready for adjustments. What would you like to tweak?" }]);
      } finally {
        setIsLoading(false);
      }
    };
    initChat();
  }, [analysis]); // Run once when analysis changes (new mission)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const response = await runTailleurChat(
        currentCV, 
        messages, 
        userMsg, 
        analysis, 
        strategy
      );

      setMessages(prev => [...prev, { role: 'model', text: response.message }]);
      
      if (response.updatedCV) {
        onUpdateCV(response.updatedCV);
      }
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'model', text: "My sewing machine jammed (Network Error). Could you say that again?" }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-4 border-black bg-white shadow-comic mt-8">
      {/* Header */}
      <div className="bg-hero-dark text-white p-3 flex items-center justify-between border-b-4 border-black">
        <div className="flex items-center gap-2">
            <div className="bg-pink-500 p-1 rounded-full border border-white">
                <Scissors className="w-4 h-4 text-white" />
            </div>
            <span className="font-bangers tracking-wider text-lg">Chat with The Tailleur</span>
        </div>
        <div className="text-xs font-mono text-gray-400 uppercase">Secure Line Active</div>
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="h-64 overflow-y-auto p-4 space-y-4 bg-gray-50"
      >
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 items-end ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
             
             {/* Tailleur Avatar */}
             {msg.role === 'model' && (
                 <div className="w-10 h-10 rounded-full bg-pink-500 border-2 border-black flex items-center justify-center flex-shrink-0">
                     <Scissors className="w-5 h-5 text-white" />
                 </div>
             )}

             <div className={`
                max-w-[80%] p-3 rounded-lg border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]
                ${msg.role === 'user' ? 'bg-blue-100 text-right text-black' : 'bg-gray-900 text-gray-100 border-gray-700'}
             `}>
                <div className="flex items-center gap-2 mb-1 border-b border-gray-400 pb-1 text-xs font-bold uppercase opacity-70">
                    {msg.role === 'user' ? (
                        <>
                            <span>You</span>
                        </>
                    ) : (
                        <>
                            <span>The Tailleur</span>
                        </>
                    )}
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
             </div>

             {/* User Avatar */}
             {msg.role === 'user' && (
                 <div className="w-10 h-10 rounded-full bg-blue-500 border-2 border-black flex items-center justify-center flex-shrink-0">
                     <User className="w-6 h-6 text-white" />
                 </div>
             )}

          </div>
        ))}
        {isLoading && (
            <div className="flex gap-3 items-end justify-start">
                 <div className="w-10 h-10 rounded-full bg-pink-500 border-2 border-black flex items-center justify-center flex-shrink-0">
                     <Scissors className="w-5 h-5 text-white animate-spin" />
                 </div>
                 <div className="bg-gray-900 text-gray-100 p-3 rounded-lg border-2 border-black flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-pink-500" />
                    <span className="text-xs font-bold text-gray-400">Stitching...</span>
                 </div>
            </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-3 border-t-4 border-black bg-gray-100 flex gap-2">
        <input 
            type="text"
            className="flex-1 border-2 border-gray-400 p-2 focus:border-black focus:outline-none font-comic text-sm"
            placeholder="Type your reply here..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
        />
        <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="bg-hero-blue text-white p-2 border-2 border-black hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm active:translate-y-1 active:shadow-none"
        >
            <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default TailleurChat;
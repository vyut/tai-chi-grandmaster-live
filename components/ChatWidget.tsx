import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Loader2, User, Sparkles } from 'lucide-react';
import { ChatService } from '../services/chatService';
import { GenerateContentResponse } from '@google/genai';
import ReactMarkdown from 'react-markdown';

interface Message {
  id: string;
  sender: 'user' | 'model';
  text: string;
  isStreaming?: boolean;
}

const SilkReelingVisualizer: React.FC = () => (
  <div className="mt-4 mb-2 p-4 bg-white/50 rounded-xl border border-stone-200 shadow-sm animate-in fade-in slide-in-from-bottom-2">
    <div className="grid grid-cols-2 gap-4">
      {/* Shun Chan Panel */}
      <div className="bg-rice-paper p-3 rounded-lg flex flex-col items-center border border-stone-100 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-1">
          <div className="w-2 h-2 rounded-full bg-silk-red/20 group-hover:bg-silk-red transition-colors"></div>
        </div>
        <span className="font-serif font-bold text-silk-red mb-1">Shun (In)</span>
        <div className="text-[10px] text-stone-500 mb-2 font-mono">Little Finger Leads</div>
        <div className="relative w-12 h-12 flex items-center justify-center">
             {/* Spiral Icon */}
             <svg viewBox="0 0 24 24" className="w-full h-full text-stone-300 absolute animate-spin-slow-reverse">
                <path fill="currentColor" d="M12,2A10,10 0 1,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 1,1 20,12A8,8 0 0,1 12,20Z" opacity="0.2"/>
                <path fill="currentColor" d="M12 6C8.69 6 6 8.69 6 12S8.69 18 12 18 18 15.31 18 12 15.31 6 12 6M12 16C9.79 16 8 14.21 8 12S9.79 8 12 8 16 9.79 16 12 16Z" />
             </svg>
             <div className="z-10 text-2xl animate-shun">🤙</div>
        </div>
        <div className="text-[9px] text-stone-400 mt-2 text-center">Palm Down ➝ Up</div>
      </div>

      {/* Ni Chan Panel */}
      <div className="bg-rice-paper p-3 rounded-lg flex flex-col items-center border border-stone-100 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-1">
          <div className="w-2 h-2 rounded-full bg-bamboo-green/20 group-hover:bg-bamboo-green transition-colors"></div>
        </div>
        <span className="font-serif font-bold text-bamboo-green mb-1">Ni (Out)</span>
        <div className="text-[10px] text-stone-500 mb-2 font-mono">Thumb Leads</div>
        <div className="relative w-12 h-12 flex items-center justify-center">
             {/* Spiral Icon */}
             <svg viewBox="0 0 24 24" className="w-full h-full text-stone-300 absolute animate-spin-slow">
                <path fill="currentColor" d="M12,2A10,10 0 1,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 1,1 20,12A8,8 0 0,1 12,20Z" opacity="0.2"/>
                <path fill="currentColor" d="M12 6C8.69 6 6 8.69 6 12S8.69 18 12 18 18 15.31 18 12 15.31 6 12 6M12 16C9.79 16 8 14.21 8 12S9.79 8 12 8 16 9.79 16 12 16Z" />
             </svg>
             <div className="z-10 text-2xl animate-ni">👍</div>
        </div>
         <div className="text-[9px] text-stone-400 mt-2 text-center">Palm Up ➝ Down</div>
      </div>
    </div>
    <style>{`
      @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      @keyframes spin-slow-reverse { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
      
      /* Subtle rotation to mimic pinky lead twisting */
      @keyframes shun-action { 
        0%, 100% { transform: rotate(0deg) scale(1); }
        50% { transform: rotate(-20deg) scale(1.1); } 
      }
      
      /* Subtle rotation to mimic thumb lead twisting */
      @keyframes ni-action { 
        0%, 100% { transform: rotate(0deg) scale(1); }
        50% { transform: rotate(20deg) scale(1.1); } 
      }
      
      .animate-spin-slow { animation: spin-slow 8s linear infinite; }
      .animate-spin-slow-reverse { animation: spin-slow-reverse 8s linear infinite; }
      .animate-shun { animation: shun-action 3s ease-in-out infinite; }
      .animate-ni { animation: ni-action 3s ease-in-out infinite; }
    `}</style>
  </div>
);

const CloudHandAnimation: React.FC = () => (
  <div className="mt-4 mb-2 p-6 bg-rice-paper rounded-xl border border-stone-200 shadow-inner flex flex-col items-center animate-in fade-in zoom-in duration-500">
    <div className="text-[10px] font-serif text-stone-500 uppercase tracking-widest mb-4">Master Li's Demonstration: Right Hand</div>
    <div className="relative w-48 h-48">
      {/* Background Zones */}
      <div className="absolute inset-0 rounded-full border border-stone-100"></div>
      
      {/* Upper Arc (Ni - Yang/Out - Red Tone) */}
      <div className="absolute inset-0 rounded-full border-t-2 border-r-2 border-transparent border-t-silk-red/20 border-r-silk-red/10 rotate-[-45deg]"></div>
      
      {/* Lower Arc (Shun - Yin/In - Green Tone) */}
      <div className="absolute inset-0 rounded-full border-b-2 border-l-2 border-transparent border-b-bamboo-green/20 border-l-bamboo-green/10 rotate-[-45deg]"></div>

      {/* Axis */}
      <div className="absolute top-1/2 left-1/2 w-3 h-3 bg-stone-300 rounded-full -translate-x-1/2 -translate-y-1/2 z-10 shadow-sm flex items-center justify-center">
        <div className="w-1 h-1 bg-stone-500 rounded-full"></div>
      </div>
      
      {/* Moving Hand Container - Rotates */}
      <div className="absolute inset-0 animate-spin-slow">
        {/* Hand - Positioned at top (0 deg) which rotates around */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
             <div className="w-12 h-12 text-rice-paper rounded-full flex flex-col items-center justify-center shadow-lg text-xl font-bold animate-palm-flip z-20 border-[3px] border-white transition-colors duration-300">
               <span className="drop-shadow-sm">✋</span>
             </div>
        </div>
      </div>

      {/* Static Directional Labels */}
      <div className="absolute top-4 right-4 text-silk-red/70 text-[10px] font-mono font-bold text-right leading-tight">
        Ni (Out)<br/>
        <span className="text-[8px] font-normal opacity-70">Thumb Lead</span>
      </div>
      <div className="absolute bottom-4 left-4 text-bamboo-green/70 text-[10px] font-mono font-bold text-left leading-tight">
        Shun (In)<br/>
        <span className="text-[8px] font-normal opacity-70">Pinky Lead</span>
      </div>
    </div>
    
    {/* Key Cue */}
    <div className="mt-6 flex flex-col items-center gap-1 w-full px-4">
       <span className="text-xs text-stone-600 font-serif italic text-center w-full">
        "Weight shift drives the waist, waist drives the hand."
       </span>
       <div className="flex gap-1.5 mt-2">
         <span className="w-1.5 h-1.5 rounded-full bg-stone-300 animate-pulse"></span>
         <span className="w-1.5 h-1.5 rounded-full bg-stone-300 animate-pulse delay-150"></span>
         <span className="w-1.5 h-1.5 rounded-full bg-stone-300 animate-pulse delay-300"></span>
       </div>
    </div>

    <style>{`
      @keyframes spin-slow {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
      @keyframes palm-flip {
        0% { 
          transform: scale(1) rotate(0deg); 
          background-color: #8a2c2c; /* Ni/Red */
          box-shadow: 0 4px 12px rgba(138, 44, 44, 0.3);
        }
        25% { 
          transform: scale(0.95) rotate(-90deg); 
          background-color: #78716c; /* Transition Gray */
          box-shadow: 0 2px 8px rgba(120, 113, 108, 0.2);
        }
        50% { 
          transform: scale(0.9) rotate(-180deg); 
          background-color: #5d7052; /* Shun/Green */
          box-shadow: 0 4px 12px rgba(93, 112, 82, 0.3);
        }
        75% { 
          transform: scale(0.95) rotate(-270deg); 
          background-color: #78716c; /* Transition Gray */
          box-shadow: 0 2px 8px rgba(120, 113, 108, 0.2);
        }
        100% { 
          transform: scale(1) rotate(-360deg); 
          background-color: #8a2c2c; /* Ni/Red */
          box-shadow: 0 4px 12px rgba(138, 44, 44, 0.3);
        }
      }
      .animate-spin-slow {
        animation: spin-slow 8s linear infinite;
      }
      .animate-palm-flip {
        animation: palm-flip 8s linear infinite;
      }
    `}</style>
  </div>
);

export const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'model',
      text: 'สวัสดี... มีสิ่งใดที่เจ้าอยากรู้เกี่ยวกับมวยไท้เก๊ก หรือพลังม้วนไหมหรือไม่? อาจารย์พร้อมชี้แนะ'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatServiceRef = useRef<ChatService | null>(null);

  // Initialize chat service only once
  useEffect(() => {
    chatServiceRef.current = new ChatService();
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMsgId = Date.now().toString();
    const userText = inputValue;
    setInputValue('');
    setIsLoading(true);

    // Add user message
    setMessages(prev => [...prev, { id: userMsgId, sender: 'user', text: userText }]);

    try {
      if (!chatServiceRef.current) return;

      const stream = await chatServiceRef.current.sendMessageStream(userText);
      
      const botMsgId = (Date.now() + 1).toString();
      
      // Initialize bot message
      setMessages(prev => [...prev, { id: botMsgId, sender: 'model', text: '', isStreaming: true }]);

      let fullText = '';
      
      for await (const chunk of stream) {
        const c = chunk as GenerateContentResponse;
        const textChunk = c.text || '';
        fullText += textChunk;
        
        setMessages(prev => 
          prev.map(msg => 
            msg.id === botMsgId 
              ? { ...msg, text: fullText } 
              : msg
          )
        );
      }
      
      // Finalize message state
      setMessages(prev => 
        prev.map(msg => 
          msg.id === botMsgId 
            ? { ...msg, isStreaming: false } 
            : msg
        )
      );

    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { 
        id: Date.now().toString(), 
        sender: 'model', 
        text: 'ขออภัย อาจารย์เหนื่อยล้าเล็กน้อย โปรดถามใหม่ในภายหลัง (Error occurred)' 
      }]);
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

  const renderMessageContent = (msg: Message) => {
    // Check for tags
    const showCloudHand = msg.text.includes("[VISUAL:CLOUD_HAND]");
    const showSilkReeling = msg.text.includes("[VISUAL:SILK_REELING]");
    
    // Clean text
    let content = msg.text
        .replace("[VISUAL:CLOUD_HAND]", "")
        .replace("[VISUAL:SILK_REELING]", "");

    return (
      <div className={`
        max-w-[85%] p-3 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed whitespace-pre-wrap
        ${msg.sender === 'user' 
          ? 'bg-silk-red text-white rounded-tr-none' 
          : 'bg-white border border-stone-200 text-ink-black rounded-tl-none'
        }
      `}>
        {/* Simple bold parsing for markdown-like emphasis */}
        {content.split(/(\*\*.*?\*\*)/).map((part, index) => 
          part.startsWith('**') && part.endsWith('**') 
            ? <strong key={index}>{part.slice(2, -2)}</strong> 
            : part
        )}
        
        {msg.isStreaming && <span className="inline-block w-2 h-4 ml-1 align-middle bg-stone-400 animate-pulse"></span>}
        
        {/* Render Animation if Tags Present */}
        {showSilkReeling && <SilkReelingVisualizer />}
        {showCloudHand && <CloudHandAnimation />}
      </div>
    );
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <div className="mb-4 w-[90vw] md:w-[400px] h-[60vh] md:h-[500px] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-stone-200 animate-in slide-in-from-bottom-10 fade-in duration-300">
          
          {/* Header */}
          <div className="bg-ink-black text-rice-paper p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-rice-paper/10 rounded-full">
                <Sparkles size={16} className="text-yellow-200" />
              </div>
              <div>
                <h3 className="font-serif font-bold tracking-wide text-sm md:text-base">Master Li Chat</h3>
                <span className="text-xs text-stone-400 block">Gemini 3 Pro Preview</span>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="hover:bg-white/10 p-1 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-rice-paper/30 custom-scrollbar">
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {renderMessageContent(msg)}
              </div>
            ))}
            {isLoading && messages[messages.length - 1]?.sender === 'user' && (
              <div className="flex justify-start">
                 <div className="bg-white border border-stone-200 p-3 rounded-2xl rounded-tl-none flex items-center gap-2 shadow-sm">
                    <Loader2 size={16} className="animate-spin text-stone-400" />
                    <span className="text-xs text-stone-500 font-serif italic">Thinking...</span>
                 </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 bg-white border-t border-stone-100">
            <div className="flex items-end gap-2 bg-stone-50 rounded-xl p-2 border border-stone-200 focus-within:ring-2 focus-within:ring-stone-200 focus-within:border-stone-400 transition-all">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Master Li about forms or philosophy..."
                className="flex-1 bg-transparent border-none focus:ring-0 resize-none max-h-24 min-h-[44px] py-2 px-1 text-sm text-ink-black placeholder-stone-400"
                rows={1}
              />
              <button
                onClick={handleSend}
                disabled={!inputValue.trim() || isLoading}
                className={`p-2 rounded-lg transition-all ${
                  inputValue.trim() && !isLoading
                    ? 'bg-ink-black text-white hover:bg-stone-800 shadow-md transform hover:scale-105' 
                    : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                }`}
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          group flex items-center justify-center w-14 h-14 rounded-full shadow-2xl transition-all duration-300
          ${isOpen ? 'bg-stone-200 text-stone-600 rotate-90' : 'bg-ink-black text-white hover:scale-110 hover:bg-stone-800'}
        `}
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={28} className="group-hover:animate-pulse" />}
        {!isOpen && (
            <span className="absolute right-0 top-0 -mt-1 -mr-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-silk-red"></span>
            </span>
        )}
      </button>
    </div>
  );
};
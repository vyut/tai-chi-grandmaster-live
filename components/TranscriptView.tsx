import React, { useEffect, useRef } from 'react';
import { TranscriptionItem } from '../types';

interface TranscriptViewProps {
  items: TranscriptionItem[];
}

export const TranscriptView: React.FC<TranscriptViewProps> = ({ items }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [items]);

  if (items.length === 0) return null;

  return (
    <div className="w-full max-w-2xl mt-8 px-4">
      <h3 className="text-center text-stone-400 font-serif text-sm mb-4 uppercase tracking-widest border-b border-stone-200 pb-2">Conversation Scroll</h3>
      <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar fade-mask">
        {items.map((item) => (
          <div 
            key={item.id} 
            className={`flex ${item.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`max-w-[80%] p-4 rounded-xl font-sans leading-relaxed shadow-sm ${
                item.sender === 'user' 
                  ? 'bg-stone-200 text-stone-800 rounded-tr-none' 
                  : 'bg-white border border-stone-100 text-ink-black rounded-tl-none'
              }`}
            >
              <p className="text-sm md:text-base">{item.text}</p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #d6d3d1;
          border-radius: 2px;
        }
        .fade-mask {
            mask-image: linear-gradient(to bottom, transparent, black 10%, black 100%);
            -webkit-mask-image: linear-gradient(to bottom, transparent, black 10%, black 100%);
        }
      `}</style>
    </div>
  );
};
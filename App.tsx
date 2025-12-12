import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ConnectionState, TranscriptionItem } from './types';
import { GeminiLiveService } from './services/geminiLiveService';
import { YinYangVisualizer } from './components/YinYangVisualizer';
import { TranscriptView } from './components/TranscriptView';
import { ChatWidget } from './components/ChatWidget';
import { Mic, MicOff, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.DISCONNECTED);
  const [transcripts, setTranscripts] = useState<TranscriptionItem[]>([]);
  const [audioLevel, setAudioLevel] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const serviceRef = useRef<GeminiLiveService | null>(null);
  
  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (serviceRef.current) {
        serviceRef.current.disconnect();
      }
    };
  }, []);

  const handleConnect = useCallback(async () => {
    if (!process.env.API_KEY) {
      setErrorMsg("API Key not found in environment.");
      return;
    }

    if (connectionState === ConnectionState.CONNECTED) {
      serviceRef.current?.disconnect();
      setConnectionState(ConnectionState.DISCONNECTED);
      return;
    }

    serviceRef.current = new GeminiLiveService();
    
    await serviceRef.current.connect({
      onStateChange: (state) => {
        switch(state) {
            case 'connecting': setConnectionState(ConnectionState.CONNECTING); break;
            case 'connected': 
                setConnectionState(ConnectionState.CONNECTED); 
                setErrorMsg(null);
                
                // Automatically ask for Silk Reeling explanation to start the conversation
                setTimeout(() => {
                    serviceRef.current?.sendText("ช่วยอธิบายหัวใจสำคัญของพลังม้วนไหม (Silk Reeling) ให้ฟังหน่อยครับ");
                }, 1000);
                break;
            case 'disconnected': setConnectionState(ConnectionState.DISCONNECTED); break;
            case 'error': setConnectionState(ConnectionState.ERROR); break;
        }
      },
      onTranscript: (sender, text, isComplete) => {
        setTranscripts(prev => {
           // Basic logic to update last message if same sender or add new
           const last = prev[prev.length - 1];
           if (last && last.sender === sender && !last.isComplete) {
               const updated = [...prev];
               updated[updated.length - 1] = { ...last, text: last.text + text, isComplete };
               return updated;
           } else {
               return [...prev, { id: Date.now().toString(), sender, text, isComplete }];
           }
        });
      },
      onError: (err) => {
        setErrorMsg(err.message);
      },
      onAudioLevel: (level) => {
        setAudioLevel(level);
      }
    });
  }, [connectionState]);

  return (
    <div className="min-h-screen bg-rice-paper text-ink-black flex flex-col font-sans overflow-x-hidden">
      
      {/* Header */}
      <header className="p-6 md:p-8 flex justify-between items-center border-b border-stone-200 bg-rice-paper sticky top-0 z-40">
        <div>
           <h1 className="text-2xl md:text-3xl font-serif font-bold text-ink-black tracking-tight">
             Tai Chi Master <span className="text-silk-red">Live</span>
           </h1>
           <p className="text-stone-500 text-sm mt-1 font-serif italic">
             Conversational Coaching & Philosophy
           </p>
        </div>
        <div className="flex items-center gap-2">
           <div className={`h-2 w-2 rounded-full ${connectionState === ConnectionState.CONNECTED ? 'bg-bamboo-green animate-pulse' : 'bg-stone-300'}`}></div>
           <span className="text-xs uppercase tracking-widest text-stone-500 font-bold hidden md:block">
             {connectionState}
           </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 relative">
        
        {/* Background Decorative Characters */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-5 flex items-center justify-center select-none">
            <span className="text-[20rem] font-serif md:text-[40rem] text-ink-black font-black leading-none">太極</span>
        </div>

        {/* Error Display */}
        {errorMsg && (
          <div className="absolute top-4 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center gap-2 shadow-sm z-50">
            <AlertCircle size={20} />
            <span className="text-sm font-medium">{errorMsg}</span>
          </div>
        )}

        {/* Visualizer */}
        <div className="z-10 mb-12 transform transition-all duration-700 hover:scale-105">
           <YinYangVisualizer 
             isActive={connectionState === ConnectionState.CONNECTED} 
             audioLevel={audioLevel}
           />
        </div>

        {/* Controls */}
        <div className="z-20 flex flex-col items-center gap-6">
          <button
            onClick={handleConnect}
            disabled={connectionState === ConnectionState.CONNECTING}
            className={`
              group relative flex items-center gap-3 px-8 py-4 rounded-full text-lg font-bold tracking-wider uppercase transition-all duration-300 shadow-xl
              ${connectionState === ConnectionState.CONNECTED 
                ? 'bg-silk-red text-white hover:bg-red-900 ring-4 ring-red-100' 
                : 'bg-ink-black text-rice-paper hover:bg-stone-800 hover:-translate-y-1'
              }
              disabled:opacity-70 disabled:cursor-not-allowed
            `}
          >
            {connectionState === ConnectionState.CONNECTING ? (
               <span className="flex items-center gap-2">
                 <span className="w-2 h-2 bg-current rounded-full animate-bounce"></span>
                 <span className="w-2 h-2 bg-current rounded-full animate-bounce delay-100"></span>
                 <span className="w-2 h-2 bg-current rounded-full animate-bounce delay-200"></span>
               </span>
            ) : connectionState === ConnectionState.CONNECTED ? (
              <>
                <MicOff className="w-5 h-5" /> End Session
              </>
            ) : (
              <>
                <Mic className="w-5 h-5 group-hover:scale-110 transition-transform" /> Begin Practice
              </>
            )}
          </button>
          
          <p className="text-stone-500 text-sm max-w-md text-center leading-relaxed">
            {connectionState === ConnectionState.CONNECTED 
              ? "Master Li is listening. Ask about Chen Style forms or Silk Reeling principles." 
              : "Connect to speak with Master Li (Thai Language) about Tai Chi forms and internal energy."}
          </p>
        </div>

        {/* Transcript Section */}
        <TranscriptView items={transcripts} />

      </main>

      {/* Footer */}
      <footer className="p-6 text-center text-stone-400 text-xs border-t border-stone-200">
        <p>Powered by Gemini 2.5 Live API • Native Audio Streaming</p>
      </footer>

      {/* Floating Chat Widget */}
      <ChatWidget />
    </div>
  );
};

export default App;
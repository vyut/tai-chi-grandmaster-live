import React from 'react';

interface YinYangVisualizerProps {
  isActive: boolean;
  audioLevel: number;
}

export const YinYangVisualizer: React.FC<YinYangVisualizerProps> = ({ isActive, audioLevel }) => {
  // Map audio level (0-1) to rotation speed or scale
  const scale = isActive ? 1 + (audioLevel * 0.5) : 1;
  const rotationDuration = isActive ? '3s' : '10s';

  return (
    <div className="relative w-64 h-64 md:w-96 md:h-96 flex items-center justify-center">
      {/* Outer Glow */}
      <div 
        className={`absolute inset-0 rounded-full transition-all duration-300 ${isActive ? 'bg-bamboo-green/20 blur-xl' : 'bg-transparent'}`}
        style={{ transform: `scale(${scale * 1.1})` }}
      />
      
      {/* Yin Yang Symbol Container */}
      <div 
        className="w-full h-full rounded-full border-4 border-stone-800 bg-white overflow-hidden shadow-2xl relative"
        style={{ 
            animation: `spin ${rotationDuration} linear infinite`,
            boxShadow: isActive ? '0 0 40px rgba(93, 112, 82, 0.4)' : '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
        }}
      >
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
        
        {/* Black Half */}
        <div className="absolute top-0 left-0 w-full h-full bg-ink-black clip-half" style={{ clipPath: 'polygon(50% 0, 50% 100%, 100% 100%, 100% 0)' }}></div>
        
        {/* Top Circle (White in Black) */}
        <div className="absolute top-0 left-1/2 w-1/2 h-1/2 bg-ink-black rounded-full -translate-x-1/2 flex items-center justify-center">
             <div className="w-1/4 h-1/4 bg-rice-paper rounded-full"></div>
        </div>

        {/* Bottom Circle (Black in White) */}
        <div className="absolute bottom-0 left-1/2 w-1/2 h-1/2 bg-rice-paper rounded-full -translate-x-1/2 flex items-center justify-center">
             <div className="w-1/4 h-1/4 bg-ink-black rounded-full"></div>
        </div>
      </div>
      
      {/* Overlay Status Text */}
      <div className="absolute z-10 font-serif text-sm tracking-widest uppercase text-stone-500 bg-rice-paper/80 px-4 py-1 rounded-full backdrop-blur-sm border border-stone-300">
         {isActive ? 'Listening / Speaking' : 'Meditating'}
      </div>
    </div>
  );
};
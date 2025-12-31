
import React, { useState, useEffect } from 'react';
import { MenuItem as MenuItemType } from '../types';
import { geminiService } from '../services/gemini';

interface MenuItemProps {
  item: MenuItemType;
  onImageGenerated: (id: string, url: string) => void;
  onAddToCart: (item: MenuItemType) => void;
  autoGenerate?: boolean;
  isPro?: boolean;
  onAuthError?: () => void;
}

const MenuItem: React.FC<MenuItemProps> = ({ 
  item, 
  onImageGenerated, 
  onAddToCart,
  autoGenerate = false, 
  isPro = false,
  onAuthError 
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (autoGenerate && !item.imageUrl && !loading) {
      handleGenerate();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoGenerate, item.imageUrl]);

  const handleGenerate = async () => {
    if (item.imageUrl || loading) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const url = await geminiService.generateFoodImage(item.imagePrompt, isPro);
      if (url) {
        onImageGenerated(item.id, url);
      } else {
        setError("Generation failed");
      }
    } catch (e: any) {
      if (e.message === "AUTH_ERROR") {
        setError("Permission Denied");
        if (onAuthError) onAuthError();
      } else {
        setError("Error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 hover:border-rose-600 transition-all group flex flex-col shadow-lg">
      <div className="relative aspect-square bg-zinc-800 overflow-hidden">
        {item.imageUrl ? (
          <img 
            src={item.imageUrl} 
            alt={item.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
            {loading ? (
              <div className="flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-4 border-rose-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest animate-pulse">
                  {isPro ? "Rendering 4K..." : "Generating..."}
                </p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center gap-2">
                <span className="text-rose-500 text-2xl">⚠️</span>
                <p className="text-zinc-400 text-xs font-medium">{error}</p>
                <button 
                  onClick={handleGenerate}
                  className="mt-2 text-[10px] uppercase font-bold text-rose-500 hover:underline"
                >
                  Retry
                </button>
              </div>
            ) : (
              <button 
                onClick={handleGenerate}
                className="bg-rose-600 text-white px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-widest hover:bg-rose-500 transition-all transform active:scale-95"
              >
                Generate Photo
              </button>
            )}
          </div>
        )}
        
        {/* Heat level indicator */}
        <div className="absolute top-3 left-3 flex gap-1">
            <span className="bg-black/80 backdrop-blur-md px-2 py-1 rounded text-[10px] font-black text-rose-500 uppercase tracking-tighter border border-rose-500/20">
                Spicy
            </span>
            {isPro && (
               <span className="bg-yellow-400 px-2 py-1 rounded text-[10px] font-black text-black uppercase tracking-tighter">
                  PRO
               </span>
            )}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-lg font-black text-white group-hover:text-rose-500 transition-colors uppercase leading-tight mb-2">
          {item.name}
        </h3>
        <p className="text-zinc-500 text-sm leading-snug flex-1 italic">
          {item.description}
        </p>
        <div className="mt-4 pt-4 border-t border-zinc-800 flex items-center justify-between">
            <span className="text-xl font-black text-white">${item.price.toFixed(2)}</span>
            <button 
              onClick={() => onAddToCart(item)}
              className="bg-zinc-800 hover:bg-rose-600 text-white w-9 h-9 rounded-full flex items-center justify-center transition-colors group/btn active:scale-90"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 group-hover/btn:scale-125 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                </svg>
            </button>
        </div>
      </div>
    </div>
  );
};

export default MenuItem;

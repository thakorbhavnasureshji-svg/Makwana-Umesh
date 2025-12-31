
import React from 'react';

interface HeaderProps {
  onOpenCart: () => void;
  cartCount: number;
}

const Header: React.FC<HeaderProps> = ({ onOpenCart, cartCount }) => {
  return (
    <header className="sticky top-0 z-50 bg-black border-b border-rose-600 px-4 py-4 md:py-6 shadow-2xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-rose-600 p-2 rounded-lg transform -rotate-3 hover:rotate-0 transition-transform cursor-pointer">
            <h1 className="text-3xl md:text-5xl font-bangers tracking-wider text-white">
              DAVE'S <span className="text-yellow-400">HOT</span> CHICKEN
            </h1>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
            <button 
              onClick={onOpenCart}
              className="relative group bg-zinc-900 p-3 rounded-full hover:bg-zinc-800 transition-colors border border-zinc-800"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center animate-bounce shadow-lg shadow-rose-900/50">
                  {cartCount}
                </span>
              )}
            </button>
            <button 
              onClick={onOpenCart}
              className="hidden md:block bg-yellow-400 text-black px-8 py-2.5 font-black text-xs tracking-widest rounded-full hover:bg-yellow-300 transition-all transform hover:scale-105 active:scale-95 uppercase"
            >
                ORDER NOW
            </button>
        </div>
      </div>
    </header>
  );
};

export default Header;

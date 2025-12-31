
import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import MenuItem from './components/MenuItem';
import { MENU_ITEMS } from './constants';
import { MenuCategory, MenuItem as MenuItemType, CartItem } from './types';

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
  interface Window {
    aistudio?: AIStudio;
  }
}

type PaymentMethod = 'CARD' | 'APPLE_PAY' | 'GOOGLE_PAY' | 'CASH_APP';
type OrderType = 'DELIVERY' | 'PICKUP';
type CheckoutStep = 'CART' | 'INFO' | 'PAYMENT' | 'TRACKING';

// Fix: Added missing spiceLevels constant definition
const spiceLevels = [
  { name: 'No Spice', color: 'bg-zinc-800' },
  { name: 'Lite Mild', color: 'bg-yellow-900/40' },
  { name: 'Mild', color: 'bg-yellow-600/40' },
  { name: 'Medium', color: 'bg-orange-600/40' },
  { name: 'Hot', color: 'bg-orange-700' },
  { name: 'Extra Hot', color: 'bg-rose-700' },
  { name: 'Reaper', color: 'bg-rose-950' },
];

const App: React.FC = () => {
  const [items, setItems] = useState<MenuItemType[]>(MENU_ITEMS);
  const [activeCategory, setActiveCategory] = useState<MenuCategory | 'ALL'>('ALL');
  const [autoGenerateAll, setAutoGenerateAll] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [usePro, setUsePro] = useState(false);
  const [hasSelectedKey, setHasSelectedKey] = useState(false);
  
  // Cart & Checkout State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderType, setOrderType] = useState<OrderType>('DELIVERY');
  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>('CART');
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>('CARD');
  
  // Form State
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    address: '',
    phone: ''
  });

  // Tracking Simulation State
  const [trackingStatus, setTrackingStatus] = useState(0); // 0: Received, 1: Cooking, 2: On the Way

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio) {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasSelectedKey(selected);
        if (selected) setUsePro(true);
      }
    };
    checkKey();
  }, []);

  const handleTogglePro = async () => {
    if (!usePro) {
      if (!hasSelectedKey) {
        if (window.aistudio) {
          await window.aistudio.openSelectKey();
          setHasSelectedKey(true);
          setUsePro(true);
        }
      } else {
        setUsePro(true);
      }
    } else {
      setUsePro(false);
    }
  };

  const handleAuthError = () => {
    if (usePro) {
      setHasSelectedKey(false);
      setUsePro(false);
    }
  };

  const filteredItems = useMemo(() => {
    if (activeCategory === 'ALL') return items;
    return items.filter(item => item.category === activeCategory);
  }, [items, activeCategory]);

  const categories = useMemo(() => {
    return [ 'ALL', ...Object.values(MenuCategory) ];
  }, []);

  const handleImageGenerated = (id: string, url: string) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, imageUrl: url } : item));
  };

  // Cart Logic
  const handleAddToCart = (item: MenuItemType) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    setCheckoutStep('CART');
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.id === id) {
        const newQty = Math.max(0, i.quantity + delta);
        return { ...i, quantity: newQty };
      }
      return i;
    }).filter(i => i.quantity > 0));
  };

  const handleProceedToInfo = () => setCheckoutStep('INFO');
  const handleProceedToPayment = () => {
    if (customerInfo.name && customerInfo.email) {
      setCheckoutStep('PAYMENT');
    } else {
      alert("Please enter your name and email to proceed.");
    }
  };

  const handleCheckout = () => {
    setCheckoutStep('TRACKING');
    // Start tracking simulation
    setTimeout(() => setTrackingStatus(1), 5000);
    setTimeout(() => setTrackingStatus(2), 10000);
  };

  const resetCart = () => {
    setCart([]);
    setIsCartOpen(false);
    setCheckoutStep('CART');
    setTrackingStatus(0);
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const deliveryFee = orderType === 'DELIVERY' ? 2.99 : 0;

  const paymentMethods = [
    { id: 'CARD', name: 'Credit / Debit', icon: '💳' },
    { id: 'APPLE_PAY', name: 'Apple Pay', icon: '🍎' },
    { id: 'GOOGLE_PAY', name: 'Google Pay', icon: '🤖' },
    { id: 'CASH_APP', name: 'Cash App', icon: '💵' },
  ] as const;

  return (
    <div className={`min-h-screen bg-black text-white pb-20 selection:bg-rose-600 selection:text-white ${isCartOpen ? 'overflow-hidden' : ''}`}>
      <Header onOpenCart={() => setIsCartOpen(true)} cartCount={cartCount} />

      {/* Cart/Checkout Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div 
            className="absolute inset-0 bg-black/90 backdrop-blur-md transition-opacity" 
            onClick={() => checkoutStep !== 'TRACKING' && setIsCartOpen(false)}
          />
          <div className="relative w-full max-w-lg bg-zinc-950 h-full shadow-2xl flex flex-col border-l border-zinc-800 animate-in slide-in-from-right duration-300">
            
            {/* Drawer Header */}
            <div className="p-6 border-b border-zinc-900 flex items-center justify-between bg-black">
              <div>
                <h3 className="font-bangers text-3xl tracking-widest text-white leading-none">
                  {checkoutStep === 'TRACKING' ? 'ORDER TRACKER' : 'YOUR ORDER'}
                </h3>
                {checkoutStep !== 'TRACKING' && (
                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-1">
                    Step {checkoutStep === 'CART' ? '1' : checkoutStep === 'INFO' ? '2' : '3'} of 3
                  </p>
                )}
              </div>
              {checkoutStep !== 'TRACKING' && (
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="text-zinc-500 hover:text-white transition-colors p-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {cart.length === 0 && checkoutStep !== 'TRACKING' ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center mb-6">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                  </div>
                  <h4 className="font-bangers text-2xl tracking-widest text-zinc-400">BAG IS EMPTY</h4>
                  <p className="text-zinc-600 font-bold uppercase text-[10px] tracking-widest mt-2">Get some chicken in there!</p>
                </div>
              ) : (
                <>
                  {/* Step 1: Cart Items & Order Type */}
                  {checkoutStep === 'CART' && (
                    <div className="space-y-6 animate-in fade-in duration-500">
                      {/* Order Type Toggle */}
                      <div className="flex bg-zinc-900 p-1.5 rounded-2xl border border-zinc-800">
                        <button 
                          onClick={() => setOrderType('DELIVERY')}
                          className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${orderType === 'DELIVERY' ? 'bg-rose-600 text-white shadow-xl' : 'text-zinc-500 hover:text-zinc-300'}`}
                        >
                          Delivery (30-45m)
                        </button>
                        <button 
                          onClick={() => setOrderType('PICKUP')}
                          className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${orderType === 'PICKUP' ? 'bg-rose-600 text-white shadow-xl' : 'text-zinc-500 hover:text-zinc-300'}`}
                        >
                          Pickup (15m)
                        </button>
                      </div>

                      <div className="space-y-4">
                        {cart.map((item) => (
                          <div key={item.id} className="flex gap-4 p-3 bg-zinc-900/50 rounded-2xl border border-zinc-900">
                            <div className="w-20 h-20 rounded-xl bg-zinc-900 overflow-hidden flex-shrink-0 border border-zinc-800">
                              {item.imageUrl && <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />}
                            </div>
                            <div className="flex-1 flex flex-col justify-center">
                              <h4 className="font-black uppercase text-xs tracking-tight text-white mb-1">{item.name}</h4>
                              <p className="text-rose-600 font-black text-xs">${item.price.toFixed(2)}</p>
                              <div className="flex items-center justify-between mt-3">
                                <div className="flex items-center border border-zinc-800 rounded-full bg-black overflow-hidden scale-90 origin-left">
                                  <button onClick={() => handleUpdateQuantity(item.id, -1)} className="px-3 py-1 hover:bg-zinc-900 text-zinc-400 font-black">-</button>
                                  <span className="px-2 font-black text-[10px] text-white">{item.quantity}</span>
                                  <button onClick={() => handleUpdateQuantity(item.id, 1)} className="px-3 py-1 hover:bg-zinc-900 text-zinc-400 font-black">+</button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Step 2: Customer Info */}
                  {checkoutStep === 'INFO' && (
                    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                      <button onClick={() => setCheckoutStep('CART')} className="text-zinc-500 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:text-white mb-4">
                        ← Back to Cart
                      </button>
                      <h4 className="font-bangers text-4xl tracking-widest">CONTACT INFO</h4>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Full Name</label>
                          <input 
                            type="text" 
                            value={customerInfo.name}
                            onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})}
                            placeholder="e.g. Charlie Notre" 
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-4 text-sm focus:border-rose-600 outline-none transition-all font-bold"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Email Address</label>
                          <input 
                            type="email" 
                            value={customerInfo.email}
                            onChange={(e) => setCustomerInfo({...customerInfo, email: e.target.value})}
                            placeholder="charlie@nd.edu" 
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-4 text-sm focus:border-rose-600 outline-none transition-all font-bold"
                          />
                        </div>
                        {orderType === 'DELIVERY' && (
                          <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Delivery Address (South Bend)</label>
                            <input 
                              type="text" 
                              value={customerInfo.address}
                              onChange={(e) => setCustomerInfo({...customerInfo, address: e.target.value})}
                              placeholder="123 Campus Ct, South Bend, IN" 
                              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-4 text-sm focus:border-rose-600 outline-none transition-all font-bold"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Step 3: Payment */}
                  {checkoutStep === 'PAYMENT' && (
                    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                      <button onClick={() => setCheckoutStep('INFO')} className="text-zinc-500 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:text-white mb-4">
                        ← Back to Details
                      </button>
                      <h4 className="font-bangers text-4xl tracking-widest">PAYMENT</h4>
                      <div className="grid grid-cols-2 gap-4">
                        {paymentMethods.map((method) => (
                          <button
                            key={method.id}
                            onClick={() => setSelectedPayment(method.id as PaymentMethod)}
                            className={`
                              p-6 rounded-3xl border flex flex-col items-center gap-3 transition-all
                              ${selectedPayment === method.id 
                                ? 'bg-rose-600/10 border-rose-600 shadow-xl' 
                                : 'bg-zinc-900 border-zinc-800 hover:border-zinc-600'}
                            `}
                          >
                            <span className="text-3xl">{method.icon}</span>
                            <span className={`text-[10px] font-black uppercase tracking-widest ${selectedPayment === method.id ? 'text-white' : 'text-zinc-500'}`}>
                              {method.name}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Step 4: Tracking */}
                  {checkoutStep === 'TRACKING' && (
                    <div className="h-full flex flex-col items-center justify-center space-y-12 py-10 animate-in zoom-in-95 duration-700">
                      <div className="relative">
                        <div className="w-32 h-32 bg-rose-600/20 rounded-full animate-ping absolute inset-0"></div>
                        <div className="w-32 h-32 bg-rose-600 rounded-full flex items-center justify-center relative shadow-2xl shadow-rose-900/50">
                           <span className="text-4xl">🔥</span>
                        </div>
                      </div>

                      <div className="text-center">
                        <h4 className="font-bangers text-5xl tracking-widest text-white mb-2">Order Confirmed!</h4>
                        <p className="text-zinc-500 font-bold uppercase text-xs tracking-widest">Estimated Arrival: 35 mins</p>
                      </div>

                      <div className="w-full space-y-6">
                        {[
                          { title: 'Order Received', icon: '📝' },
                          { title: 'Chicken on the Grill', icon: '🍗' },
                          { title: 'Out for Delivery', icon: '🚗' },
                        ].map((step, idx) => (
                          <div key={idx} className={`flex items-center gap-6 p-5 rounded-3xl border transition-all ${trackingStatus >= idx ? 'bg-zinc-900 border-rose-600/50 opacity-100' : 'bg-zinc-900/30 border-zinc-900 opacity-40 grayscale'}`}>
                            <span className="text-2xl">{step.icon}</span>
                            <div className="flex-1">
                               <p className="font-black uppercase text-xs tracking-widest">{step.title}</p>
                               {trackingStatus === idx && <p className="text-[10px] text-rose-500 font-bold uppercase mt-1 animate-pulse">In Progress...</p>}
                            </div>
                            {trackingStatus > idx && (
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>
                        ))}
                      </div>

                      <button 
                        onClick={resetCart}
                        className="w-full py-5 rounded-full border border-zinc-800 text-zinc-500 font-black text-xs uppercase tracking-widest hover:bg-zinc-900 hover:text-white transition-all"
                      >
                        Close Tracker
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Sticky Drawer Footer */}
            {cart.length > 0 && checkoutStep !== 'TRACKING' && (
              <div className="p-8 bg-black border-t border-zinc-900 space-y-6">
                <div className="space-y-3">
                  <div className="flex justify-between text-zinc-500 font-bold uppercase text-[10px] tracking-widest">
                    <span>Subtotal</span>
                    <span>${cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-500 font-bold uppercase text-[10px] tracking-widest">
                    <span>{orderType === 'DELIVERY' ? 'USA Delivery' : 'Pickup'}</span>
                    <span>${deliveryFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-white font-black text-2xl pt-4 border-t border-zinc-900 uppercase tracking-widest">
                    <span>Total</span>
                    <span className="text-yellow-400">${(cartTotal + deliveryFee).toFixed(2)}</span>
                  </div>
                </div>

                {checkoutStep === 'CART' && (
                  <button 
                    onClick={handleProceedToInfo}
                    className="w-full py-5 rounded-full bg-rose-600 text-white font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-rose-900/40 hover:bg-rose-500 transform active:scale-95 transition-all"
                  >
                    Check Out
                  </button>
                )}

                {checkoutStep === 'INFO' && (
                  <button 
                    onClick={handleProceedToPayment}
                    className="w-full py-5 rounded-full bg-rose-600 text-white font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-rose-900/40 hover:bg-rose-500 transform active:scale-95 transition-all"
                  >
                    Continue to Payment
                  </button>
                )}

                {checkoutStep === 'PAYMENT' && (
                  <button 
                    onClick={handleCheckout}
                    className="w-full py-5 rounded-full bg-rose-600 text-white font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-rose-900/40 hover:bg-rose-500 transform active:scale-95 transition-all"
                  >
                    Pay & Place Order
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 pt-12">
        {/* Hero Section */}
        <section className="mb-24 text-center relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-rose-600 rounded-full blur-[200px] opacity-10"></div>
          
          <div className="inline-flex items-center gap-2 px-6 py-2 bg-rose-600/10 border border-rose-600/30 rounded-full text-[10px] font-black uppercase tracking-[0.3em] text-rose-500 mb-10">
            <span className="w-1.5 h-1.5 bg-rose-600 rounded-full animate-pulse"></span>
            South Bend & Notre Dame Area
          </div>

          <h2 className="text-6xl md:text-[12rem] font-bangers tracking-tight text-white mb-6 uppercase leading-[0.85] drop-shadow-2xl">
            THE <span className="text-rose-600">HOTTEST</span> CHICKEN
          </h2>
          <p className="text-zinc-500 max-w-2xl mx-auto text-lg md:text-2xl font-medium leading-relaxed mb-12">
            Nashville-style heat hits South Bend. Juicy, crispy, and bold. 
            From "No Spice" to the "Reaper" (Good luck).
          </p>
          
          <div className="flex flex-wrap justify-center gap-8 mb-20">
            <button 
              onClick={() => setIsCartOpen(true)}
              className="px-14 py-6 rounded-full bg-rose-600 text-white font-black text-lg uppercase tracking-widest hover:bg-rose-500 shadow-[0_0_50px_rgba(225,29,72,0.4)] transition-all transform hover:-translate-y-1 active:scale-95"
            >
              Order Online
            </button>
            
            <button 
              onClick={handleTogglePro}
              className={`px-12 py-6 rounded-full font-black text-lg uppercase tracking-widest border-2 transition-all ${usePro ? 'bg-yellow-400 border-yellow-300 text-black shadow-lg shadow-yellow-400/20' : 'bg-transparent border-zinc-800 text-zinc-500 hover:border-zinc-700'}`}
            >
              {usePro ? "✨ 4K Quality Active" : "View 4K Visuals"}
            </button>
          </div>
        </section>

        {/* Spice Level Scale */}
        <section className="mb-32">
          <div className="text-center mb-12">
            <h3 className="font-bangers text-5xl tracking-widest mb-4">CHOOSE YOUR HEAT</h3>
            <div className="h-1 w-32 bg-rose-600 mx-auto rounded-full"></div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-7 gap-4">
            {spiceLevels.map((level) => (
              <div key={level.name} className="flex flex-col gap-3 group cursor-pointer">
                <div className={`h-16 rounded-2xl ${level.color} flex items-center justify-center transition-all group-hover:-translate-y-2 group-hover:shadow-2xl`}>
                  {level.name === 'Reaper' && <span className="text-2xl animate-bounce">💀</span>}
                </div>
                <span className="text-[11px] font-black uppercase text-center tracking-widest text-zinc-500 group-hover:text-rose-500 transition-colors">{level.name}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Categories Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-20">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat as any)}
              className={`
                px-8 py-3.5 rounded-full text-[11px] font-black tracking-[0.2em] uppercase transition-all
                ${activeCategory === cat 
                  ? 'bg-rose-600 text-white shadow-2xl shadow-rose-900/40 border border-rose-500' 
                  : 'bg-zinc-900 text-zinc-500 border border-zinc-800 hover:border-zinc-700 hover:text-white'}
              `}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-12 mb-32">
          {filteredItems.map((item) => (
            <MenuItem 
              key={item.id} 
              item={item} 
              isPro={usePro}
              onImageGenerated={handleImageGenerated}
              onAddToCart={handleAddToCart}
              autoGenerate={autoGenerateAll}
              onAuthError={handleAuthError}
            />
          ))}
        </div>

        {/* Reviews Section */}
        <section className="mb-32 py-24 bg-gradient-to-b from-zinc-900/40 to-black rounded-[4rem] border border-zinc-800/50 px-8 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-rose-600/10 blur-[120px]"></div>
           <div className="text-center mb-16">
              <div className="flex justify-center gap-1 mb-6">
                {[1,2,3,4,5].map(i => <span key={i} className="text-yellow-400 text-2xl drop-shadow-lg">★</span>)}
              </div>
              <h3 className="font-bangers text-7xl tracking-widest mb-6">WALL OF FLAME</h3>
              <p className="text-zinc-500 font-bold uppercase text-[11px] tracking-[0.4em]">Over 1,100 High-Heat Reviews in Mishawaka</p>
           </div>
           <div className="grid md:grid-cols-3 gap-10">
              {[
                { name: "Jake M.", text: "The sliders are massive. I've tried every hot chicken spot in IN, and Dave's is hands down the best flavor profile.", rating: 5 },
                { name: "Notre Dame Senior", text: "Reaper is no joke. My eyes were watering, but I couldn't stop eating. The Dave's Sauce is legendary.", rating: 5 },
                { name: "Sarah K.", text: "Perfect late night spot after the game. Quick service and the chicken is always juicy, never dry.", rating: 5 }
              ].map((rev, i) => (
                <div key={i} className="bg-black/40 p-10 rounded-[2.5rem] border border-zinc-800 hover:border-rose-600/30 transition-all hover:scale-[1.02]">
                  <p className="text-zinc-300 italic mb-8 text-lg leading-relaxed">"{rev.text}"</p>
                  <p className="text-rose-600 font-black uppercase text-xs tracking-[0.2em]">— {rev.name}</p>
                </div>
              ))}
           </div>
        </section>

        {/* Location Section */}
        <section className="grid md:grid-cols-2 gap-0 bg-zinc-900 rounded-[4rem] overflow-hidden border border-zinc-800/50 shadow-2xl">
            <div className="p-16 md:p-24 bg-zinc-950">
                <h3 className="font-bangers text-7xl tracking-widest text-white mb-10">VISIT THE FLAME</h3>
                <div className="space-y-12">
                    <div>
                        <h4 className="text-rose-600 font-black uppercase text-[11px] tracking-[0.3em] mb-3">Location</h4>
                        <p className="text-zinc-200 text-2xl font-bold leading-tight">5110 N Main St<br/>Mishawaka, IN 46545</p>
                        <p className="text-zinc-600 text-[10px] mt-2 uppercase font-black tracking-widest border-l-2 border-rose-600 pl-3">2 Miles from Notre Dame Campus</p>
                    </div>
                    <div>
                        <h4 className="text-rose-600 font-black uppercase text-[11px] tracking-[0.3em] mb-3">Get in Touch</h4>
                        <p className="text-zinc-200 text-2xl font-bold">(574) 555-0199</p>
                    </div>
                    <div className="pt-8 border-t border-zinc-900">
                        <h4 className="text-zinc-500 font-black uppercase text-[10px] tracking-[0.3em] mb-4">Hours of Operation</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest">SUN - THU: <br/><span className="text-white">11AM - 11PM</span></p>
                            <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest">FRI - SAT: <br/><span className="text-white">11AM - 12AM</span></p>
                        </div>
                    </div>
                </div>
            </div>
            <div className="h-full min-h-[500px] bg-zinc-900 relative group overflow-hidden">
                <div className="absolute inset-0 bg-rose-600/10 mix-blend-overlay group-hover:opacity-0 transition-opacity duration-700"></div>
                <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                <div className="w-full h-full flex flex-col items-center justify-center p-12">
                    <div className="w-24 h-24 bg-rose-600 rounded-full flex items-center justify-center mb-8 shadow-2xl shadow-rose-900 animate-pulse">
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                       </svg>
                    </div>
                    <h5 className="font-bangers text-4xl tracking-widest text-center mb-4">FIND US NEAR CAMPUS</h5>
                    <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest text-center max-w-xs leading-relaxed">
                      Just a short drive from the Golden Dome. Look for the red glow.
                    </p>
                    <button className="mt-8 px-10 py-4 bg-white text-black rounded-full font-black text-xs uppercase tracking-widest hover:bg-rose-600 hover:text-white transition-all shadow-2xl">
                      Open in Maps
                    </button>
                </div>
            </div>
        </section>
      </main>

      <footer className="mt-40 border-t border-zinc-900 py-32 text-center text-zinc-700 bg-zinc-950/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="mb-12">
            <h3 className="font-bangers text-6xl text-white mb-4 tracking-wider uppercase">DAVE'S HOT CHICKEN</h3>
            <p className="text-rose-600 font-black uppercase text-xs tracking-[0.5em]">South Bend Hotspot</p>
          </div>
          <div className="flex flex-wrap justify-center gap-x-16 gap-y-6 mb-16 text-xs font-black uppercase tracking-[0.3em]">
            {['Instagram', 'Twitter', 'Facebook', 'TikTok', 'Support'].map(social => (
                <span key={social} className="text-zinc-500 hover:text-rose-500 cursor-pointer transition-colors">{social}</span>
            ))}
          </div>
          <p className="text-[10px] text-zinc-800 max-w-2xl mx-auto leading-relaxed uppercase tracking-widest font-bold">
            © 2024 DAVE'S HOT CHICKEN SOUTH BEND • THIS IS A PROFESSIONAL AI-DRIVEN PROTOTYPE DESIGNED FOR CLIENT PRESENTATION • FOOD VISUALS ARE SYNTHETIC GENERATIONS BY GEMINI.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;

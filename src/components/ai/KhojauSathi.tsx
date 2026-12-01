import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, ShoppingCart, RotateCcw, User } from 'lucide-react';
import { MascotLogo } from '../common/MascotLogo.tsx';
import { Product, ChatMessage } from '../../types/index.ts';

interface KhojauSathiProps {
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onOpenAdmin?: () => void;
}

export const KhojauSathi: React.FC<KhojauSathiProps> = ({
  onSelectProduct,
  onAddToCart,
  onOpenAdmin,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'assistant',
      text: 'Namaste! Welcome to KHOJAU NEPAL. Ma KHOJAU NEPAL Sathi ho. I can help you explore products, understand payment options, and learn how to place an order. How can I help you today?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const quickQuestions = [
    { label: '👤 Founder of KHOJAU NEPAL', query: 'Who is the founder of KHOJAU NEPAL?' },
    { label: '⚡ Flash Sale 50% OFF', query: 'What are the best flash sale deals today?' },
    { label: '💳 Payment Methods', query: 'What payment methods are supported?' },
    { label: '🎧 JBL Headphones', query: 'JBL headphone ko price ra stock kati chha?' },
    { label: '🚚 Delivery Policy', query: 'How does delivery and free shipping work?' },
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    const clean = text.trim();
    if (!clean) return;

    // Secret Admin Access via Khojau Sathi: Typing 'adminkhojau' immediately opens admin password entry
    if (clean.toLowerCase() === 'adminkhojau') {
      setInputText('');
      setIsOpen(false);
      if (onOpenAdmin) {
        onOpenAdmin();
      } else {
        window.history.pushState({}, '', '/adminkhojau');
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
      return;
    }

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: clean,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsTyping(true);

    try {
      const history = messages.slice(-6).map((m) => ({
        sender: m.sender,
        text: m.text,
      }));

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: clean, history }),
      });

      const data = await res.json();

      // Check if backend also signals secret admin activation
      if (data.action === 'open_admin') {
        setTimeout(() => {
          setIsOpen(false);
          if (onOpenAdmin) {
            onOpenAdmin();
          } else {
            window.history.pushState({}, '', '/adminkhojau');
            window.dispatchEvent(new PopStateEvent('popstate'));
          }
        }, 300);
      }

      const botReply: ChatMessage = {
        id: `msg-${Date.now()}-reply`,
        sender: 'assistant',
        text: data.text || 'नमस्ते! Welcome to KHOJAU NEPAL. How may I assist you today?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedProducts: data.suggestedProducts,
      };

      setMessages((prev) => [...prev, botReply]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}-error`,
          sender: 'assistant',
          text: 'माफ गर्नुहोस्, सम्पर्कमा समस्या आयो। कृपया पुन: प्रयास गर्नुहोस्।',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* Floating Mascot Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-20 md:bottom-6 right-3 sm:right-6 z-40 group flex items-center gap-2 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-700 hover:to-rose-800 text-white p-2 sm:p-2.5 pr-3 sm:pr-4 rounded-full shadow-2xl hover:shadow-red-500/40 transition-all duration-300 transform hover:scale-105 cursor-pointer border border-white/20 select-none"
          aria-label="Open KHOJAU NEPAL Sathi AI Assistant"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white flex items-center justify-center p-1 shadow-xs">
            <MascotLogo size="sm" showText={false} />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-[11px] sm:text-xs font-black tracking-tight flex items-center gap-1">
              <span>KHOJAU NEPAL साथी</span>
              <Sparkles size={11} className="text-amber-300 fill-amber-300" />
            </span>
            <span className="text-[9px] sm:text-[10px] text-red-100 font-medium">AI Shopping Helper</span>
          </div>
        </button>
      )}

      {/* Floating Chat Modal */}
      {isOpen && (
        <div className="fixed bottom-18 md:bottom-6 right-2 sm:right-6 z-50 w-[95vw] sm:w-96 bg-white rounded-3xl shadow-2xl border border-red-100 overflow-hidden flex flex-col h-[520px] max-h-[80vh] select-none">
          {/* Header */}
          <div className="bg-gradient-to-r from-red-600 to-rose-700 p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center p-1 shadow">
                <MascotLogo size="sm" showText={false} />
              </div>
              <div>
                <h3 className="text-sm font-black flex items-center gap-1.5">
                  <span>KHOJAU NEPAL Sathi</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </h3>
                <p className="text-[10px] text-red-100 font-medium">
                  English · नेपाली · Romanized Nepali
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors cursor-pointer"
              aria-label="Close chat"
            >
              <X size={18} />
            </button>
          </div>

          {/* Quick Action Chips */}
          <div className="bg-red-50/80 px-3 py-2 border-b border-red-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {quickQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(q.query)}
                className="whitespace-nowrap px-2.5 py-1 rounded-full bg-white border border-red-200 text-red-800 text-[11px] font-semibold hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors cursor-pointer shrink-0 shadow-xs"
              >
                {q.label}
              </button>
            ))}
          </div>

          {/* Messages Container */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/60 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-3 shadow-xs leading-relaxed whitespace-pre-wrap ${
                    msg.sender === 'user'
                      ? 'bg-red-600 text-white rounded-br-xs'
                      : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-xs'
                  }`}
                >
                  <p>{msg.text}</p>

                  {/* Render Founder Link if mentioned */}
                  {msg.text.includes('shishirpokhrel.com.np') && (
                    <a
                      href="https://shishirpokhrel.com.np/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs rounded-xl border border-red-200 transition-colors"
                    >
                      <User size={13} />
                      <span>Visit Shishir Pokhrel's Website →</span>
                    </a>
                  )}
                </div>

                <span className="text-[9px] text-slate-400 mt-1 px-1">
                  {msg.timestamp}
                </span>

                {/* Suggested Products Cards if available */}
                {msg.suggestedProducts && msg.suggestedProducts.length > 0 && (
                  <div className="mt-2 w-full space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Recommended from KHOJAU NEPAL:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {msg.suggestedProducts.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200 hover:border-red-400 transition-colors shadow-xs"
                        >
                          <div
                            onClick={() => {
                              onSelectProduct(p);
                              setIsOpen(false);
                            }}
                            className="flex items-center gap-2 cursor-pointer flex-1 min-w-0"
                          >
                            <img
                              src={p.images[0]}
                              alt={p.name}
                              className="w-8 h-8 rounded-lg object-contain bg-slate-50 shrink-0"
                            />
                            <div className="truncate">
                              <span className="text-[11px] font-bold text-slate-900 block truncate">
                                {p.name}
                              </span>
                              <span className="text-[10px] text-red-600 font-bold font-mono">
                                NPR {p.price.toLocaleString()}
                              </span>
                            </div>
                          </div>

                          <button
                            onClick={() => onAddToCart(p)}
                            className="p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg cursor-pointer shrink-0 ml-2"
                            title="Add to cart"
                          >
                            <ShoppingCart size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-center gap-1.5 p-3 rounded-2xl bg-white border border-slate-200 w-fit text-slate-400 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-bounce [animation-delay:0.4s]" />
                <span className="text-[11px] ml-1 text-slate-500 font-medium">KHOJAU NEPAL Sathi is thinking...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white border-t border-slate-100 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask anything in English or नेपाली..."
              className="flex-1 bg-slate-100 rounded-2xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-500 border border-transparent focus:bg-white"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="p-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:bg-slate-300 text-white transition-colors cursor-pointer disabled:cursor-not-allowed shadow-xs"
              aria-label="Send message"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

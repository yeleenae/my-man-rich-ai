import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Volume2, VolumeX, Sparkles, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useVoice } from './hooks/useVoice';
import { askAssistant, generateSpeech } from './services/geminiService';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
}

export default function App() {
  const { isListening, transcript, startListening, stopListening, speak, playBase64Audio, isSpeaking } = useVoice();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasGreeted = useRef(false);

  // Initial greeting
  useEffect(() => {
    const greet = async () => {
      if (!hasGreeted.current) {
        const greeting = "Bonjour ma reine. Prête pour ta session shopping ? J'ai déjà préparé la carte noire pour ton BBL, mon amour.";
        setMessages([{
          id: '1',
          text: greeting,
          sender: 'assistant',
          timestamp: new Date()
        }]);
        hasGreeted.current = true;
        
        const audio = await generateSpeech(greeting);
        if (audio) {
          playBase64Audio(audio);
        } else {
          speak(greeting);
        }
      }
    };
    greet();
  }, [speak, playBase64Audio]);

  // Handle transcript changes
  useEffect(() => {
    if (transcript && !isListening) {
      handleUserQuery(transcript);
    }
  }, [transcript, isListening]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages, transcript, isProcessing]);

  const handleUserQuery = async (text: string) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      text,
      sender: 'user',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsProcessing(true);

    const response = await askAssistant(text);
    
    const assistantMsg: Message = {
      id: (Date.now() + 1).toString(),
      text: response,
      sender: 'assistant',
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, assistantMsg]);
    setIsProcessing(false);
    
    // Natural voice playback using Gemini TTS
    const audio = await generateSpeech(response);
    if (audio) {
      playBase64Audio(audio);
    } else {
      speak(response);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-luxury-cream overflow-hidden font-sans">
      {/* LEFT PANEL: The Assistant (Dark, Strong, Masculine) */}
      <div className="w-full md:w-5/12 lg:w-1/3 bg-luxury-ink text-luxury-cream p-8 md:p-12 flex flex-col justify-between relative overflow-hidden shadow-2xl z-20">
        {/* Background texture/glow */}
        <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] rounded-full bg-luxury-gold/10 blur-[100px] pointer-events-none" />
        
        <header className="relative z-10">
          <Badge variant="outline" className="border-luxury-gold/50 text-luxury-gold px-3 py-1 mb-8 uppercase tracking-[0.3em] text-[9px] font-medium rounded-none">
            Ton Milliardaire
          </Badge>
          <h1 className="text-6xl lg:text-7xl font-serif tracking-tighter leading-none mb-4">
            YELEENA<br/>
            <span className="text-luxury-gold italic font-light text-5xl lg:text-6xl">Ma Reine</span>
          </h1>
          <p className="text-xs text-luxury-cream/60 uppercase tracking-[0.2em] max-w-xs leading-relaxed mt-6">
            L'argent n'est pas un problème. Ton BBL, ton shopping, tout est réglé.
          </p>
        </header>

        {/* Interaction Area */}
        <div className="relative z-10 flex flex-col items-start mt-12 mb-8">
          <div className="relative flex items-center justify-center mb-10 ml-4">
            {isListening && (
              <>
                <div className="absolute w-28 h-28 rounded-full border border-luxury-gold/40 animate-[ripple_2s_infinite]" />
                <div className="absolute w-28 h-28 rounded-full border border-luxury-gold/40 animate-[ripple_2s_infinite_0.5s]" />
              </>
            )}
            
            <Button
              size="icon"
              variant="outline"
              className={cn(
                "w-24 h-24 rounded-full border-2 transition-all duration-700 relative z-20",
                isListening 
                  ? "bg-luxury-gold border-luxury-gold text-luxury-ink scale-105 shadow-[0_0_40px_rgba(212,175,55,0.4)]" 
                  : "bg-transparent border-luxury-cream/30 text-luxury-cream hover:border-luxury-gold hover:text-luxury-gold"
              )}
              onClick={isListening ? stopListening : startListening}
            >
              {isListening ? <MicOff size={32} strokeWidth={1.5} /> : <Mic size={32} strokeWidth={1.5} />}
            </Button>

            <div className="absolute -right-16 flex flex-col gap-2">
              <div className={cn(
                "p-2 rounded-full transition-colors",
                isSpeaking ? "text-luxury-gold" : "text-luxury-cream/20"
              )}>
                {isSpeaking ? <Volume2 size={20} /> : <VolumeX size={20} />}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-luxury-gold">
              {isListening ? "JE T'ÉCOUTE MA REINE..." : "PARLE-MOI"}
            </p>
            <p className="text-[10px] text-luxury-cream/40 uppercase tracking-widest">
              {isSpeaking ? "Il te parle..." : "En attente de ta voix"}
            </p>
          </div>
        </div>

        <footer className="relative z-10 flex items-center gap-4 text-[9px] uppercase tracking-widest text-luxury-cream/30">
          <span>BLACK CARD ACTIVE</span>
          <span className="w-1 h-1 bg-luxury-gold/50 rounded-full" />
          <span>PARIS, FR</span>
        </footer>
      </div>

      {/* RIGHT PANEL: The Conversation (Light, Elegant, Editorial) */}
      <div className="w-full md:w-7/12 lg:w-2/3 bg-luxury-cream h-[60vh] md:h-screen flex flex-col relative z-10">
        {/* Subtle grid background */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(#1A1A1A 1px, transparent 1px), linear-gradient(90deg, #1A1A1A 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        
        <ScrollArea className="flex-1 p-6 md:p-12 lg:p-20" ref={scrollRef}>
          <div className="space-y-12 max-w-2xl mx-auto pb-20">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "flex flex-col w-full",
                    msg.sender === 'user' ? "items-end" : "items-start"
                  )}
                >
                  <div className="flex items-center gap-3 mb-3 opacity-40 text-[9px] uppercase tracking-[0.2em]">
                    {msg.sender === 'user' ? (
                      <><span>Yeleena</span><User size={12} /></>
                    ) : (
                      <><Sparkles size={12} /><span>Ton Homme</span></>
                    )}
                  </div>
                  
                  <div className={cn(
                    "text-lg md:text-xl leading-relaxed",
                    msg.sender === 'user' 
                      ? "font-sans text-luxury-ink/80 text-right max-w-[85%]" 
                      : "font-serif text-luxury-ink max-w-[95%] border-l-2 border-luxury-gold pl-6 py-2"
                  )}>
                    {msg.text}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {/* Processing State */}
            {isProcessing && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-start">
                <div className="flex items-center gap-3 mb-3 opacity-40 text-[9px] uppercase tracking-[0.2em]">
                  <Sparkles size={12} /><span>Ton Homme</span>
                </div>
                <div className="border-l-2 border-luxury-gold/30 pl-6 py-4 flex gap-2">
                  <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5 }} className="w-1.5 h-1.5 bg-luxury-ink rounded-full" />
                  <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.2 }} className="w-1.5 h-1.5 bg-luxury-ink rounded-full" />
                  <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.4 }} className="w-1.5 h-1.5 bg-luxury-ink rounded-full" />
                </div>
              </motion.div>
            )}
            
            {/* Live Transcript */}
            {transcript && isListening && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-end">
                <div className="flex items-center gap-3 mb-3 opacity-40 text-[9px] uppercase tracking-[0.2em]">
                  <span>Yeleena (En cours...)</span><Mic size={12} />
                </div>
                <div className="text-lg md:text-xl leading-relaxed font-sans text-luxury-ink/50 text-right max-w-[85%] italic">
                  "{transcript}"
                </div>
              </motion.div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}

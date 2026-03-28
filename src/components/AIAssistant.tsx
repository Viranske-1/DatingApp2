import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  MapPin, 
  Image as ImageIcon, 
  Mic, 
  Send, 
  Bot, 
  User as UserIcon,
  Volume2,
  Loader2,
  X,
  Phone
} from 'lucide-react';
import { createDatingCoach, findDateSpots, generateDreamDate, speakText, connectToLiveAssistant } from '../services/geminiService';
import { GenerateContentResponse } from '@google/genai';

interface Message {
  role: 'user' | 'model';
  text: string;
}

export const AIAssistant: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'coach' | 'spots' | 'dream'>('coach');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "Hello! I'm your Spark AI Coach. How can I help you shine today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [coach, setCoach] = useState<any>(null);
  
  // Date Spots State
  const [spotQuery, setSpotQuery] = useState('');
  const [spotsResult, setSpotsResult] = useState<{ text: string; groundingChunks: any[] } | null>(null);
  
  // Dream Date State
  const [dreamPrompt, setDreamPrompt] = useState('');
  const [dreamImage, setDreamImage] = useState<string | null>(null);
  
  // Voice State
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [liveSession, setLiveSession] = useState<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const workletNodeRef = useRef<AudioWorkletNode | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCoach(createDatingCoach());
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || !coach || isLoading) return;
    
    const userMsg = { role: 'user' as const, text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await coach.sendMessage({ message: input });
      setMessages(prev => [...prev, { role: 'model', text: response.text }]);
    } catch (error) {
      console.error("Coach error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "I'm sorry, I encountered an error. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFindSpots = async () => {
    if (!spotQuery.trim() || isLoading) return;
    setIsLoading(true);
    try {
      const result = await findDateSpots(spotQuery);
      setSpotsResult(result);
    } catch (error) {
      console.error("Spots error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateDream = async () => {
    if (!dreamPrompt.trim() || isLoading) return;
    setIsLoading(true);
    try {
      const imageUrl = await generateDreamDate(dreamPrompt);
      setDreamImage(imageUrl);
    } catch (error) {
      console.error("Dream error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpeak = async (text: string) => {
    try {
      const audioUrl = await speakText(text);
      if (audioUrl) {
        const audio = new Audio(audioUrl);
        audio.play();
      }
    } catch (error) {
      console.error("TTS error:", error);
    }
  };

  const toggleVoice = async () => {
    if (isVoiceActive) {
      liveSession?.close();
      audioStreamRef.current?.getTracks().forEach(track => track.stop());
      audioContextRef.current?.close();
      setIsVoiceActive(false);
      setLiveSession(null);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioStreamRef.current = stream;
        
        const audioContext = new AudioContext({ sampleRate: 16000 });
        if (audioContext.state === 'suspended') {
          await audioContext.resume();
        }
        audioContextRef.current = audioContext;
        
        setIsVoiceActive(true);
        
        const session = await connectToLiveAssistant({
          onopen: () => {
            console.log("Live Assistant connected");
            // Setup audio capture and send to session
            const source = audioContext.createMediaStreamSource(stream);
            const processor = audioContext.createScriptProcessor(4096, 1, 1);
            
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              // Convert to Int16 and then Base64
              const pcmData = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) {
                pcmData[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7FFF;
              }
              const base64Data = btoa(String.fromCharCode(...new Uint8Array(pcmData.buffer)));
              session.sendRealtimeInput({
                audio: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
              });
            };
            
            source.connect(processor);
            processor.connect(audioContext.destination);
          },
          onmessage: async (message: any) => {
            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
              const binary = atob(base64Audio);
              const bytes = new Uint8Array(binary.length);
              for (let i = 0; i < binary.length; i++) {
                bytes[i] = binary.charCodeAt(i);
              }
              const pcmData = new Int16Array(bytes.buffer);
              const floatData = new Float32Array(pcmData.length);
              for (let i = 0; i < pcmData.length; i++) {
                floatData[i] = pcmData[i] / 0x7FFF;
              }
              
              const buffer = audioContext.createBuffer(1, floatData.length, 16000);
              buffer.getChannelData(0).set(floatData);
              const source = audioContext.createBufferSource();
              source.buffer = buffer;
              source.connect(audioContext.destination);
              source.start();
            }
          },
          onclose: () => {
            setIsVoiceActive(false);
            audioStreamRef.current?.getTracks().forEach(track => track.stop());
            audioContextRef.current?.close();
          },
          onerror: (err: any) => console.error("Live error:", err)
        });
        setLiveSession(session);
      } catch (error) {
        console.error("Failed to start voice:", error);
        setIsVoiceActive(false);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-stone-50">
      {/* Header */}
      <div className="p-6 bg-white border-b border-stone-200 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-serif text-brand-deep">Spark AI</h2>
          <p className="text-xs text-stone-500 uppercase tracking-widest">Your Dating Intelligence</p>
        </div>
        <button 
          onClick={toggleVoice}
          className={`p-3 rounded-full transition-all ${isVoiceActive ? 'bg-brand-rose text-brand-deep animate-pulse' : 'bg-stone-100 text-stone-400 hover:bg-stone-200'}`}
        >
          {isVoiceActive ? <X className="size-5" /> : <Mic className="size-5" />}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-stone-200 bg-white">
        <button 
          onClick={() => setActiveTab('coach')}
          className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-all border-b-2 ${activeTab === 'coach' ? 'border-brand-rose text-brand-deep' : 'border-transparent text-stone-400'}`}
        >
          <div className="flex items-center justify-center gap-2">
            <Sparkles className="size-4" />
            Coach
          </div>
        </button>
        <button 
          onClick={() => setActiveTab('spots')}
          className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-all border-b-2 ${activeTab === 'spots' ? 'border-brand-rose text-brand-deep' : 'border-transparent text-stone-400'}`}
        >
          <div className="flex items-center justify-center gap-2">
            <MapPin className="size-4" />
            Spots
          </div>
        </button>
        <button 
          onClick={() => setActiveTab('dream')}
          className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-all border-b-2 ${activeTab === 'dream' ? 'border-brand-rose text-brand-deep' : 'border-transparent text-stone-400'}`}
        >
          <div className="flex items-center justify-center gap-2">
            <ImageIcon className="size-4" />
            Dream
          </div>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {activeTab === 'coach' && (
            <motion.div 
              key="coach"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col h-full p-4"
            >
              <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-4 rounded-2xl shadow-sm ${msg.role === 'user' ? 'bg-brand-deep text-white rounded-tr-none' : 'bg-white text-stone-800 rounded-tl-none border border-stone-100'}`}>
                      <p className="text-sm leading-relaxed">{msg.text}</p>
                      {msg.role === 'model' && (
                        <button 
                          onClick={() => handleSpeak(msg.text)}
                          className="mt-2 text-stone-400 hover:text-brand-rose transition-colors"
                        >
                          <Volume2 className="size-3" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-stone-100 shadow-sm">
                      <Loader2 className="size-4 animate-spin text-brand-rose" />
                    </div>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <input 
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask for dating advice..."
                  className="flex-1 bg-white border border-stone-200 rounded-full px-6 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-rose/20"
                />
                <button 
                  onClick={handleSendMessage}
                  disabled={isLoading}
                  className="bg-brand-deep text-white p-3 rounded-full hover:bg-brand-wine transition-colors disabled:opacity-50"
                >
                  <Send className="size-5" />
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'spots' && (
            <motion.div 
              key="spots"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col h-full p-6 space-y-6"
            >
              <div className="space-y-2">
                <h3 className="text-lg font-serif text-brand-deep">Find the Perfect Spot</h3>
                <p className="text-sm text-stone-500">Tell me what kind of vibe you're looking for, and I'll find the best places nearby.</p>
              </div>
              <div className="flex gap-2">
                <input 
                  type="text"
                  value={spotQuery}
                  onChange={(e) => setSpotQuery(e.target.value)}
                  placeholder="e.g., Cozy wine bar in Brooklyn"
                  className="flex-1 bg-white border border-stone-200 rounded-full px-6 py-3 text-sm focus:outline-none"
                />
                <button 
                  onClick={handleFindSpots}
                  disabled={isLoading}
                  className="bg-brand-rose text-brand-deep px-6 py-3 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-brand-blush transition-colors disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="size-4 animate-spin" /> : 'Search'}
                </button>
              </div>
              {spotsResult && (
                <div className="flex-1 overflow-y-auto bg-white rounded-3xl p-6 border border-stone-100 shadow-sm space-y-4">
                  <div className="prose prose-sm text-stone-800">
                    {spotsResult.text}
                  </div>
                  {spotsResult.groundingChunks.length > 0 && (
                    <div className="pt-4 border-t border-stone-100">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-3">Sources & Locations</p>
                      <div className="space-y-2">
                        {spotsResult.groundingChunks.map((chunk: any, i: number) => (
                          chunk.maps && (
                            <a 
                              key={i}
                              href={chunk.maps.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-3 p-3 rounded-xl bg-stone-50 hover:bg-stone-100 transition-colors group"
                            >
                              <div className="p-2 bg-white rounded-lg shadow-sm group-hover:bg-brand-rose/10 transition-colors">
                                <MapPin className="size-4 text-brand-rose" />
                              </div>
                              <span className="text-xs font-medium text-stone-700">{chunk.maps.title || 'View on Maps'}</span>
                            </a>
                          )
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'dream' && (
            <motion.div 
              key="dream"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col h-full p-6 space-y-6"
            >
              <div className="space-y-2">
                <h3 className="text-lg font-serif text-brand-deep">Visualize Your Dream Date</h3>
                <p className="text-sm text-stone-500">Describe your ideal setting, and I'll bring it to life with AI.</p>
              </div>
              <div className="flex flex-col gap-4">
                <textarea 
                  value={dreamPrompt}
                  onChange={(e) => setDreamPrompt(e.target.value)}
                  placeholder="e.g., A candlelit dinner on a balcony overlooking the Eiffel Tower at sunset, cinematic lighting, elegant atmosphere..."
                  className="w-full bg-white border border-stone-200 rounded-2xl p-4 text-sm focus:outline-none min-h-[100px] resize-none"
                />
                <button 
                  onClick={handleGenerateDream}
                  disabled={isLoading}
                  className="w-full bg-brand-deep text-white py-4 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-brand-wine transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                  Generate Vision
                </button>
              </div>
              {dreamImage && (
                <div className="flex-1 relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
                  <img 
                    src={dreamImage} 
                    alt="Dream Date" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent">
                    <p className="text-white text-[10px] italic opacity-80">AI Generated Vision</p>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

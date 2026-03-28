import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Video, Phone, PlusCircle, Smile, Send, CheckCheck, Check, PhoneOff, Mic, MicOff, Camera, CameraOff, RotateCw, Maximize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MOCK_MESSAGES } from '../constants';
import { Chat, Message } from '../types';

interface ChatScreenProps {
  chat: Chat;
  onBack: () => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ chat, onBack }) => {
  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES);
  const [inputValue, setInputValue] = useState('');
  const [isVideoCallActive, setIsVideoCallActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });
        setLocalStream(stream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing media devices:", err);
      }
    };

    if (isVideoCallActive && !isCameraOff) {
      startCamera();
    } else if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
      setLocalStream(null);
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isVideoCallActive, isCameraOff]);

  useEffect(() => {
    if (localStream) {
      localStream.getAudioTracks().forEach(track => {
        track.enabled = !isMuted;
      });
    }
  }, [isMuted, localStream]);

  useEffect(() => {
    if (localStream) {
      localStream.getVideoTracks().forEach(track => {
        track.enabled = !isCameraOff;
      });
    }
  }, [isCameraOff, localStream]);

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      senderId: 'me',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMe: true,
      status: 'sent'
    };

    setMessages([...messages, newMessage]);
    setInputValue('');

    // Simulate delivery and read
    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === newMessage.id ? { ...m, status: 'delivered' } : m));
    }, 1000);

    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === newMessage.id ? { ...m, status: 'read' } : m));
    }, 3000);

    // Simulate reply
    setTimeout(() => {
      const reply: Message = {
        id: (Date.now() + 1).toString(),
        text: "That sounds wonderful! I'd love to hear more about it.",
        senderId: chat.userName.toLowerCase(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMe: false
      };
      setMessages(prev => [...prev, reply]);
    }, 1500);
  };

  const handleCall = (type: 'video' | 'audio') => {
    if (type === 'video') {
      setIsVideoCallActive(true);
    } else {
      // Mock audio call
      setIsVideoCallActive(true);
      setIsCameraOff(true);
    }
  };

  const handleAddContent = () => {
    // Mock file picker
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = () => {
          const newMessage: Message = {
            id: Date.now().toString(),
            text: '',
            imageUrl: reader.result as string,
            senderId: 'me',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isMe: true,
            status: 'sent'
          };
          setMessages(prev => [...prev, newMessage]);

          // Simulate delivery and read
          setTimeout(() => {
            setMessages(prev => prev.map(m => m.id === newMessage.id ? { ...m, status: 'delivered' } : m));
          }, 1000);

          setTimeout(() => {
            setMessages(prev => prev.map(m => m.id === newMessage.id ? { ...m, status: 'read' } : m));
          }, 3000);
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const handleEmoji = () => {
    setInputValue(prev => prev + '✨');
  };

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack}
            aria-label="Go back"
            className="flex items-center justify-center p-2 hover:bg-gray-50 rounded-full transition-colors cursor-pointer"
          >
            <ArrowLeft className="size-5 text-gray-600" />
          </button>
          <div className="relative">
            <div 
              className="size-10 rounded-full bg-cover bg-center border-2 border-brand-rose/20"
              style={{ backgroundImage: `url("${chat.userImageUrl}")` }}
              role="img"
              aria-label={`${chat.userName}'s profile picture`}
            />
            {chat.isOnline && (
              <div className="absolute bottom-0 right-0 size-3 bg-green-500 border-2 border-white rounded-full" aria-label="Online"></div>
            )}
          </div>
          <div className="flex flex-col">
            <h1 className="font-serif text-lg leading-tight text-brand-deep">{chat.userName}</h1>
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
              {chat.isOnline ? 'Online now' : 'Away'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => handleCall('video')}
            aria-label="Start video call"
            className="p-2 hover:bg-gray-50 rounded-full text-gray-500 cursor-pointer"
          >
            <Video className="size-5" />
          </button>
          <button 
            onClick={() => handleCall('audio')}
            aria-label="Start audio call"
            className="p-2 hover:bg-gray-50 rounded-full text-gray-500 cursor-pointer"
          >
            <Phone className="size-5" />
          </button>
        </div>
      </header>

      {/* Chat Area */}
      <main ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 bg-[#fffcfb]">
        <div className="flex justify-center">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest bg-white px-3 py-1 rounded-full border border-gray-50">Today</span>
        </div>

        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.isMe ? 'flex-col items-end' : 'items-end gap-2'} max-w-[85%] ${msg.isMe ? 'ml-auto' : ''}`}
          >
            {!msg.isMe && (
              <div 
                className="size-8 rounded-full bg-cover bg-center shrink-0 mb-1"
                style={{ backgroundImage: `url("${chat.userImageUrl}")` }}
              />
            )}
            <div className={`flex flex-col gap-1 ${msg.isMe ? 'items-end' : ''}`}>
              {msg.imageUrl && (
                <div className="rounded-2xl overflow-hidden shadow-lg border-2 border-white mb-2">
                  <img src={msg.imageUrl} alt="Shared content" className="w-48 h-64 object-cover" referrerPolicy="no-referrer" />
                </div>
              )}
              {msg.text && (
                <div className={`${msg.isMe ? 'bg-brand-rose text-white' : 'bg-brand-rose/20 text-brand-deep'} px-4 py-3 rounded-2xl ${msg.isMe ? 'rounded-br-none shadow-md' : 'rounded-bl-none shadow-sm'}`}>
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                </div>
              )}
              <div className="flex items-center gap-1 mt-1">
                <span className="text-[10px] text-gray-400">{msg.timestamp}</span>
                {msg.isMe && (
                  <div className="flex items-center">
                    {msg.status === 'read' ? (
                      <CheckCheck className="size-3 text-brand-rose" />
                    ) : msg.status === 'delivered' ? (
                      <CheckCheck className="size-3 text-gray-400" />
                    ) : (
                      <Check className="size-3 text-gray-400" />
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        <div className="flex items-center gap-2">
          <div 
            className="size-8 rounded-full bg-cover bg-center shrink-0"
            style={{ backgroundImage: `url("${chat.userImageUrl}")` }}
          />
          <div className="bg-gray-100 px-3 py-2 rounded-full flex gap-1 items-center">
            <div className="size-1 bg-gray-400 rounded-full animate-pulse"></div>
            <div className="size-1 bg-gray-400 rounded-full animate-pulse delay-75"></div>
            <div className="size-1 bg-gray-400 rounded-full animate-pulse delay-150"></div>
          </div>
        </div>
      </main>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100">
        <div className="flex items-center gap-2 bg-gray-50 rounded-full px-4 py-2 border border-gray-200">
          <button 
            onClick={handleAddContent}
            aria-label="Add content"
            className="text-gray-400 hover:text-brand-rose cursor-pointer"
          >
            <PlusCircle className="size-5" />
          </button>
          <input 
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 placeholder-gray-400" 
            placeholder="Type a message..." 
            aria-label="Message input"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          />
          <button 
            onClick={handleEmoji}
            aria-label="Open emoji picker"
            className="text-gray-400 hover:text-brand-rose cursor-pointer"
          >
            <Smile className="size-5" />
          </button>
          <button 
            onClick={handleSendMessage}
            aria-label="Send message"
            className="bg-brand-rose text-white size-8 rounded-full flex items-center justify-center shadow-md hover:scale-105 transition-transform active:scale-95 cursor-pointer"
          >
            <Send className="size-4 fill-current" />
          </button>
        </div>
      </div>

      {/* Video Call Overlay */}
      <AnimatePresence>
        {isVideoCallActive && (
          <motion.div 
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="fixed inset-0 z-[100] bg-brand-deep flex flex-col"
          >
            {/* Remote Video (Simulated) */}
            <div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url("${chat.userImageUrl}")` }}
            >
              <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" />
            </div>

            {/* Header Info */}
            <div className="relative z-10 p-8 flex flex-col items-center text-white">
              <div className="size-20 rounded-full border-2 border-brand-rose p-1 mb-4">
                <div 
                  className="size-full rounded-full bg-cover bg-center"
                  style={{ backgroundImage: `url("${chat.userImageUrl}")` }}
                />
              </div>
              <h2 className="font-serif text-2xl font-bold mb-1">{chat.userName}</h2>
              <p className="text-brand-rose-dark text-xs font-bold uppercase tracking-widest animate-pulse">On Video Call</p>
            </div>

            {/* Local Video */}
            <div className="absolute top-8 right-8 z-20 w-32 aspect-[3/4] rounded-2xl overflow-hidden border-2 border-white/30 shadow-2xl bg-stone-800">
              {isCameraOff ? (
                <div className="size-full flex items-center justify-center bg-stone-900 text-stone-600">
                  <CameraOff className="size-8" />
                </div>
              ) : (
                <video 
                  ref={localVideoRef}
                  autoPlay 
                  playsInline 
                  muted 
                  className="size-full object-cover scale-x-[-1]"
                />
              )}
              <div className="absolute bottom-2 right-2">
                <button className="bg-black/40 backdrop-blur-md p-1.5 rounded-lg text-white">
                  <Maximize2 className="size-3" />
                </button>
              </div>
            </div>

            {/* Controls */}
            <div className="mt-auto relative z-10 p-12 flex flex-col items-center gap-8">
              <div className="flex items-center gap-6">
                <button 
                  onClick={() => setIsMuted(!isMuted)}
                  className={`size-14 rounded-full flex items-center justify-center transition-all ${isMuted ? 'bg-white text-brand-deep' : 'bg-white/10 backdrop-blur-md text-white border border-white/20'}`}
                >
                  {isMuted ? <MicOff className="size-6" /> : <Mic className="size-6" />}
                </button>
                
                <button 
                  onClick={() => setIsVideoCallActive(false)}
                  className="size-20 rounded-full bg-red-500 flex items-center justify-center text-white shadow-2xl shadow-red-500/40 hover:scale-110 transition-transform active:scale-95"
                >
                  <PhoneOff className="size-8" />
                </button>

                <button 
                  onClick={() => setIsCameraOff(!isCameraOff)}
                  className={`size-14 rounded-full flex items-center justify-center transition-all ${isCameraOff ? 'bg-white text-brand-deep' : 'bg-white/10 backdrop-blur-md text-white border border-white/20'}`}
                >
                  {isCameraOff ? <CameraOff className="size-6" /> : <Camera className="size-6" />}
                </button>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => setIsCameraOff(!isCameraOff)}
                  className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 backdrop-blur-md border border-white/10 text-white text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <RotateCw className="size-4" /> Flip
                </button>
                <button 
                  onClick={() => setInputValue(prev => prev + '💖')}
                  className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 backdrop-blur-md border border-white/10 text-white text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Smile className="size-4" /> Effects
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};


import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Activity, 
  BarChart3, 
  Waves, 
  Bell,
  Search,
  Apple,
  Cpu,
  Bluetooth,
  FlaskConical,
  User,
  MessageSquareText,
  X,
  Send,
  Loader2,
  Sparkles,
  Bot,
  Globe,
  Wifi,
  WifiOff,
  History,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Signal,
  SignalHigh,
  SignalLow,
  SignalMedium
} from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: any) => void;
  sensorConnected: boolean;
}

interface ConnectionLog {
  timestamp: string;
  status: 'connected' | 'disconnected' | 'reconnecting' | 'failed';
  message: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange, sensorConnected }) => {
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'ai', text: string}[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  
  // Connection states
  const [connectionLogs, setConnectionLogs] = useState<ConnectionLog[]>([]);
  const [showLogs, setShowLogs] = useState(false);
  const [reconnectAttempt, setReconnectAttempt] = useState(0);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [nextRetryIn, setNextRetryIn] = useState<number | null>(null);
  const lastStatus = useRef<boolean | null>(null);
  const retryTimerRef = useRef<number | null>(null);

  // Simulated RSSI based on connection state
  const rssiValue = useMemo(() => {
    if (!sensorConnected) return -100;
    // Simulate a slightly fluctuating strong signal
    return -40 - Math.floor(Math.random() * 10);
  }, [sensorConnected, Date.now()]);

  const signalStrength = useMemo(() => {
    if (!sensorConnected) return 0;
    if (rssiValue > -50) return 4;
    if (rssiValue > -70) return 3;
    if (rssiValue > -85) return 2;
    return 1;
  }, [rssiValue, sensorConnected]);

  const addLog = (status: ConnectionLog['status'], message: string) => {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setConnectionLogs(prev => [{ timestamp: now, status, message }, ...prev].slice(0, 15));
  };

  useEffect(() => {
    if (lastStatus.current !== sensorConnected) {
      if (sensorConnected) {
        // Just connected
        setIsReconnecting(false);
        setReconnectAttempt(0);
        setNextRetryIn(null);
        if (retryTimerRef.current) window.clearTimeout(retryTimerRef.current);
        addLog('connected', 'Secure BLE link established');
      } else {
        // Connection lost
        addLog('disconnected', 'Link lost: Signal dropped below threshold');
        initiateReconnection();
      }
      lastStatus.current = sensorConnected;
    }
  }, [sensorConnected]);

  const initiateReconnection = () => {
    if (sensorConnected) return;
    
    setIsReconnecting(true);
    const delay = Math.min(Math.pow(2, reconnectAttempt) * 1000, 30000); // Exponential backoff max 30s
    setNextRetryIn(Math.ceil(delay / 1000));
    
    addLog('reconnecting', `Attempting sync (${reconnectAttempt + 1})...`);

    // Simulated countdown
    const countdownInterval = window.setInterval(() => {
      setNextRetryIn(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(countdownInterval);
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    retryTimerRef.current = window.setTimeout(() => {
      setReconnectAttempt(prev => prev + 1);
      // In a real app, this would trigger a hardware scan or BLE connect
      if (!sensorConnected) initiateReconnection();
    }, delay);
  };

  const navItems = [
    { id: 'dashboard', label: 'Live Monitor', icon: <Cpu size={20} /> },
    { id: 'signals', label: 'PPG Waveforms', icon: <Waves size={20} /> },
    { id: 'lab', label: 'Diagnostic Lab', icon: <FlaskConical size={20} /> },
    { id: 'nutrition', label: 'Nutrition AI', icon: <Apple size={20} /> },
    { id: 'research', label: 'Research Hub', icon: <Globe size={20} /> },
    { id: 'analysis', label: 'Insights', icon: <BarChart3 size={20} /> },
  ];

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Context: You are HemaPulse AI, a clinical assistant for a smart anemia wearable. 
        Help the user understand their sensor data, explain anemia concepts (Hb, MCV, PPG), 
        and provide professional medical context. User says: "${userMessage}"`,
      });
      setChatHistory(prev => [...prev, { role: 'ai', text: response.text }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'ai', text: "I'm having trouble connecting right now. Please try again later." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row relative bg-slate-50">
      {/* Sidebar */}
      <aside className="w-full md:w-80 bg-white border-r border-slate-200 flex-shrink-0 z-20 flex flex-col h-screen sticky top-0">
        <div className="p-6 border-b border-slate-100 bg-white">
          <div className="flex items-center gap-3">
            <div className="bg-red-600 p-2.5 rounded-xl text-white shadow-xl shadow-red-100 ring-4 ring-red-50">
              <Activity size={24} />
            </div>
            <div>
              <h1 className="font-black text-2xl tracking-tighter text-slate-900 leading-none">HemaPulse<span className="text-red-600">AI</span></h1>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Bio-Telemetry Suite</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 p-5 space-y-1.5 overflow-y-auto scrollbar-hide">
          <p className="px-4 pb-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Medical Analysis</p>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-bold transition-all duration-300 relative group overflow-hidden ${
                activeTab === item.id 
                ? 'bg-slate-900 text-white shadow-2xl shadow-slate-300 translate-x-1.5' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className={`${activeTab === item.id ? 'text-red-400' : 'text-slate-400 group-hover:text-slate-900'} transition-colors`}>{item.icon}</span>
              {item.label}
              {activeTab === item.id && <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-red-600 rounded-l-full"></div>}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-100 bg-white space-y-6">
          <button 
            onClick={() => setIsAssistantOpen(true)}
            className="w-full flex items-center justify-between px-6 py-5 bg-slate-900 text-white rounded-[1.75rem] text-sm font-black transition-all hover:bg-slate-800 hover:-translate-y-1 group shadow-2xl shadow-slate-200"
          >
            <div className="flex items-center gap-3">
              <Bot size={22} className="text-red-400" />
              Ask HemaGPT
            </div>
            <Sparkles size={18} className="animate-pulse" />
          </button>

          {/* Enhanced ESP32 Connectivity Card */}
          <div className={`relative overflow-hidden rounded-[2rem] border-2 transition-all duration-700 p-6 ${
            sensorConnected 
              ? 'bg-white border-green-500/30 shadow-[0_20px_50px_-12px_rgba(34,197,94,0.15)]' 
              : 'bg-slate-50 border-slate-200 shadow-none'
          }`}>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2 rounded-xl transition-all duration-500 ${sensorConnected ? 'bg-green-100 text-green-600 rotate-12' : 'bg-slate-200 text-slate-500 scale-95'}`}>
                    <Bluetooth size={18} className={!sensorConnected && isReconnecting ? 'animate-spin-slow' : ''} />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block leading-none mb-0.5">Vitals Hub</span>
                    <span className={`text-[11px] font-black ${sensorConnected ? 'text-slate-900' : 'text-slate-500'}`}>ESP32-S3 Core</span>
                  </div>
                </div>
                <button 
                  onClick={() => setShowLogs(!showLogs)}
                  className={`p-2 rounded-xl transition-all ${showLogs ? 'bg-slate-900 text-white' : 'hover:bg-slate-100 text-slate-400'}`}
                >
                  <History size={16} />
                </button>
              </div>

              <div className="flex items-end justify-between mb-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${sensorConnected ? 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.8)] animate-pulse' : 'bg-slate-300'}`}></div>
                    <h4 className={`text-base font-black tracking-tight leading-none ${sensorConnected ? 'text-slate-900' : 'text-slate-500'}`}>
                      {sensorConnected ? 'Live Syncing' : isReconnecting ? `Retrying (${nextRetryIn}s)` : 'Searching...'}
                    </h4>
                  </div>
                  <p className="text-[10px] text-slate-400 font-bold ml-4.5">
                    {sensorConnected ? 'Encrypted Channel #09' : 'Attempting auto-recovery'}
                  </p>
                </div>

                {/* RSSI Strength */}
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((bar) => (
                      <div
                        key={bar}
                        className={`w-1 h-3 rounded-full transition-all duration-300 ${
                          bar <= signalStrength
                            ? bar === 4 ? 'bg-green-500' : 'bg-green-400'
                            : 'bg-slate-200'
                        }`}
                        style={{
                          height: `${bar * 3 + 2}px`
                        }}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-black text-slate-400">
                    {rssiValue} dBm
                  </span>
                </div>
              </div>

              {/* Connection Logs */}
              {showLogs && (
                <div className="mt-4 space-y-2 max-h-32 overflow-y-auto">
                  {connectionLogs.map((log, index) => (
                    <div key={index} className="flex items-center gap-2 text-[10px]">
                      <span className="text-slate-400 font-mono">{log.timestamp}</span>
                      {log.status === 'connected' && <CheckCircle2 size={10} className="text-green-500" />}
                      {log.status === 'disconnected' && <X size={10} className="text-red-500" />}
                      {log.status === 'reconnecting' && <RefreshCw size={10} className="text-yellow-500 animate-spin" />}
                      {log.status === 'failed' && <AlertCircle size={10} className="text-red-500" />}
                      <span className="text-slate-600">{log.message}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        {children}
      </main>

      {/* AI Assistant Chat */}
      {isAssistantOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="bg-red-600 p-2 rounded-xl text-white">
                  <Bot size={20} />
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-900">HemaGPT Assistant</h3>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">AI Clinical Advisor</p>
                </div>
              </div>
              <button
                onClick={() => setIsAssistantOpen(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {chatHistory.length === 0 && (
                <div className="text-center py-8">
                  <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MessageSquareText size={24} className="text-slate-400" />
                  </div>
                  <p className="text-slate-500 text-sm">Ask me anything about your anemia readings, nutrition, or health insights.</p>
                </div>
              )}
              
              {chatHistory.map((msg, index) => (
                <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user' 
                      ? 'bg-slate-900 text-white' 
                      : 'bg-slate-100 text-slate-900'
                  }`}>
                    <p className="text-sm">{msg.text}</p>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 rounded-2xl px-4 py-3">
                    <Loader2 size={16} className="animate-spin text-slate-400" />
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleSendMessage} className="p-6 border-t border-slate-100">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask about your readings..."
                  className="flex-1 px-4 py-3 bg-slate-50 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isTyping}
                  className="bg-red-600 text-white p-3 rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={16} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
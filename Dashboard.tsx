
import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Droplets, 
  Thermometer, 
  Move, 
  Zap,
  Activity,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  Loader2,
  Stethoscope,
  Info
} from 'lucide-react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area
} from 'recharts';
import { GoogleGenAI } from '@google/genai';
import { PatientMetrics } from '../types';

interface DashboardProps {
  liveData: PatientMetrics;
}

const historyData = Array.from({ length: 20 }, (_, i) => ({
  time: i,
  hr: 70 + Math.random() * 5,
  spo2: 97 + Math.random() * 3,
  temp: 36.5 + Math.random() * 0.2
}));

export const Dashboard: React.FC<DashboardProps> = ({ liveData }) => {
  const [reliabilityMsg, setReliabilityMsg] = useState<string>('Analyzing signal integrity...');
  const [reliabilityScore, setReliabilityScore] = useState<number>(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [symptomInsight, setSymptomInsight] = useState<string | null>(null);
  const [analyzingSymptoms, setAnalyzingSymptoms] = useState(false);

  useEffect(() => {
    const analyzeSignal = async () => {
      setIsAnalyzing(true);
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: `Evaluate PPG signal reliability. Data: RED=${liveData.redIntensity}, IR=${liveData.irIntensity}, MotionDetected=${liveData.motion.detected}, Perfusion=${liveData.perfusionIndex}. 
          Return exactly one short sentence (max 12 words) explaining the data quality for clinical diagnosis. Be professional.`,
        });
        setReliabilityMsg(response.text);
        setReliabilityScore(liveData.motion.detected ? 45 : 98);
      } catch (err) {
        console.error("AI Analysis failed", err);
      } finally {
        setIsAnalyzing(false);
      }
    };

    const interval = setInterval(analyzeSignal, 15000);
    analyzeSignal();
    return () => clearInterval(interval);
  }, [liveData.motion.detected]);

  const toggleSymptom = (s: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
    );
  };

  const analyzeSymptoms = async () => {
    if (selectedSymptoms.length === 0) return;
    setAnalyzingSymptoms(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Analyze patient symptoms: [${selectedSymptoms.join(', ')}] in context of live biometrics: 
      Hb: ${liveData.hemoglobin}, SpO2: ${liveData.spO2}%, PI: ${liveData.perfusionIndex}.
      Provide a highly professional clinical correlation insight (max 40 words).`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      setSymptomInsight(response.text);
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzingSymptoms(false);
    }
  };

  const symptomList = ["Fatigue", "Cold Extremities", "Brain Fog", "Dizziness", "Palpitations", "Shortness of Breath"];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">HemaPulse Monitor</h2>
          <p className="text-slate-500 font-medium">Real-time telemetry from your wearable sensor</p>
        </div>
        <div className="flex gap-3">
           <div className={`flex items-center gap-3 px-4 py-2 rounded-2xl border ${reliabilityScore > 80 ? 'bg-green-50 border-green-100 text-green-700' : 'bg-amber-50 border-amber-100 text-amber-700'} transition-all shadow-sm`}>
             {isAnalyzing ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={18} />}
             <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-widest leading-none">AI Reliability Index</span>
                <span className="text-xs font-bold">{reliabilityScore}% Confidence</span>
             </div>
           </div>
           <span className="bg-red-600 text-white text-[10px] font-black px-4 py-2 rounded-2xl flex items-center gap-2 shadow-lg shadow-red-200">
             <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></div>
             LIVE STREAM
           </span>
        </div>
      </div>

      <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-4 border-l-4 border-l-blue-500 animate-in fade-in slide-in-from-left duration-500">
        <div className="bg-blue-50 p-3 rounded-2xl text-blue-600">
          <Sparkles size={24} />
        </div>
        <div className="flex-1">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Intelligence Insight</p>
          <p className="text-sm font-bold text-slate-700 leading-snug">{reliabilityMsg}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard label="Heart Rate" value={Math.round(liveData.heartRate)} unit="BPM" icon={<Heart className="text-red-500" />} trend="+2" color="border-red-100" />
        <MetricCard label="Blood Oxygen" value={Math.round(liveData.spO2)} unit="%" icon={<Droplets className="text-blue-500" />} trend="0.5" color="border-blue-100" />
        <MetricCard label="Body Temp" value={liveData.temperature.toFixed(1)} unit="°C" icon={<Thermometer className="text-orange-500" />} trend="-0.1" color="border-orange-100" />
        <MetricCard label="Hemoglobin" value={liveData.hemoglobin.toFixed(1)} unit="g/dL" icon={<Zap className="text-purple-500" />} trend="New" color="border-purple-100" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-8">
              <h3 className="font-black text-slate-800 flex items-center gap-2 text-lg uppercase tracking-tight">
                <Activity className="text-red-600" size={20} />
                Session Vitals
              </h3>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={historyData}>
                  <defs>
                    <linearGradient id="colorHr" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis hide dataKey="time" />
                  <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} />
                  <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}} />
                  <Area type="monotone" dataKey="hr" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorHr)" animationDuration={1000} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden">
             <div className="flex items-center gap-3 mb-6 text-red-600">
               <Stethoscope size={24} />
               <h3 className="text-xl font-black text-slate-800 tracking-tight">AI Symptom Correlation</h3>
             </div>
             
             <div className="flex flex-wrap gap-2 mb-8">
               {symptomList.map(s => (
                 <button 
                  key={s} 
                  onClick={() => toggleSymptom(s)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                    selectedSymptoms.includes(s) 
                    ? 'bg-red-600 text-white border-red-600 shadow-md' 
                    : 'bg-white text-slate-500 border-slate-200 hover:border-red-200'
                  }`}
                 >
                   {s}
                 </button>
               ))}
             </div>

             <div className="flex flex-col md:flex-row gap-6 items-start">
               <button 
                onClick={analyzeSymptoms}
                disabled={analyzingSymptoms || selectedSymptoms.length === 0}
                className="bg-slate-900 text-white px-8 py-4 rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-slate-800 transition-all disabled:opacity-50 shrink-0"
               >
                 {analyzingSymptoms ? <Loader2 className="animate-spin" size={20} /> : "Run Correlation Analysis"}
               </button>
               
               {symptomInsight && (
                 <div className="bg-red-50 p-6 rounded-2xl border border-red-100 animate-in slide-in-from-left-4 duration-300">
                   <p className="text-xs font-bold text-red-800 leading-relaxed italic">"{symptomInsight}"</p>
                 </div>
               )}
             </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
            <h3 className="font-black text-slate-800 mb-6 flex items-center gap-2 uppercase text-sm tracking-tight">
              <Move className="text-blue-600" size={18} />
              Inertial Metrics
            </h3>
            <div className="space-y-4">
               <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500">Activity State</span>
                  <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${liveData.motion.detected ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                    {liveData.motion.detected ? 'Movement' : 'Static'}
                  </span>
               </div>
               <div className="grid grid-cols-3 gap-3">
                  <div className="bg-slate-50 p-3 rounded-2xl text-center border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1">X</p>
                    <p className="text-sm font-black text-slate-800">{liveData.motion.x.toFixed(2)}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl text-center border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Y</p>
                    <p className="text-sm font-black text-slate-800">{liveData.motion.y.toFixed(2)}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl text-center border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Z</p>
                    <p className="text-sm font-black text-slate-800">{liveData.motion.z.toFixed(2)}</p>
                  </div>
               </div>
            </div>
          </div>

          <div className="bg-slate-900 p-8 rounded-[2rem] shadow-2xl relative overflow-hidden group">
             <div className="relative z-10 text-white">
                <h3 className="font-black text-sm uppercase tracking-widest mb-6 opacity-60">Opto-Acoustic Path</h3>
                <div className="space-y-6">
                   <div className="space-y-2">
                      <div className="flex justify-between text-[10px] font-black uppercase mb-1">
                         <span className="text-red-400">RED Spectrum</span>
                         <span>{liveData.redIntensity}</span>
                      </div>
                      <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                         <div className="bg-red-500 h-full transition-all duration-700 ease-out" style={{width: `${(liveData.redIntensity / 100000) * 100}%`}}></div>
                      </div>
                   </div>
                   <div className="space-y-2">
                      <div className="flex justify-between text-[10px] font-black uppercase mb-1">
                         <span className="text-orange-400">IR Spectrum</span>
                         <span>{liveData.irIntensity}</span>
                      </div>
                      <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                         <div className="bg-orange-500 h-full transition-all duration-700 ease-out" style={{width: `${(liveData.irIntensity / 100000) * 100}%`}}></div>
                      </div>
                   </div>
                </div>
             </div>
             <Droplets size={120} className="absolute -bottom-10 -right-10 text-white/5 group-hover:scale-110 transition-transform duration-700" />
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard: React.FC<{label: string, value: any, unit: string, icon: any, trend: string, color: string}> = ({ label, value, unit, icon, trend, color }) => (
  <div className={`bg-white p-6 rounded-[2rem] border-2 ${color} shadow-sm hover:shadow-xl transition-all hover:-translate-y-1 duration-300`}>
    <div className="flex justify-between items-start mb-6">
      <div className="p-4 rounded-2xl bg-slate-50 shadow-inner">{icon}</div>
      <div className="flex items-center gap-1 text-[10px] font-black text-slate-400 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-100">
        <ArrowUpRight size={14} className="text-slate-300" />
        {trend}
      </div>
    </div>
    <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest leading-none mb-2">{label}</h3>
    <div className="flex items-baseline gap-1">
      <p className="text-4xl font-black text-slate-900 tracking-tighter">{value}</p>
      <p className="text-xs font-black text-slate-400 uppercase">{unit}</p>
    </div>
  </div>
);

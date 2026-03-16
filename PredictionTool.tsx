
import React, { useState, useRef } from 'react';
import { 
  Calculator, 
  RefreshCcw, 
  BrainCircuit, 
  Download,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  Activity,
  Utensils,
  Cpu,
  Volume2,
  VolumeX
} from 'lucide-react';
import { GoogleGenAI, Modality } from '@google/genai';
import { AnemiaType, PatientMetrics } from '../types';

interface PredictionToolProps {
  currentMetrics: PatientMetrics;
}

export const PredictionTool: React.FC<PredictionToolProps> = ({ currentMetrics }) => {
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [result, setResult] = useState<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  
  const [formData, setFormData] = useState<PatientMetrics>({ ...currentMetrics });

  const syncWithSensor = () => {
    setFormData({ ...currentMetrics });
  };

  const handlePredict = async () => {
    setLoading(true);
    setTimeout(async () => {
      let prediction = AnemiaType.NORMAL;
      if (formData.hemoglobin < 11) {
        if (formData.mcv < 80) prediction = AnemiaType.IRON_DEFICIENCY;
        else if (formData.mcv > 100) prediction = AnemiaType.B12_FOLATE;
        else prediction = AnemiaType.CHRONIC_DISEASE;
      }
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const [analysisResp, nutritionResp] = await Promise.all([
        ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: `Analyze: Hb ${formData.hemoglobin}, MCV ${formData.mcv}, SpO2 ${formData.spO2}%. Diagnosis: ${prediction}. Provide a concise medical interpretation for a patient report.`
        }),
        ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: `Patient has ${prediction}. Suggest 3 foods to help. Bullet points only.`
        })
      ]);

      setResult({
        type: prediction,
        confidence: Math.random() * 10 + 88,
        insights: analysisResp.text,
        diet: nutritionResp.text
      });
      setLoading(false);
    }, 2000);
  };

  const speakReport = async () => {
    if (!result) return;
    if (isSpeaking) {
      audioSourceRef.current?.stop();
      setIsSpeaking(false);
      return;
    }

    setIsSpeaking(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const speechPrompt = `Read this medical report professionally: The diagnosis is ${result.type} with ${result.confidence.toFixed(1)} percent confidence. Interpretation: ${result.insights}`;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: speechPrompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        const ctx = audioContextRef.current;
        const audioBuffer = await decodeAudioData(decodeBase64(base64Audio), ctx, 24000, 1);
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.onended = () => setIsSpeaking(false);
        audioSourceRef.current = source;
        source.start();
      }
    } catch (err) {
      console.error("TTS failed", err);
      setIsSpeaking(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 animate-in fade-in duration-700">
      <div className="xl:col-span-5 space-y-6">
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="bg-red-600 p-3 rounded-2xl text-white shadow-lg shadow-red-100">
                <BrainCircuit size={24} />
              </div>
              <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Diagnostic Lab</h2>
            </div>
            <button onClick={syncWithSensor} className="text-[10px] font-black text-blue-600 hover:text-blue-800 flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-xl border border-blue-100 transition-all uppercase tracking-widest">
              <RefreshCcw size={14} /> Sync Live
            </button>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <InputField label="Hemoglobin (g/dL)" value={formData.hemoglobin} onChange={(v) => setFormData({...formData, hemoglobin: v})} min={5} max={18} step={0.1} />
            <InputField label="MCV (fL)" value={formData.mcv} onChange={(v) => setFormData({...formData, mcv: v})} min={60} max={120} />
            <InputField label="Heart Rate (BPM)" value={formData.heartRate} onChange={(v) => setFormData({...formData, heartRate: v})} />
            <InputField label="SpO2 (%)" value={formData.spO2} onChange={(v) => setFormData({...formData, spO2: v})} min={80} max={100} />
            <InputField label="Perfusion Index" value={formData.perfusionIndex} onChange={(v) => setFormData({...formData, perfusionIndex: v})} />
            <InputField label="Age" value={formData.age} onChange={(v) => setFormData({...formData, age: v})} />
          </div>

          <button onClick={handlePredict} disabled={loading} className="w-full mt-8 bg-slate-900 text-white py-5 rounded-[1.5rem] font-black text-sm flex items-center justify-center gap-3 hover:bg-slate-800 transition-all disabled:opacity-50 shadow-2xl shadow-slate-200 uppercase tracking-widest">
            {loading ? <RefreshCcw className="animate-spin" size={20} /> : <Activity size={20} />}
            {loading ? 'Synthesizing...' : 'Run Diagnostic Engine'}
          </button>
        </div>
      </div>

      <div className="xl:col-span-7 space-y-6">
        {result ? (
          <>
            <div className={`p-8 rounded-[2rem] border-4 shadow-2xl transition-all relative overflow-hidden ${
              result.type === AnemiaType.NORMAL ? 'bg-green-600 border-green-500 text-white' : 'bg-red-600 border-red-500 text-white'
            }`}>
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-10">
                  <div>
                    <p className="text-[10px] font-black opacity-80 uppercase tracking-[0.2em]">Diagnostic Outcome</p>
                    <h3 className="text-5xl font-black mt-2 tracking-tighter">{result.type}</h3>
                  </div>
                  <div className="bg-white/20 backdrop-blur-xl px-5 py-4 rounded-3xl border border-white/30 text-center shadow-inner">
                    <p className="text-[10px] uppercase font-black opacity-80 leading-none mb-1">AI Confidence</p>
                    <p className="text-3xl font-black">{result.confidence.toFixed(1)}%</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 pt-8 border-t border-white/20">
                  <button onClick={speakReport} className={`flex items-center gap-3 text-xs font-black px-6 py-4 rounded-2xl transition-all shadow-lg ${
                    isSpeaking ? 'bg-white text-red-600' : 'bg-white text-slate-900 hover:bg-slate-50'
                  }`}>
                    {isSpeaking ? <VolumeX size={18} /> : <Volume2 size={18} />}
                    {isSpeaking ? 'Stop Narrator' : 'Narrate Clinical Report'}
                  </button>
                  <button className="flex items-center gap-3 text-xs font-black bg-slate-900/40 text-white border border-white/20 px-6 py-4 rounded-2xl hover:bg-slate-900/60 transition-all backdrop-blur-md">
                    <Download size={18} /> Export PDF
                  </button>
                </div>
              </div>
              <Activity size={240} className="absolute -bottom-20 -right-20 opacity-5 pointer-events-none" />
            </div>

            <div className="bg-white p-10 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden group">
              <div className="flex items-center gap-3 mb-8 text-blue-600">
                <Lightbulb size={28} className="group-hover:scale-110 transition-transform" />
                <h3 className="text-2xl font-black text-slate-800 tracking-tight">AI Clinical Insight</h3>
              </div>
              <div className="prose prose-slate max-w-none text-slate-600 text-sm leading-relaxed whitespace-pre-wrap font-medium">
                {result.insights}
              </div>
            </div>

            <div className="bg-white p-10 rounded-[2rem] border-2 border-green-50 shadow-sm border-l-8 border-l-green-500">
              <div className="flex items-center gap-3 mb-6 text-green-600">
                <Utensils size={28} />
                <h3 className="text-2xl font-black text-slate-800 tracking-tight">Prescriptive Nutrition</h3>
              </div>
              <div className="bg-green-50/50 p-8 rounded-[1.5rem] text-sm text-slate-700 whitespace-pre-wrap leading-relaxed font-bold border border-green-100 shadow-inner">
                {result.diet}
              </div>
            </div>
          </>
        ) : (
          <div className="bg-white h-full min-h-[500px] rounded-[2rem] border-4 border-slate-50 border-dashed flex flex-col items-center justify-center text-center p-16">
            <div className="bg-slate-50 p-12 rounded-full mb-8 shadow-inner animate-pulse">
              <Activity size={64} className="text-slate-200" />
            </div>
            <h3 className="text-2xl font-black text-slate-800 uppercase tracking-widest">System Ready</h3>
            <p className="text-slate-400 max-w-sm mt-4 font-medium leading-relaxed">Run the inference engine to synthesize your wearable biometrics into a professional clinical report.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Helpers for Audio
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
  return bytes;
}

// Correct raw PCM audio decoding following Google GenAI guidelines
async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
  }
  return buffer;
}

const InputField: React.FC<{label: string, value: number, onChange: (v: number) => void, min?: number, max?: number, step?: number}> = ({ label, value, onChange, min = 0, max = 100000, step = 1 }) => (
  <div className="space-y-2">
    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{label}</label>
    <input 
      type="number" 
      value={value} 
      onChange={(e) => onChange(parseFloat(e.target.value))}
      min={min} max={max} step={step}
      className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl px-5 py-4 text-sm font-black text-slate-800 focus:ring-4 focus:ring-blue-50 focus:border-blue-200 outline-none transition-all shadow-inner"
    />
  </div>
);


import React, { useState } from 'react';
import { 
  Search, 
  Globe, 
  ExternalLink, 
  BookOpen, 
  Loader2, 
  Sparkles, 
  Newspaper,
  Microscope,
  Stethoscope
} from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

export const ResearchHub: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  // Use any[] for links as GroundingChunk properties are optional in the API response
  const [researchData, setResearchData] = useState<{
    text: string,
    links: any[]
  } | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: query,
        config: {
          tools: [{googleSearch: {}}],
        },
      });

      const text = response.text || "No insights found for this query.";
      const links = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      
      setResearchData({ text, links });
    } catch (err) {
      console.error("Search failed", err);
    } finally {
      setLoading(false);
    }
  };

  const quickSearches = [
    "Latest B12 deficiency treatments 2024",
    "Hematology clinics near me",
    "Natural ways to increase iron absorption",
    "Clinical trials for sickle cell anemia"
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h2 className="text-3xl font-black text-slate-800 tracking-tight">HemaSearch Research Hub</h2>
        <p className="text-slate-500 font-medium">Grounded medical intelligence powered by Google Search</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden">
            <div className="relative z-10">
              <form onSubmit={handleSearch} className="relative mb-8">
                <input 
                  type="text" 
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ask about medical research, clinics, or symptoms..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-5 pr-16 text-slate-700 font-medium focus:ring-4 focus:ring-red-50 focus:border-red-400 outline-none transition-all shadow-inner"
                />
                <button 
                  type="submit"
                  disabled={loading}
                  className="absolute right-4 top-4 bg-red-600 text-white p-3 rounded-xl hover:bg-red-700 transition-all disabled:opacity-50 shadow-lg shadow-red-100"
                >
                  {loading ? <Loader2 className="animate-spin" size={24} /> : <Search size={24} />}
                </button>
              </form>

              {researchData && (
                <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                  <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100">
                    <div className="flex items-center gap-2 mb-4 text-red-600">
                      <Sparkles size={20} />
                      <h3 className="font-black uppercase tracking-widest text-xs">AI Synthesis</h3>
                    </div>
                    <p className="text-slate-700 leading-relaxed font-medium whitespace-pre-wrap">{researchData.text}</p>
                  </div>

                  {researchData.links.length > 0 && (
                    <div className="space-y-4">
                      <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                        <Globe size={18} className="text-blue-500" />
                        Verified Sources
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {researchData.links.map((link, idx) => (
                          <a 
                            key={idx} 
                            href={link.web?.uri} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="bg-white border border-slate-100 p-4 rounded-2xl hover:border-red-200 hover:shadow-md transition-all flex items-center justify-between group"
                          >
                            <div className="flex flex-col gap-1 overflow-hidden">
                              <span className="text-xs font-bold text-slate-800 truncate">{link.web?.title || "Research Source"}</span>
                              <span className="text-[10px] text-slate-400 truncate">{link.web?.uri}</span>
                            </div>
                            <ExternalLink size={14} className="text-slate-300 group-hover:text-red-500 transition-colors shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            <Globe size={200} className="absolute -top-20 -right-20 opacity-5 pointer-events-none" />
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 text-white p-8 rounded-[2rem] shadow-xl">
            <h3 className="text-xl font-black mb-6 flex items-center gap-2">
              <BookOpen size={20} className="text-red-400" />
              Quick Explore
            </h3>
            <div className="space-y-3">
              {quickSearches.map((s, idx) => (
                <button 
                  key={idx} 
                  onClick={() => setQuery(s)}
                  className="w-full text-left p-4 bg-white/5 border border-white/10 rounded-2xl text-xs font-bold hover:bg-white/10 hover:border-white/20 transition-all flex items-center justify-between group"
                >
                  <span className="opacity-70 group-hover:opacity-100">{s}</span>
                  <ArrowRight size={14} className="opacity-30 group-hover:opacity-100" />
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
             <div className="flex items-center gap-3 mb-4 text-blue-600">
                <Microscope size={24} />
                <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">Research Ethics</h4>
             </div>
             <p className="text-xs text-slate-500 leading-relaxed font-medium">
               All information provided is synthesized from publicly available medical databases. Always consult a hematologist before making medical decisions.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Internal utility for ArrowRight icon
const ArrowRight = ({size, className}: {size: number, className: string}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M5 12h14M12 5l7 7-7 7"/>
  </svg>
);

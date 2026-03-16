
import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { Download, Share2, ZoomIn, Maximize2 } from 'lucide-react';

const rawData = [
  { t: 0, red: 115980, ir: 105740 },
  { t: 1, red: 115920, ir: 105750 },
  { t: 2, red: 115850, ir: 105770 },
  { t: 3, red: 115830, ir: 105820 },
  { t: 4, red: 115810, ir: 105870 },
  { t: 5, red: 115780, ir: 105900 },
  { t: 6, red: 115750, ir: 105890 },
  { t: 7, red: 115650, ir: 105850 },
  { t: 8, red: 115500, ir: 105810 },
  { t: 9, red: 115200, ir: 105730 },
  { t: 10, red: 114800, ir: 105650 },
  { t: 11, red: 114200, ir: 105520 },
];

export const SignalViewer: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">PPG Signal Snippet</h2>
          <p className="text-slate-500">Live absorption trace at 100Hz frequency</p>
        </div>
        <div className="flex gap-2">
          <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-blue-600 transition-all">
            <ZoomIn size={20} />
          </button>
          <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-blue-600 transition-all">
            <Maximize2 size={20} />
          </button>
          <button className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200">
            <Download size={18} /> Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 flex flex-col items-end gap-1">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none">Measured Hb</p>
          <p className="text-3xl font-black text-slate-900 leading-none">17.5 <span className="text-sm font-bold text-slate-400 uppercase">g/dL</span></p>
        </div>
        
        <div className="h-[500px] mt-12">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rawData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="t" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#94a3b8', fontSize: 12}} 
                label={{ value: 'Time (ms)', position: 'insideBottom', offset: -10, fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#94a3b8', fontSize: 12}} 
                domain={['dataMin - 1000', 'dataMax + 1000']}
              />
              <Tooltip 
                contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
              />
              <Legend verticalAlign="top" height={36}/>
              <Line 
                name="Red LED (660nm)"
                type="monotone" 
                dataKey="red" 
                stroke="#ef4444" 
                strokeWidth={4} 
                dot={{fill: '#ef4444', r: 4}} 
                activeDot={{r: 8, stroke: '#fff', strokeWidth: 2}}
              />
              <Line 
                name="IR LED (940nm)"
                type="monotone" 
                dataKey="ir" 
                stroke="#f97316" 
                strokeWidth={4} 
                dot={{fill: '#f97316', r: 4}}
                activeDot={{r: 8, stroke: '#fff', strokeWidth: 2}}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SignalCard label="Signal Stability" value="Excellent" color="text-green-600" />
        <SignalCard label="Artifact Noise" value="Low (<2%)" color="text-blue-600" />
        <SignalCard label="Sampling Rate" value="100 Hz" color="text-slate-600" />
      </div>
    </div>
  );
};

const SignalCard: React.FC<{label: string, value: string, color: string}> = ({ label, value, color }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center">
    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">{label}</p>
    <p className={`text-lg font-black ${color}`}>{value}</p>
  </div>
);

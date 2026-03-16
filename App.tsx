
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { PredictionTool } from './components/PredictionTool';
import { ModelAnalysis } from './components/ModelAnalysis';
import { SignalViewer } from './components/SignalViewer';
import { NutritionGuide } from './components/NutritionGuide';
import { ResearchHub } from './components/ResearchHub';
import { PatientMetrics } from './types';

type Tab = 'dashboard' | 'signals' | 'nutrition' | 'lab' | 'analysis' | 'research';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  
  // Simulated Live State
  const [liveData, setLiveData] = useState<PatientMetrics>({
    redIntensity: 45200,
    irIntensity: 41800,
    perfusionIndex: 1.2,
    ratioRedIr: 1.08,
    heartRate: 72,
    spO2: 98,
    temperature: 36.6,
    mcv: 88,
    hemoglobin: 13.5,
    gender: 'Male',
    age: 28,
    motion: { x: 0.01, y: 0.02, z: 0.98, detected: false },
    connected: true,
    preferences: ['Mediterranean', 'High Protein', 'Low Sugar'],
    allergies: ['Gluten', 'Lactose']
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveData(prev => ({
        ...prev,
        heartRate: prev.heartRate + (Math.random() > 0.5 ? 1 : -1) * Math.random(),
        redIntensity: prev.redIntensity + (Math.random() - 0.5) * 10,
        irIntensity: prev.irIntensity + (Math.random() - 0.5) * 10,
        motion: {
          x: (Math.random() - 0.5) * 0.1,
          y: (Math.random() - 0.5) * 0.1,
          z: 1.0 + (Math.random() - 0.5) * 0.05,
          detected: Math.random() > 0.95
        }
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab} sensorConnected={liveData.connected}>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'dashboard' && <Dashboard liveData={liveData} />}
        {activeTab === 'signals' && <SignalViewer />}
        {activeTab === 'nutrition' && <NutritionGuide metrics={liveData} />}
        {activeTab === 'lab' && <PredictionTool currentMetrics={liveData} />}
        {activeTab === 'analysis' && <ModelAnalysis />}
        {activeTab === 'research' && <ResearchHub />}
      </div>
    </Layout>
  );
};

export default App;

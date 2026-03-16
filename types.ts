
export enum AnemiaType {
  IRON_DEFICIENCY = 'Iron Deficiency',
  B12_FOLATE = 'B12/Folate Deficiency',
  HEMOLYTIC = 'Hemolytic',
  APLASTIC = 'Aplastic',
  CHRONIC_DISEASE = 'Chronic Disease',
  NORMAL = 'Normal'
}

export interface PatientMetrics {
  redIntensity: number;
  irIntensity: number;
  perfusionIndex: number;
  ratioRedIr: number;
  heartRate: number;
  spO2: number;
  temperature: number;
  mcv: number;
  hemoglobin: number;
  gender: 'Male' | 'Female';
  age: number;
  motion: {
    x: number;
    y: number;
    z: number;
    detected: boolean;
  };
  connected: boolean;
  preferences?: string[];
  allergies?: string[];
}

export interface DiagnosticResult {
  predictedType: AnemiaType;
  confidence: number;
  explanation: string;
  recommendations: string[];
}

export interface MealLog {
  id: string;
  name: string;
  category: 'Breakfast' | 'Lunch' | 'Dinner';
  status: 'pending' | 'completed' | 'skipped';
  timestamp: number;
}

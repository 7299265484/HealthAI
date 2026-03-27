export type RiskLevel = 'Low' | 'Medium' | 'High';

export type PredictionRule = {
    triggerDisease: string;
    predictedDisease: string;
    riskLevel: RiskLevel;
    confidence: number;
    action: string;
};

export const predictionRules: PredictionRule[] = [
    {
        triggerDisease: "Helicobacter pylori",
        predictedDisease: "Stomach Ulcers",
        riskLevel: "High",
        confidence: 85,
        action: "Consult a gastroenterologist for endoscopy."
    },
    {
        triggerDisease: "Stomach Ulcers",
        predictedDisease: "Stomach Cancer",
        riskLevel: "Medium",
        confidence: 45,
        action: "Schedule regular screenings and monitor diet."
    },
    {
        triggerDisease: "Type 2 Diabetes",
        predictedDisease: "Heart Disease",
        riskLevel: "High",
        confidence: 72,
        action: "Monitor blood pressure and consult a cardiologist."
    },
    {
        triggerDisease: "Hypertension",
        predictedDisease: "Stroke",
        riskLevel: "High",
        confidence: 68,
        action: "Maintain healthy blood pressure levels and regular checkups."
    }
];

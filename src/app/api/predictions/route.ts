import { NextResponse } from 'next/server';
import { db } from '@/db';
import { medicalRecords } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';
import { predictionRules, RiskLevel } from '@/lib/predictionRules';

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const records = await db
      .select()
      .from(medicalRecords)
      .where(eq(medicalRecords.user_id, userId));

    const pastDiseases = records.map(r => r.disease.toLowerCase().trim());
    
    // We can also extract symptoms if needed, but the current rules match diseases.
    
    const predictions = [];
    
    for (const rule of predictionRules) {
        if (pastDiseases.includes(rule.triggerDisease.toLowerCase().trim())) {
            predictions.push({
                disease: rule.predictedDisease,
                risk: rule.riskLevel as RiskLevel,
                confidence: rule.confidence,
                based_on: [rule.triggerDisease],
                action: rule.action
            });
        }
    }
    
    // Sort by highest risk first
    const riskScore: Record<RiskLevel, number> = { "High": 3, "Medium": 2, "Low": 1 };
    predictions.sort((a, b) => {
        if (riskScore[a.risk] !== riskScore[b.risk]) {
            return riskScore[b.risk] - riskScore[a.risk];
        }
        return b.confidence - a.confidence;
    });

    return NextResponse.json({ predictions });
  } catch (error) {
    console.error('Failed to fetch predictions', error);
    return NextResponse.json({ error: 'Failed to generate predictions' }, { status: 500 });
  }
}

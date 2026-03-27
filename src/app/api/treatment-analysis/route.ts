import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/db";
import { medicalRecords } from "@/db/schema";
import { ilike } from "drizzle-orm";

// Helper to parse duration strings like "10 days", "3 months" into numeric days
function parseDurationToDays(durationStr: string): number {
  if (!durationStr) return 0;
  
  const str = durationStr.toLowerCase().trim();
  const match = str.match(/(\d+)\s*(day|week|month|year)s?/);
  
  if (!match) {
    // attempt to parse a plain number
    const num = parseInt(str.replace(/[^0-9]/g, ''));
    return isNaN(num) ? 0 : num;
  }

  const value = parseInt(match[1]);
  const unit = match[2];

  if (unit === 'week') return value * 7;
  if (unit === 'month') return value * 30; // approx
  if (unit === 'year') return value * 365;
  
  return value; // days
}

export async function GET(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const diseaseParam = searchParams.get('disease');

    if (!diseaseParam) {
      return NextResponse.json({ error: "Disease parameter is required" }, { status: 400 });
    }

    // Fetch records matching the disease (case-insensitive)
    const records = await db
      .select()
      .from(medicalRecords)
      .where(ilike(medicalRecords.disease, `%${diseaseParam}%`));

    if (!records.length) {
      return NextResponse.json({ results: [] });
    }

    // Grouping by treatment
    const treatmentMap = new Map<string, {
      totalDurationDays: number;
      patients: number;
      successCount: number; // defined as duration <= 15 days
      doctors: Set<string>;
    }>();

    for (const record of records) {
      const treatmentName = record.treatment?.trim() || "Unknown";
      const durationDays = parseDurationToDays(record.duration);
      const isSuccess = durationDays > 0 && durationDays <= 15;

      const current = treatmentMap.get(treatmentName) || {
        totalDurationDays: 0,
        patients: 0,
        successCount: 0,
        doctors: new Set<string>()
      };

      current.totalDurationDays += durationDays;
      current.patients += 1;
      if (isSuccess) current.successCount += 1;
      if (record.doctor_name) current.doctors.add(record.doctor_name);

      treatmentMap.set(treatmentName, current);
    }

    // Format results and calculate averages/rates
    const results = Array.from(treatmentMap.entries()).map(([treatment, data]) => {
      const avgDuration = data.patients > 0 ? Math.round(data.totalDurationDays / data.patients) : 0;
      const successRate = data.patients > 0 ? Math.round((data.successCount / data.patients) * 100) : 0;
      
      return {
        treatment,
        avgDuration,
        successRate,
        patients: data.patients,
        doctors: Array.from(data.doctors),
      };
    });

    // Sort by: 1. Highest success rate, 2. Lowest avg duration
    results.sort((a, b) => {
      if (b.successRate !== a.successRate) {
        return b.successRate - a.successRate;
      }
      return a.avgDuration - b.avgDuration;
    });

    // Assign ranks
    const rankedResults = results.map((res, index) => ({
      ...res,
      rank: index + 1,
      recommended: index === 0 && res.patients > 0 && res.successRate > 0 // Recommended if rank 1 and has some success
    }));

    return NextResponse.json({ results: rankedResults });

  } catch (error) {
    console.error("[TREATMENT_ANALYSIS_GET]", error);
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}

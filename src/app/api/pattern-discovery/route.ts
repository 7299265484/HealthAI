import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/db";
import { medicalRecords } from "@/db/schema";
import { ilike } from "drizzle-orm";

// Reusing same utility for parsing duration
function parseDurationToDays(durationStr: string): number {
  if (!durationStr) return 0;
  const str = durationStr.toLowerCase().trim();
  const match = str.match(/(\d+)\s*(day|week|month|year)s?/);
  
  if (!match) {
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

// Helper to normalize condition combinations.
// E.g., "Diabetes, Hypertension" vs "Hypertension, Diabetes" -> should map to same key
function normalizeConditions(diseaseStr: string): string[] {
  if (!diseaseStr) return ["Unknown"];
  // Split by comma or 'and', trim, lowercase for sorting, capitalize for display
  const parts = diseaseStr.split(/,|\band\b/i).map(p => p.trim()).filter(Boolean);
  
  // Format each part (Capitalize first letter of each word to look nice)
  const formattedParts = parts.map(p => {
    return p.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
  });
  
  // Sort alphabetically to ensure stable combinations
  formattedParts.sort();
  return formattedParts;
}

export async function GET(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const minPatientsStr = searchParams.get('minPatients');
    const minPatients = minPatientsStr ? parseInt(minPatientsStr) : 2; // default: 2
    const searchParam = searchParams.get('search')?.toLowerCase() || "";

    // Fetch all records (potentially filtering by searchParam early to save memory if needed,
    // but we can just filter in memory for simplicity assuming moderate dataset).
    // Let's filter in DB if searchParam exists
    let records;
    if (searchParam) {
      records = await db.select().from(medicalRecords).where(ilike(medicalRecords.disease, `%${searchParam}%`));
    } else {
      records = await db.select().from(medicalRecords);
    }
    
    if (!records.length) {
      return NextResponse.json({ results: [] });
    }

    // Step 1: Group all records by their Condition Combination key.
    // e.g. "Diabetes | Hypertension" -> all records for this exact multi-disease combination
    const conditionGroups = new Map<string, typeof records>();
    
    for (const record of records) {
      const conditions = normalizeConditions(record.disease);
      const combinationKey = conditions.join(" | ");
      
      if (!conditionGroups.has(combinationKey)) {
        conditionGroups.set(combinationKey, []);
      }
      conditionGroups.get(combinationKey)?.push(record);
    }

    const insights: any[] = [];

    // Step 2: For each condition combination, analyze treatments
    for (const [combinationKey, groupRecords] of conditionGroups.entries()) {
      // Calculate overall baseline average recovery for this exact disease combo
      const validRecords = groupRecords.filter(r => parseDurationToDays(r.duration) > 0);
      if (validRecords.length === 0) continue;
      
      const overallAvgDuration = validRecords.reduce((acc, curr) => acc + parseDurationToDays(curr.duration), 0) / validRecords.length;

      // Group these specific records by Treatment
      const treatmentGroups = new Map<string, { durationDays: number, count: number }>();
      
      for (const record of validRecords) {
        const tName = record.treatment?.trim() || "Unknown";
        const current = treatmentGroups.get(tName) || { durationDays: 0, count: 0 };
        current.durationDays += parseDurationToDays(record.duration);
        current.count += 1;
        treatmentGroups.set(tName, current);
      }

      const conditionsArray = combinationKey.split(" | ");

      // Step 3: Find treatments that perform significantly better than baseline
      for (const [tName, tData] of treatmentGroups.entries()) {
        if (tData.count >= minPatients) {
          const avgRecovery = Math.round(tData.durationDays / tData.count);
          
          // Pattern discovery metric: If this treatment reduces recovery time
          // Note: if overall is 20 days, and this is 15 days, it's a positive insight.
          if (avgRecovery < overallAvgDuration) {
            const difference = Math.round(overallAvgDuration - avgRecovery);
            // Ignore trivial differences (e.g. less than 1 day faster) unless the average themselves are very small
            if (difference > 0) {
              insights.push({
                conditions: conditionsArray,
                treatment: tName,
                avgRecovery,
                overallAvgRecovery: Math.round(overallAvgDuration),
                daysSaved: difference,
                patients: tData.count,
                insight: `Recovers ${difference} ${difference === 1 ? 'day' : 'days'} faster than baseline average (${Math.round(overallAvgDuration)} days)`
              });
            }
          } else if (treatmentGroups.size === 1) {
            // If there's only one treatment recorded for this condition but it passes threshold,
            // we'll still show it as a baseline insight even if it isn't "faster"
             insights.push({
                conditions: conditionsArray,
                treatment: tName,
                avgRecovery,
                overallAvgRecovery: Math.round(overallAvgDuration),
                daysSaved: 0,
                patients: tData.count,
                insight: `Standard baseline treatment established (${Math.round(overallAvgDuration)} days)`
              });
          }
        }
      }
    }

    // Step 4: Rank Insights
    // Priority: highest patients count, then most days saved, then lowest avg recovery
    insights.sort((a, b) => {
      // Prioritize large data sizes (confidence score proxy)
      if (b.patients !== a.patients) {
         // Alternatively, we can prioritize daysSaved. Let's weigh both.
         // A simple heuristic rule:
         // sort by daysSaved * patients
         const scoreA = a.daysSaved * a.patients;
         const scoreB = b.daysSaved * b.patients;
         if (scoreB !== scoreA) return scoreB - scoreA;
      }
      return a.avgRecovery - b.avgRecovery;
    });

    // Take top 10
    const topInsights = insights.slice(0, 10).map((insight, idx) => ({
      ...insight,
      isTopInsight: idx === 0 && insight.patients >= minPatients && insight.daysSaved > 0 // Highlight #1
    }));

    return NextResponse.json({ patterns: topInsights });

  } catch (error) {
    console.error("[PATTERN_DISCOVERY_GET]", error);
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}

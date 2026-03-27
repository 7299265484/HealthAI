import { NextResponse } from 'next/server';
import { db } from '@/db';
import { medicalRecords } from '@/db/schema';
import { auth } from '@clerk/nextjs/server';

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Fetch all records globally to build an anonymous global heatmap of diseases.
    const allRecords = await db.select().from(medicalRecords);

    // Grouping by location -> disease -> count
    const locationMap: Record<string, { totalCases: number, diseaseMap: Record<string, number> }> = {};

    for (const record of allRecords) {
        const loc = record.location || 'Unknown';
        const disease = record.disease;

        if (!locationMap[loc]) {
            locationMap[loc] = { totalCases: 0, diseaseMap: {} };
        }
        
        locationMap[loc].totalCases += 1;
        
        if (!locationMap[loc].diseaseMap[disease]) {
            locationMap[loc].diseaseMap[disease] = 0;
        }
        locationMap[loc].diseaseMap[disease] += 1;
    }

    const responseData = Object.keys(locationMap).map(loc => {
        const locData = locationMap[loc];
        const diseases = Object.keys(locData.diseaseMap).map(d => ({
            name: d,
            count: locData.diseaseMap[d]
        })).sort((a, b) => b.count - a.count); // sort diseases by occurrences

        return {
            location: loc,
            totalCases: locData.totalCases,
            diseases
        };
    }).sort((a, b) => b.totalCases - a.totalCases); // sort locations highest first

    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Failed to fetch disease stats', error);
    return NextResponse.json({ error: 'Failed to generate disease stats' }, { status: 500 });
  }
}

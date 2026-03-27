import { NextResponse } from 'next/server';
import { db } from '@/db';
import { medicalRecords } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const records = await db
      .select()
      .from(medicalRecords)
      .where(eq(medicalRecords.user_id, userId))
      .orderBy(desc(medicalRecords.createdAt));

    return NextResponse.json({ records });
  } catch (error) {
    console.error('Failed to fetch records from db', error);
    return NextResponse.json({ error: 'Failed to fetch records', details: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    
    const [newRecord] = await db.insert(medicalRecords).values({
      user_id: userId,
      disease: body.disease,
      symptoms: body.symptoms,
      treatment: body.treatment,
      doctor_name: body.doctor_name,
      duration: body.duration,
      location: body.location || 'Unknown',
      status: body.status || 'Ongoing',
      date: new Date().toISOString().split('T')[0], // current date
    }).returning();

    return NextResponse.json({ record: newRecord }, { status: 201 });
  } catch (error) {
    console.error('Failed to insert record', error);
    return NextResponse.json({ error: 'Invalid request', details: String(error) }, { status: 400 });
  }
}

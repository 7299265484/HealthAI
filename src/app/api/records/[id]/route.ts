import { NextResponse } from 'next/server';
import { db } from '@/db';
import { medicalRecords } from '@/db/schema';
import { auth } from '@clerk/nextjs/server';
import { eq, and } from 'drizzle-orm';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> } // In Next 15, params is usually a Promise, wait, the project uses Next 16.1.7! Route handlers receive params async. Let's await it.
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = await request.json();
    
    if (!body.status || !['Cured', 'Ongoing'].includes(body.status)) {
      return NextResponse.json({ error: 'Invalid status provided' }, { status: 400 });
    }

    const [updatedRecord] = await db
      .update(medicalRecords)
      .set({ status: body.status })
      .where(and(eq(medicalRecords.id, id), eq(medicalRecords.user_id, userId)))
      .returning();

    if (!updatedRecord) {
      return NextResponse.json({ error: 'Record not found or unauthorized' }, { status: 404 });
    }

    return NextResponse.json({ record: updatedRecord }, { status: 200 });
  } catch (error) {
    console.error('Failed to update record:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const [deletedRecord] = await db
      .delete(medicalRecords)
      .where(and(eq(medicalRecords.id, id), eq(medicalRecords.user_id, userId)))
      .returning();

    if (!deletedRecord) {
      return NextResponse.json({ error: 'Record not found or unauthorized' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Record deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Failed to delete record:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

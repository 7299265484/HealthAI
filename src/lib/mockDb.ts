export type MedicalRecord = {
  id: string;
  user_id: string;
  disease: string;
  symptoms: string;
  treatment: string;
  doctor_name: string;
  duration: string;
  date: string;
};

// Global mock database to persist across API reloads in dev
const globalForDb = global as unknown as { mockDb: MedicalRecord[] | undefined };

export const mockDb = globalForDb.mockDb ?? [];

if (process.env.NODE_ENV !== "production") globalForDb.mockDb = mockDb;

export async function getRecords(userId: string): Promise<MedicalRecord[]> {
  return mockDb.filter(record => record.user_id === userId);
}

export async function addRecord(record: Omit<MedicalRecord, 'id'>): Promise<MedicalRecord> {
  const newRecord = {
    ...record,
    id: Math.random().toString(36).substring(2, 9),
  };
  mockDb.push(newRecord);
  return newRecord;
}

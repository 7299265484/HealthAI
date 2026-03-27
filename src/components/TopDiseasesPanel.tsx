'use client';

import { Activity } from 'lucide-react';

type DiseaseStat = {
  name: string;
  count: number;
};

type TopDiseasesPanelProps = {
  diseases: DiseaseStat[];
  totalCases: number;
};

export default function TopDiseasesPanel({ diseases, totalCases }: TopDiseasesPanelProps) {
  const topSpreading = diseases.length > 0 ? diseases[0] : null;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col h-full">
      <div className="flex items-center gap-2 mb-6">
        <div className="rounded-lg bg-red-100 p-2 text-red-600">
          <Activity className="h-5 w-5" />
        </div>
        <h3 className="text-xl font-bold text-slate-900">Global Overview</h3>
      </div>

      <div className="mb-8">
        <p className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Total Monitored Cases</p>
        <p className="text-4xl font-extrabold text-blue-600">{totalCases}</p>
      </div>

      {topSpreading && (
        <div className="mb-8 rounded-xl bg-red-50 border border-red-100 p-4">
          <p className="text-sm font-semibold text-red-800 uppercase tracking-wider mb-1">Most Active Disease</p>
          <p className="text-2xl font-bold text-red-900 mb-1">{topSpreading.name}</p>
          <p className="text-sm text-red-700">{topSpreading.count} recorded cases globally</p>
        </div>
      )}

      <div>
        <p className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-4">Top 5 Diseases</p>
        <div className="space-y-4">
          {diseases.slice(0, 5).map((d, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-md flex items-center justify-center font-bold text-sm ${i === 0 ? 'bg-red-100 text-red-700' : i === 1 ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-700'}`}>
                  #{i + 1}
                </div>
                <span className="font-semibold text-slate-800">{d.name}</span>
              </div>
              <span className="font-medium text-slate-600">{d.count} cases</span>
            </div>
          ))}
          {diseases.length === 0 && (
            <p className="text-sm text-slate-500">No data available yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

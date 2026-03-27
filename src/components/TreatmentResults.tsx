"use client";

import { Award, Clock, Users, Stethoscope, ChevronRight, TrendingUp, AlertCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

type TreatmentData = {
  treatment: string;
  avgDuration: number;
  successRate: number;
  patients: number;
  doctors: string[];
  rank: number;
  recommended: boolean;
};

export default function TreatmentResults({ disease, results }: { disease: string, results: TreatmentData[] }) {
  if (results.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center">
        <div className="mx-auto h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
          <AlertCircle className="h-8 w-8 text-slate-400" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">No data found</h3>
        <p className="text-slate-500 max-w-md mx-auto">
          We couldn't find any treatment records for "<span className="font-semibold">{disease}</span>". Try searching for another disease.
        </p>
      </div>
    );
  }

  // Prep data for Recharts
  const chartData = results.map(r => ({
    name: r.treatment.length > 15 ? r.treatment.substring(0, 15) + "..." : r.treatment,
    fullName: r.treatment,
    "Success Rate (%)": r.successRate,
    "Avg Duration (days)": r.avgDuration
  }));

  // Top recommended
  const recommended = results.find(r => r.recommended);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between px-2">
        <div>
          <h3 className="text-2xl font-bold text-slate-900">
            Analysis Results
          </h3>
          <p className="text-slate-500 mt-1">
            Displaying treatment patterns based on historical data for <span className="font-semibold text-blue-600">{disease}</span>.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-sm font-medium text-slate-500 bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm">
          <DatabaseIcon className="w-4 h-4 text-blue-500" />
          <span>{results.reduce((acc, curr) => acc + curr.patients, 0)} Total Records Analyzed</span>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:p-8">
        <h4 className="text-lg font-bold text-slate-800 mb-6 flex items-center">
          <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
          Treatment Success Comparison
        </h4>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
              <YAxis yAxisId="left" orientation="left" stroke="#3b82f6" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
              <YAxis yAxisId="right" orientation="right" stroke="#64748b" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
              />
              <Bar yAxisId="left" dataKey="Success Rate (%)" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={recommended && entry.fullName === recommended.treatment ? "#2563eb" : "#93c5fd"} />
                ))}
              </Bar>
              <Bar yAxisId="right" dataKey="Avg Duration (days)" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Cards List */}
      <div className="space-y-4">
        {results.map((item, idx) => (
          <div 
            key={idx} 
            className={`bg-white rounded-2xl border ${item.recommended ? 'border-blue-400 shadow-md ring-1 ring-blue-400' : 'border-slate-200 shadow-sm hover:border-blue-200'} p-6 transition-all duration-300 relative overflow-hidden group`}
          >
            {item.recommended && (
              <div className="absolute top-0 right-0 bg-gradient-to-l from-blue-600 to-blue-500 text-white text-xs font-bold px-4 py-1.5 rounded-bl-lg flex items-center shadow-sm">
                <Award className="w-3.5 h-3.5 mr-1" />
                RECOMMENDED
              </div>
            )}
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              
              {/* Left sidebar - Rank & Name */}
              <div className="flex items-center gap-5 md:w-1/3">
                <div className={`flex items-center justify-center w-12 h-12 rounded-full font-bold text-lg flex-shrink-0 ${item.recommended ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                  #{item.rank}
                </div>
                <div>
                  <h4 className="text-xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors">{item.treatment}</h4>
                  <div className="flex items-center text-sm text-slate-500 mt-1">
                    <Stethoscope className="w-3.5 h-3.5 mr-1" />
                    <span className="truncate max-w-[200px]">
                      {item.doctors.length > 0 ? item.doctors.slice(0, 2).join(", ") + (item.doctors.length > 2 ? "..." : "") : "Unknown"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-3 gap-4 md:w-2/3 items-center">
                <div className="flex flex-col">
                  <span className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Success Rate</span>
                  <div className="flex items-baseline">
                    <span className={`text-2xl font-bold ${item.successRate >= 80 ? 'text-emerald-600' : item.successRate >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                      {item.successRate}%
                    </span>
                  </div>
                </div>
                
                <div className="flex flex-col">
                  <span className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Avg Duration</span>
                  <div className="flex items-center text-slate-800 font-semibold text-lg">
                    <Clock className="w-4 h-4 mr-1.5 text-slate-400" />
                    {item.avgDuration} days
                  </div>
                </div>

                <div className="flex flex-col">
                  <span className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Patients</span>
                  <div className="flex items-center text-slate-800 font-semibold text-lg">
                    <Users className="w-4 h-4 mr-1.5 text-slate-400" />
                    {item.patients}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Progress bar for background aesthetic */}
            {item.recommended && (
              <div className="absolute inset-x-0 bottom-0 h-1 bg-slate-100">
                <div className="h-full bg-blue-500 w-full" style={{ width: `${item.successRate}%` }}></div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function DatabaseIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5V19A9 3 0 0 0 21 19V5" />
      <path d="M3 12A9 3 0 0 0 21 12" />
    </svg>
  );
}

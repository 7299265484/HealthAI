"use client";

import { Activity, Clock, Users, ArrowRight, ShieldCheck, Zap } from "lucide-react";

interface PatternData {
  conditions: string[];
  treatment: string;
  avgRecovery: number;
  overallAvgRecovery: number;
  daysSaved: number;
  patients: number;
  insight: string;
  isTopInsight?: boolean;
}

export default function PatternCard({ pattern, index }: { pattern: PatternData, index: number }) {
  const { conditions, treatment, avgRecovery, overallAvgRecovery, daysSaved, patients, insight, isTopInsight } = pattern;
  
  return (
    <div className={`relative bg-white rounded-xl p-6 transition group hover:shadow-md overflow-hidden ${isTopInsight ? 'border border-indigo-500 shadow-sm' : 'border border-gray-100 shadow-sm'}`}>
      
      {/* Top Badge */}
      {isTopInsight && (
        <div className="absolute top-0 right-0 bg-gradient-to-l from-indigo-600 to-violet-500 text-white text-xs font-bold px-4 py-1.5 rounded-bl-xl shadow-sm flex items-center gap-1.5 z-10">
          <Zap className="w-3.5 h-3.5 fill-current" />
          TOP INSIGHT
        </div>
      )}

      <div className="relative z-10">
        <div className="flex items-start gap-4 mb-5">
          <div className={`flex items-center justify-center w-12 h-12 rounded-xl flex-shrink-0 shadow-sm ${isTopInsight ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-600'}`}>
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap gap-1.5 mb-1.5">
              {conditions.map((c, i) => (
                <span key={i} className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200">
                  {c}
                </span>
              ))}
            </div>
            <h4 className="text-xl font-bold text-slate-900 leading-tight group-hover:text-indigo-700 transition-colors">
              {treatment}
            </h4>
          </div>
        </div>

        <div className="bg-slate-50/80 rounded-xl p-4 border border-slate-100 mb-5 flex items-start gap-3">
          <ShieldCheck className={`w-5 h-5 flex-shrink-0 ${daysSaved > 0 ? 'text-emerald-500' : 'text-slate-400'}`} />
          <p className="text-sm font-medium text-slate-700 leading-relaxed">
            {insight}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Recovery
            </span>
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl font-bold ${daysSaved > 0 ? 'text-emerald-600' : 'text-slate-800'}`}>
                {avgRecovery} <span className="text-sm font-medium text-slate-500">days</span>
              </span>
            </div>
          </div>
          
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Cohort Size
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-800">
                {patients} <span className="text-sm font-medium text-slate-500">patients</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

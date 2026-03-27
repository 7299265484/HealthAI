"use client";

import { useState, useEffect } from "react";
import { Search, Filter, Loader2, Sparkles, AlertCircle } from "lucide-react";
import PatternCard from "@/components/PatternCard";

export default function PatternDiscoveryContent() {
  const [query, setQuery] = useState("");
  const [minPatients, setMinPatients] = useState(2);
  const [patterns, setPatterns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPatterns = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/pattern-discovery?search=${encodeURIComponent(query)}&minPatients=${minPatients}`);
      if (!res.ok) throw new Error("Failed to fetch data");
      const data = await res.json();
      setPatterns(data.patterns || []);
    } catch (err: any) {
      setError(err.message);
      setPatterns([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatterns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minPatients]); // Only auto-fetch on minPatients change as search has a submit button

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPatterns();
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Header section with filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8 flex flex-col md:flex-row gap-6 items-center justify-between">
            
            <div className="flex-1 w-full">
              <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Filter className="w-5 h-5 text-indigo-500" />
                Refine Insights
              </h2>
              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors shadow-sm text-slate-900"
                    placeholder="Filter by specific condition..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center px-6 py-3 font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-all shadow-sm"
                >
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Analyze"}
                </button>
              </form>
            </div>
            
            <div className="hidden md:block w-px h-24 bg-slate-200 mx-4"></div>
            
            <div className="w-full md:w-64 flex-shrink-0">
              <label className="block text-sm font-semibold text-slate-700 mb-3">
                Minimum Cohort Size: <span className="text-indigo-600">{minPatients} patients</span>
              </label>
              <input
                type="range"
                min="1"
                max="50"
                value={minPatients}
                onChange={(e) => setMinPatients(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-2 font-medium">
                <span>1</span>
                <span>50</span>
              </div>
            </div>

          </div>

      {/* States & Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-indigo-600">
          <Loader2 className="h-10 w-10 animate-spin mb-4" />
          <p className="font-semibold text-lg animate-pulse text-slate-600">Discovering hidden correlations in patient data...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-600 p-6 rounded-2xl flex items-center justify-center font-medium border border-red-100">
          <AlertCircle className="w-5 h-5 mr-2" /> {error}
        </div>
      ) : patterns.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center shadow-sm">
          <div className="mx-auto h-16 w-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
            <Search className="h-8 w-8 text-slate-300" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">No Patterns Found</h3>
          <p className="text-slate-500 max-w-sm mx-auto">
            Try lowering the minimum cohort size or clearing the condition filter to see broader insights.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {patterns.map((pattern, idx) => (
            <PatternCard key={idx} pattern={pattern} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}

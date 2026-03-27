"use client";

import { useState } from "react";
import { Search, Loader2 } from "lucide-react";
import TreatmentResults from "./TreatmentResults";

export default function TreatmentSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchedDisease, setSearchedDisease] = useState("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    setLoading(true);
    setSearchedDisease(query);
    
    try {
      const res = await fetch(`/api/treatment-analysis?disease=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (res.ok) {
        setResults(data.results);
      } else {
        setResults([]);
      }
    } catch (err) {
      console.error(err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Search Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-lg font-semibold text-slate-800 mb-4 text-center">Find Evidence-Based Treatments</h2>
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-11 pr-4 py-3.5 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors shadow-inner text-slate-900"
                placeholder="Enter disease name (e.g., Type 2 Diabetes)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="inline-flex items-center justify-center px-8 py-3.5 border border-transparent text-base font-semibold rounded-xl text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md min-w-[140px]"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Analyze Data"}
            </button>
          </form>
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-24 text-blue-600 space-y-4">
          <Loader2 className="h-12 w-12 animate-spin" />
          <p className="font-semibold text-lg animate-pulse text-slate-600">Analyzing thousands of patient records...</p>
        </div>
      )}

      {/* Results Section */}
      {!loading && results !== null && (
        <TreatmentResults disease={searchedDisease} results={results} />
      )}
    </div>
  );
}

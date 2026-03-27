'use client';

import { useUser } from '@clerk/nextjs';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import TopDiseasesPanel from '@/components/TopDiseasesPanel';
import { RefreshCw, Map as MapIcon } from 'lucide-react';

const MapView = dynamic(() => import('@/components/MapView'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[600px] flex flex-col items-center justify-center bg-slate-50 rounded-2xl border border-slate-100">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600 mb-4"></div>
      <p className="text-slate-500 font-medium">Loading Map Data...</p>
    </div>
  ),
});

type DiseaseStat = {
  name: string;
  count: number;
};

type LocationStat = {
  location: string;
  totalCases: number;
  diseases: DiseaseStat[];
};

export default function DiseaseMapPage() {
  const { isLoaded, user } = useUser();
  const [data, setData] = useState<LocationStat[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/disease-stats');
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (error) {
      console.error('Failed to fetch disease stats', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isLoaded && user) {
      fetchStats();
    }
  }, [isLoaded, user]);

  if (!isLoaded || !user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600"></div>
      </div>
    );
  }

  // Aggregate global stats for TopDiseasesPanel
  const globalDiseasesMap: Record<string, number> = {};
  let globalTotal = 0;

  data.forEach(loc => {
    globalTotal += loc.totalCases;
    loc.diseases.forEach(d => {
      if (!globalDiseasesMap[d.name]) globalDiseasesMap[d.name] = 0;
      globalDiseasesMap[d.name] += d.count;
    });
  });

  const globalDiseases = Object.keys(globalDiseasesMap)
    .map(name => ({ name, count: globalDiseasesMap[name] }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg"><MapIcon className="h-6 w-6 text-blue-600" /></div>
            Global Disease Map
          </h1>
          <p className="mt-2 text-slate-600">Visualize the geographical spread of recorded health conditions and cases.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm text-sm text-slate-700">
            <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-green-500"></div> Low</span>
            <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-yellow-500"></div> Med</span>
            <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-red-500"></div> High</span>
          </div>
          
          <button 
            onClick={fetchStats}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-white border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh Data
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* Main Map */}
        <div className="lg:col-span-3">
          <MapView data={data} />
        </div>

        {/* Side Panel */}
        <div className="lg:col-span-1">
          <TopDiseasesPanel diseases={globalDiseases} totalCases={globalTotal} />
        </div>
      </div>
      </div>
    </div>
  );
}

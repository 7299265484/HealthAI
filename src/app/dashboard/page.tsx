'use client';

import { useUser } from '@clerk/nextjs';
import { useEffect, useState } from 'react';
import { FileText, MapPin, Calendar, Activity, Plus, AlertTriangle, RefreshCw, ChevronRight, Trash2 } from 'lucide-react';
import AddRecordModal from '@/components/AddRecordModal';
import toast from 'react-hot-toast';

type MedicalRecord = {
  id: string;
  user_id: string;
  disease: string;
  symptoms: string;
  treatment: string;
  doctor_name: string;
  duration: string;
  status: string;
  date: string;
};

type Prediction = {
  disease: string;
  risk: 'Low' | 'Medium' | 'High';
  confidence: number;
  based_on: string[];
  action: string;
};

export default function DashboardPage() {
  const { isLoaded, user } = useUser();
  const [activeTab, setActiveTab] = useState<'records' | 'predictions'>('records');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Cured' | 'Ongoing'>('All');
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingIds, setIsUpdatingIds] = useState<Set<string>>(new Set());
  const [isPredictionsLoading, setIsPredictionsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchRecords = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/records');
      if (res.ok) {
        const data = await res.json();
        setRecords(data.records || []);
      }
    } catch (error) {
      console.error('Failed to fetch records', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    setRecords(records.map(r => r.id === id ? { ...r, status: newStatus } : r));
    setIsUpdatingIds(prev => new Set(prev).add(id));
    
    try {
      const res = await fetch(`/api/records/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        toast.success("Status updated successfully", { id: 'status-toast' });
        fetchPredictions();
      } else throw new Error();
    } catch (e) {
      toast.error("Failed to update status");
      fetchRecords(); // rollback
    } finally {
      setIsUpdatingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleDeleteRecord = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this medical record?")) return;
    setIsUpdatingIds(prev => new Set(prev).add(id));
    try {
      const res = await fetch(`/api/records/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setRecords(records.filter(r => r.id !== id));
        toast.success("Record deleted");
        fetchPredictions();
      } else throw new Error();
    } catch (e) {
      toast.error("Failed to delete record");
    } finally {
      setIsUpdatingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const fetchPredictions = async () => {
    try {
      setIsPredictionsLoading(true);
      const res = await fetch('/api/predictions');
      if (res.ok) {
        const data = await res.json();
        setPredictions(data.predictions || []);
      }
    } catch (error) {
      console.error('Failed to fetch predictions', error);
    } finally {
      setIsPredictionsLoading(false);
    }
  };

  useEffect(() => {
    if (isLoaded && user) {
      fetchRecords();
      fetchPredictions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, user]);

  const handleRecordAdded = () => {
    fetchRecords();
    fetchPredictions();
  };

  if (!isLoaded || !user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600"></div>
      </div>
    );
  }

  const riskColors = {
    High: "bg-red-50 border-red-200 text-red-700",
    Medium: "bg-yellow-50 border-yellow-200 text-yellow-700",
    Low: "bg-green-50 border-green-200 text-green-700",
  };

  const riskBadgeColors = {
    High: "bg-red-100 text-red-800",
    Medium: "bg-yellow-100 text-yellow-800",
    Low: "bg-green-100 text-green-800",
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-slate-600">Manage your medical history and predictive insights.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 hover:shadow-md"
        >
          <Plus className="h-4 w-4" />
          Add Record
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* User Profile Card */}
        <div className="lg:col-span-1">
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm border border-slate-100">
            <div className="h-24 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
            <div className="px-6 pb-6 relative">
              <div className="relative -mt-12 mb-4 flex justify-center">
                <img 
                  src={user.imageUrl} 
                  alt={user.fullName || 'User'} 
                  className="h-24 w-24 rounded-full border-4 border-white shadow-sm bg-white"
                />
              </div>
              <div className="text-center">
                <h3 className="text-xl font-bold text-slate-900">{user.fullName}</h3>
                <p className="text-sm text-slate-500">{user.primaryEmailAddress?.emailAddress}</p>
              </div>
              <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-6">
                <div className="flex items-center gap-3 text-sm text-slate-700">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span>Age: 28</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-700">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  <span>San Francisco, CA</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-3 lg:row-span-2">
          
          <div className="mb-6 flex space-x-1 rounded-xl bg-slate-100 p-1">
            <button
              onClick={() => setActiveTab('records')}
              className={`flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium leading-5 transition-all ${
                activeTab === 'records'
                  ? 'bg-white text-blue-700 shadow ring-1 ring-slate-900/5'
                  : 'text-slate-600 hover:bg-white/[0.12] hover:text-slate-900'
              }`}
            >
              <FileText className="h-4 w-4" />
              Records History
            </button>
            <button
              onClick={() => setActiveTab('predictions')}
              className={`flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium leading-5 transition-all ${
                activeTab === 'predictions'
                  ? 'bg-white text-blue-700 shadow ring-1 ring-slate-900/5'
                  : 'text-slate-600 hover:bg-white/[0.12] hover:text-slate-900'
              }`}
            >
              <AlertTriangle className="h-4 w-4" />
              Prediction Alerts
            </button>
          </div>

          <div className="rounded-2xl bg-white shadow-sm border border-slate-100" style={{ minHeight: '400px' }}>
            
            {activeTab === 'records' && (
              <>
                <div className="border-b border-slate-100 px-6 py-5 flex items-center justify-between">
                  <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-900">
                    <FileText className="h-5 w-5 text-blue-500" />
                    Medical History
                  </h3>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm outline-none transition hover:border-blue-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Ongoing">Ongoing</option>
                    <option value="Cured">Cured</option>
                  </select>
                </div>
                
                <div className="p-0 overflow-x-auto">
                  {isLoading ? (
                    <div className="flex h-64 items-center justify-center">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600"></div>
                    </div>
                  ) : records.filter(r => statusFilter === 'All' || r.status === statusFilter || (!r.status && statusFilter === 'Ongoing')).length === 0 ? (
                    <div className="flex h-64 flex-col items-center justify-center text-center px-4">
                      <div className="mb-4 rounded-full bg-slate-50 p-3">
                        <Activity className="h-8 w-8 text-slate-400" />
                      </div>
                      <h4 className="text-base font-medium text-slate-900">No medical records found</h4>
                      <p className="mt-1 text-sm text-slate-500 max-w-sm">Get started by adding your first medical record to track your history and unlock AI insights.</p>
                      <button 
                        onClick={() => setIsModalOpen(true)}
                        className="mt-6 text-sm font-medium text-blue-600 hover:text-blue-700"
                      >
                        + Add your first record
                      </button>
                    </div>
                  ) : (
                    <table className="min-w-full divide-y divide-slate-100">
                      <thead className="bg-slate-50/50">
                        <tr>
                          <th scope="col" className="whitespace-nowrap px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                          <th scope="col" className="whitespace-nowrap px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Disease</th>
                          <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider max-w-[200px]">Symptoms</th>
                          <th scope="col" className="whitespace-nowrap px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Treatment</th>
                          <th scope="col" className="whitespace-nowrap px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Doctor</th>
                          <th scope="col" className="whitespace-nowrap px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Duration</th>
                          <th scope="col" className="whitespace-nowrap px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                          <th scope="col" className="whitespace-nowrap px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider max-w-[80px]">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {records.filter(r => statusFilter === 'All' || r.status === statusFilter || (!r.status && statusFilter === 'Ongoing')).map((record) => (
                          <tr key={record.id} className="transition-colors hover:bg-slate-50/70">
                            <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">{record.date}</td>
                            <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900">{record.disease}</td>
                            <td className="px-6 py-4 text-sm text-slate-600 max-w-[200px] truncate" title={record.symptoms}>{record.symptoms}</td>
                            <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">{record.treatment}</td>
                            <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">{record.doctor_name}</td>
                            <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                              <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                                {record.duration}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-6 py-4 text-sm">
                              <select 
                                value={record.status || 'Ongoing'} 
                                onChange={(e) => handleStatusChange(record.id, e.target.value)}
                                disabled={isUpdatingIds.has(record.id)}
                                className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold outline-none cursor-pointer disabled:opacity-50 transition-colors ${
                                  (record.status || 'Ongoing') === 'Cured' 
                                    ? 'bg-green-100 text-green-700 hover:bg-green-200 focus:ring-2 focus:ring-green-500' 
                                    : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200 focus:ring-2 focus:ring-yellow-500'
                                }`}
                              >
                                <option value="Ongoing" className="bg-white text-slate-800">Ongoing</option>
                                <option value="Cured" className="bg-white text-slate-800">Cured</option>
                              </select>
                            </td>
                            <td className="whitespace-nowrap px-6 py-4 text-sm text-right align-middle">
                              <button 
                                onClick={() => handleDeleteRecord(record.id)}
                                disabled={isUpdatingIds.has(record.id)}
                                className="text-slate-400 hover:text-red-500 transition-colors disabled:opacity-50 p-1.5 rounded-md hover:bg-red-50 flex items-center justify-center ml-auto"
                                title="Delete Record"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </>
            )}

            {activeTab === 'predictions' && (
              <>
                <div className="border-b border-slate-100 px-6 py-5 flex items-center justify-between">
                  <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-900">
                    <AlertTriangle className="h-5 w-5 text-orange-500" />
                    Prediction Alerts
                  </h3>
                  <button 
                    onClick={fetchPredictions}
                    disabled={isPredictionsLoading}
                    className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className={`h-4 w-4 ${isPredictionsLoading ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                </div>

                <div className="p-6">
                  {isPredictionsLoading ? (
                    <div className="flex h-64 items-center justify-center">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600"></div>
                    </div>
                  ) : predictions.length === 0 ? (
                    <div className="flex h-48 flex-col items-center justify-center text-center px-4 rounded-xl border border-dashed border-slate-300 bg-slate-50">
                      <div className="mb-3 rounded-full bg-slate-200 p-3">
                        <AlertTriangle className="h-6 w-6 text-slate-400" />
                      </div>
                      <h4 className="text-base font-medium text-slate-900">No active alerts</h4>
                      <p className="mt-1 text-sm text-slate-500 max-w-md">Based on your current medical history, our system has not detected any high-probability future conditions.</p>
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                      {predictions.map((pred, i) => (
                        <div 
                          key={i} 
                          className={`rounded-xl border p-5 transition-all hover:shadow-md animate-in fade-in slide-in-from-bottom-4`}
                          style={{ animationDelay: `${i * 100}ms` }}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <h4 className="text-lg font-semibold text-slate-900">{pred.disease}</h4>
                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${riskBadgeColors[pred.risk]}`}>
                              {pred.risk} Risk
                            </span>
                          </div>
                          
                          <div className="mb-4">
                            <div className="flex items-center justify-between text-sm mb-1 text-slate-600">
                              <span>Confidence Engine Score</span>
                              <span className="font-semibold">{pred.confidence}%</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-1.5">
                              <div className={`h-1.5 rounded-full ${pred.risk === 'High' ? 'bg-red-500' : pred.risk === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'}`} style={{ width: `${pred.confidence}%` }}></div>
                            </div>
                          </div>
                          
                          <div className="space-y-3">
                            <div>
                              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Triggered By</p>
                              <div className="flex flex-wrap gap-1.5">
                                {pred.based_on.map((trigger, j) => (
                                  <span key={j} className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                                    {trigger}
                                  </span>
                                ))}
                              </div>
                            </div>
                            
                            <div className={`rounded-lg p-3 ${riskColors[pred.risk]}`}>
                              <p className="text-xs font-bold uppercase tracking-wider mb-1 opacity-80">Suggested Action</p>
                              <p className="text-sm font-medium">{pred.action}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
            
          </div>
        </div>
      </div>

      <AddRecordModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={handleRecordAdded} 
      />
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

type AddRecordModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

export default function AddRecordModal({ isOpen, onClose, onSuccess }: AddRecordModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    disease: '',
    symptoms: '',
    treatment: '',
    doctor_name: '',
    duration: '',
    location: '',
    status: 'Ongoing',
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        onSuccess();
        onClose();
        setFormData({ disease: '', symptoms: '', treatment: '', doctor_name: '', duration: '', location: '', status: 'Ongoing' });
      } else {
        console.error('Failed to add record');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-slate-900">Add Medical Record</h2>
          <button onClick={onClose} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="disease" className="block text-sm font-medium text-slate-700 mb-1">Disease / Condition</label>
            <input required type="text" id="disease" name="disease" value={formData.disease} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500" placeholder="e.g. Hypertension" />
          </div>
          
          <div>
            <label htmlFor="symptoms" className="block text-sm font-medium text-slate-700 mb-1">Symptoms</label>
            <textarea required id="symptoms" name="symptoms" value={formData.symptoms} onChange={handleChange} rows={2} className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500" placeholder="e.g. Headache, dizziness" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="treatment" className="block text-sm font-medium text-slate-700 mb-1">Treatment</label>
              <input required type="text" id="treatment" name="treatment" value={formData.treatment} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500" placeholder="e.g. Lisinopril 10mg" />
            </div>
            
            <div>
              <label htmlFor="duration" className="block text-sm font-medium text-slate-700 mb-1">Duration</label>
              <input required type="text" id="duration" name="duration" value={formData.duration} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500" placeholder="e.g. 2 weeks" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="doctor_name" className="block text-sm font-medium text-slate-700 mb-1">Doctor Name</label>
              <input required type="text" id="doctor_name" name="doctor_name" value={formData.doctor_name} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500" placeholder="e.g. Dr. John Smith" />
            </div>

            <div>
              <label htmlFor="location" className="block text-sm font-medium text-slate-700 mb-1">Location (City)</label>
              <input required type="text" id="location" name="location" value={formData.location} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500" placeholder="e.g. Chennai" />
            </div>
          </div>

          <div>
            <label htmlFor="status" className="block text-sm font-medium text-slate-700 mb-1">Status</label>
            <select id="status" name="status" value={formData.status} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500">
              <option value="Ongoing">Ongoing</option>
              <option value="Cured">Cured</option>
            </select>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="rounded-lg px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed">
              {isSubmitting ? 'Saving...' : 'Save Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

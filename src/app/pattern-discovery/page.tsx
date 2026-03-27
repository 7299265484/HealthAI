import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Sparkles } from "lucide-react";
import PatternDiscoveryContent from "@/components/PatternDiscoveryContent";

export const metadata = {
  title: 'Pattern Discovery | HealthAI',
  description: 'Automatically discover hidden treatment patterns from patient data.',
};

export default async function PatternDiscoveryPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="mb-10 text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-indigo-100 rounded-2xl mb-2 shadow-sm ring-1 ring-indigo-200">
            <Sparkles className="w-8 h-8 text-indigo-600" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">Pattern Discovery AI</h1>
          <p className="text-lg text-slate-600 font-medium max-w-2xl mx-auto">
            Our AI engine continuously analyzes thousands of patient records to discover outperforming treatment combinations and hidden clinical insights.
          </p>
        </div>
        
        <PatternDiscoveryContent />
      </div>
    </div>
  );
}

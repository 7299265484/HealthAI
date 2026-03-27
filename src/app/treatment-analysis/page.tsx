import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import TreatmentSearch from "@/components/TreatmentSearch";
import { Activity } from "lucide-react";

export const metadata = {
  title: 'Treatment Analysis | HealthAI',
  description: 'Analyze historical patient records to identify the most effective treatments by disease.',
};

export default async function TreatmentAnalysisPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="mb-10 text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-blue-100 rounded-2xl mb-2">
            <Activity className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">Treatment Analysis</h1>
          <p className="text-lg text-slate-600 font-medium max-w-2xl mx-auto">
            Discover evidence-based treatment patterns by analyzing historical patient recovery data and success rates across various diseases.
          </p>
        </div>
        
        <TreatmentSearch />
      </div>
    </div>
  );
}

import Link from 'next/link';
import { Activity, ShieldCheck, TrendingUp } from 'lucide-react';
import { SignInButton } from '@clerk/nextjs';
import { auth } from '@clerk/nextjs/server';

export default async function Home() {
  const { userId } = await auth();
  
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white pt-24 pb-32 border-b border-gray-100">
        <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
          <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-blue-100 to-red-100 opacity-50 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"></div>
        </div>
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mx-auto max-w-3xl">
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl mb-6">
              AI-Powered Disease Prediction & <span className="text-blue-600">Healthcare Intelligence</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-slate-600 mb-10">
              Transform your healthcare journey with advanced AI predictive models. Track diseases, analyze symptoms, and discover actionable treatment insights tailored to your medical history.
            </p>
            <div className="flex items-center justify-center gap-x-6">
              {!userId ? (
                <SignInButton mode="modal">
                  <button className="rounded-full bg-blue-600 px-8 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-200 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
                    Get Started
                  </button>
                </SignInButton>
              ) : (
                <Link href="/dashboard" className="rounded-full bg-blue-600 px-8 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-200 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
                  Go to Dashboard <span aria-hidden="true">→</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-slate-50 flex-1">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Platform Features</h2>
            <p className="mt-4 text-lg text-slate-600">Comprehensive tools for modern healthcare tracking and intelligence.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 transition-all hover:shadow-md hover:-translate-y-1">
              <div className="h-12 w-12 rounded-xl bg-blue-100 mb-6 flex items-center justify-center">
                <Activity className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Disease Prediction</h3>
              <p className="text-slate-600 leading-relaxed">
                Utilize AI-based models to predict potential illnesses based on your symptom tracking and medical history.
              </p>
            </div>
            
            {/* Feature 2 */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 transition-all hover:shadow-md hover:-translate-y-1">
              <div className="h-12 w-12 rounded-xl bg-red-100 mb-6 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-red-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Health Tracking</h3>
              <p className="text-slate-600 leading-relaxed">
                Monitor your healing progress over time with intuitive tracking and visual analytics.
              </p>
            </div>
            
            {/* Feature 3 */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 transition-all hover:shadow-md hover:-translate-y-1">
              <div className="h-12 w-12 rounded-xl bg-indigo-100 mb-6 flex items-center justify-center">
                <ShieldCheck className="h-6 w-6 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Treatment Insights</h3>
              <p className="text-slate-600 leading-relaxed">
                Discover patterns in your recovery and identify which treatments are yielding the best results for you.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

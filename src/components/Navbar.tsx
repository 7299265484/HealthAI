import Link from 'next/link';
import { SignInButton, UserButton } from '@clerk/nextjs';
import { auth } from '@clerk/nextjs/server';
import { Activity } from 'lucide-react';

export default async function Navbar() {
  const { userId } = await auth();
  
  return (
    <header className="sticky top-0 z-50 w-full border-b border-blue-100 bg-white/80 backdrop-blur-md">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 transition-transform hover:scale-105">
            <div className="rounded-lg bg-blue-100 p-1.5">
              <Activity className="h-6 w-6 text-blue-600" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">Health<span className="text-blue-600">AI</span></span>
          </Link>
          
          <div className="flex items-center gap-4">
            {!userId ? (
              <SignInButton mode="modal">
                <button className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-blue-700 hover:shadow-md hover:shadow-blue-200">
                  Sign In
                </button>
              </SignInButton>
            ) : (
              <>
                <Link href="/dashboard" className="hidden sm:block rounded-full bg-blue-50 px-5 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100">
                  Dashboard
                </Link>
                <Link href="/map" className="hidden sm:block rounded-full bg-slate-50 px-5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100">
                  Disease Map
                </Link>
                <Link href="/treatment-analysis" className="hidden sm:block rounded-full bg-slate-50 px-5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100">
                  Treatment Analysis
                </Link>
                <Link href="/pattern-discovery" className="hidden lg:block rounded-full bg-indigo-50 px-5 py-2 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-100">
                  Pattern Discovery
                </Link>
                <UserButton />
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

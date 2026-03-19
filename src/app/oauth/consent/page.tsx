'use client';

import { ShieldCheck, ArrowRight, Lock, User, Mail } from 'lucide-react';
import Link from 'next/link';

export default function ConsentPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-xl">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-4">
            <ShieldCheck className="h-10 w-10" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Authorization Request</h1>
          <p className="text-muted-foreground mt-2">
            <span className="font-semibold text-foreground">Creator's Command Center</span> wants to access your account.
          </p>
        </div>

        <div className="space-y-6 mb-8">
          <div className="flex items-start gap-4">
            <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
              <User className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-semibold">Profile Information</p>
              <p className="text-xs text-muted-foreground">Access your name and profile picture to personalize your dashboard.</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
              <Mail className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-semibold">Email Address</p>
              <p className="text-xs text-muted-foreground">Used for account security and important notifications.</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
              <Lock className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-semibold">Secure Storage</p>
              <p className="text-xs text-muted-foreground">Permission to save your projects, habits, and assets securely.</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <button className="w-full rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground transition-all hover:opacity-90 flex items-center justify-center gap-2">
            Allow Access
            <ArrowRight className="h-4 w-4" />
          </button>
          <Link 
            href="/login"
            className="w-full rounded-xl border border-border py-3 text-sm font-bold text-center transition-all hover:bg-muted"
          >
            Cancel
          </Link>
        </div>

        <p className="text-[10px] text-center text-muted-foreground mt-8 px-4 leading-relaxed uppercase tracking-widest font-medium">
          By allowing access, you agree to our <span className="underline cursor-pointer">Terms of Service</span> and <span className="underline cursor-pointer">Privacy Policy</span>.
        </p>
      </div>
    </div>
  );
}

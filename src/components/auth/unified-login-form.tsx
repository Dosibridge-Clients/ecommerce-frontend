'use client';

import { useActionState, useState } from 'react';
import { authenticate } from '@/services/auth';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { AlertCircle, Loader2 } from 'lucide-react';
import { signIn } from "next-auth/react";

export function UnifiedLoginForm() {
  const [errorMessage, formAction, isPending] = useActionState(
    authenticate,
    undefined,
  );
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm font-medium text-gray-700">Email Address</Label>
          <Input 
            id="email" 
            name="email" 
            type="email" 
            placeholder="Enter your email" 
            required 
            className="h-12 rounded-none border-gray-200 focus-visible:ring-[#044bb6] focus-visible:border-[#044bb6] px-4 bg-gray-50/50"
          />
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-sm font-medium text-gray-700">Password</Label>
            <Link href="/forgot-password" className="text-xs font-medium text-[#044bb6] hover:underline transition-colors">
              Forgot password?
            </Link>
          </div>
          <Input 
            id="password" 
            name="password" 
            type="password" 
            placeholder="••••••••"
            required 
            className="h-12 rounded-none border-gray-200 focus-visible:ring-[#044bb6] focus-visible:border-[#044bb6] px-4 bg-gray-50/50"
          />
        </div>
        
        <div className="flex items-center space-x-2 pb-1">
          <input 
            type="checkbox" 
            id="remember" 
            name="remember" 
            className="h-4 w-4 rounded-none border-gray-300 text-[#044bb6] focus:ring-[#044bb6]"
          />
          <Label htmlFor="remember" className="text-sm text-gray-500 font-normal cursor-pointer">
            Remember me for 30 days
          </Label>
        </div>
        
        {errorMessage && (
          <div className="flex min-h-12 items-center space-x-2 bg-red-50 px-4 rounded-none border border-red-100">
            <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
            <p className="text-sm text-red-600 font-medium">{errorMessage}</p>
          </div>
        )}

        <Button type="submit" className="w-full h-12 rounded-none bg-[#044bb6] text-white hover:bg-[#033fa1] font-bold transition-all text-base shadow-md hover:shadow-lg" aria-disabled={isPending || isGoogleLoading} disabled={isPending || isGoogleLoading}>
          {isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Sign In with Email"}
        </Button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-4 text-gray-400 font-semibold tracking-wider">
            Or continue with
          </span>
        </div>
      </div>

      <Button 
        type="button" 
        variant="outline" 
        disabled={isGoogleLoading || isPending}
        className="w-full h-12 rounded-none bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 font-medium transition-all shadow-sm hover:shadow-md"
        onClick={() => {
          setIsGoogleLoading(true);
          signIn('google', { callbackUrl: '/' });
        }}
      >
        {isGoogleLoading ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-gray-500" />
        ) : (
          <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
        )}
        {isGoogleLoading ? 'Connecting...' : 'Google'}
      </Button>
      
      <div className="text-center mt-6 text-sm text-gray-500">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-[#044bb6] hover:underline">
          Sign up
        </Link>
      </div>
    </div>
  );
}

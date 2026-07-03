'use client';

import { useActionState } from 'react';
import { authenticate } from '@/services/auth';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { AlertCircle, Loader2 } from 'lucide-react';

export function AdminLoginForm() {
  const [errorMessage, formAction, isPending] = useActionState(
    authenticate,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="email" className="text-sm font-medium text-foreground">Email Address</Label>
        <Input 
          id="email" 
          name="email" 
          type="email" 
          placeholder="admin@dosishop.com" 
          required 
          className="h-12 rounded-xl focus-visible:ring-primary focus-visible:border-primary px-4 bg-background"
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password" className="text-sm font-medium text-foreground">Password</Label>
          <Link href="/admin/forgot-password" className="text-xs font-medium text-primary hover:underline transition-colors">
            Forgot password?
          </Link>
        </div>
        <Input 
          id="password" 
          name="password" 
          type="password" 
          required 
          className="h-12 rounded-xl focus-visible:ring-primary focus-visible:border-primary px-4 bg-background"
        />
      </div>
      
      <div className="flex items-center space-x-2">
        <input 
          type="checkbox" 
          id="remember" 
          name="remember" 
          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
        />
        <Label htmlFor="remember" className="text-sm text-muted-foreground font-normal">
          Remember me for 30 days
        </Label>
      </div>
      
      {errorMessage && (
        <div className="flex min-h-12 items-center space-x-2 bg-destructive/10 px-4 rounded-xl">
          <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
          <p className="text-sm text-destructive font-medium">{errorMessage}</p>
        </div>
      )}

      <Button type="submit" className="w-full h-12 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-medium transition-all text-base" aria-disabled={isPending} disabled={isPending}>
        {isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Secure Login"}
      </Button>
    </form>
  );
}

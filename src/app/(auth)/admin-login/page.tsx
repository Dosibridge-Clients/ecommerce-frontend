import { Shield } from 'lucide-react';
import { AdminLoginForm } from "@/components/auth/admin-login-form";

export default function AdminLoginPage() {
  return (
    <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8 sm:p-10 mx-auto space-y-6">
      <div className="flex flex-col items-center justify-center space-y-2 mb-6">
        <div className="bg-primary/10 p-3 rounded-full text-primary mb-2">
          <Shield size={32} />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-center">Admin Portal</h1>
        <p className="text-muted-foreground mt-2 text-center">
          Sign in with your administrator credentials.
        </p>
      </div>

      <AdminLoginForm />
    </div>
  );
}

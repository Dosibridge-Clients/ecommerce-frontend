import { UnifiedLoginForm } from "@/components/auth/unified-login-form";
import Link from "next/link";
import { UserCircle } from "lucide-react";

export const metadata = {
  title: "Login | DosiShop",
  description: "Secure login portal",
};

export default function LoginPage() {
  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-8 md:p-10 border border-gray-100 flex flex-col transition-transform hover:-translate-y-1 duration-300">
        <div className="mb-8 text-center">
          <div className="w-16 h-16 bg-[#044bb6]/10 flex items-center justify-center mx-auto mb-4 text-[#044bb6]">
            <UserCircle size={36} strokeWidth={2.5} />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-gray-900 uppercase">Welcome Back</h2>
          <p className="text-gray-500 mt-2 font-medium text-sm">Sign in to your account</p>
        </div>
        
        <div className="flex-grow flex flex-col justify-center">
          <UnifiedLoginForm />
        </div>

        <div className="mt-8 text-center text-xs text-gray-400 font-medium">
          By continuing, you agree to our{" "}
          <Link href="/terms" className="text-[#044bb6] hover:underline">Terms of Service</Link>
          {" "}and{" "}
          <Link href="/privacy" className="text-[#044bb6] hover:underline">Privacy Policy</Link>.
        </div>
      </div>
    </div>
  );
}

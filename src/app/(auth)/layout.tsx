import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f5f5] py-12 px-4 sm:px-6 lg:px-8 relative">
      <div className="absolute top-8 left-8">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-primary transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to store
        </Link>
      </div>
      
      <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col items-center">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <h2 className="text-3xl font-bold text-primary tracking-widest">DOSISHOP</h2>
          </Link>
        </div>
        <div className="w-full">
          {children}
        </div>
      </div>
    </div>
  );
}

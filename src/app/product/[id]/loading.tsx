import { Skeleton } from "@/components/ui/skeleton";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function ProductLoading() {
  return (
    <main className="min-h-screen bg-white flex flex-col">
      <Header />
      <div className="flex-grow container mx-auto px-4 md:px-0 max-w-[1200px] py-8">
        
        {/* Breadcrumb Skeleton */}
        <div className="flex gap-2 mb-8">
          <Skeleton className="h-4 w-12 bg-gray-200" />
          <span className="text-gray-300">›</span>
          <Skeleton className="h-4 w-16 bg-gray-200" />
          <span className="text-gray-300">›</span>
          <Skeleton className="h-4 w-32 bg-gray-200" />
        </div>

        <div className="bg-white p-6 flex flex-col md:flex-row gap-12 mb-12 border border-gray-100 rounded-lg">
          {/* Left Side: Image Skeletons */}
          <div className="w-full md:w-[45%] flex flex-col">
            <Skeleton className="w-full aspect-square border border-gray-100 mb-4 bg-gray-100 rounded-lg" />
            <div className="flex gap-4">
              {[...Array(3)].map((_, idx) => (
                <Skeleton key={idx} className="w-24 h-24 border border-gray-100 bg-gray-100 rounded-lg" />
              ))}
            </div>
          </div>

          {/* Right Side: Product Info Skeletons */}
          <div className="w-full md:w-[55%] flex flex-col space-y-6">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-32 bg-gray-200" />
              <Skeleton className="h-4 w-24 bg-gray-200" />
            </div>
            
            <Skeleton className="h-10 w-3/4 bg-gray-200" />
            
            <div className="space-y-2">
              <Skeleton className="h-4 w-full bg-gray-200" />
              <Skeleton className="h-4 w-5/6 bg-gray-200" />
              <Skeleton className="h-4 w-2/3 bg-gray-200" />
            </div>

            <Skeleton className="h-10 w-1/3 bg-gray-200 mt-4" />

            <div className="flex items-center gap-4 mt-4">
              <Skeleton className="h-12 w-32 bg-gray-200 rounded-lg" />
              <Skeleton className="h-12 w-48 bg-gray-300 rounded-lg" />
            </div>

            <hr className="border-gray-100 my-6" />

            <div className="space-y-4">
              {[...Array(4)].map((_, idx) => (
                <div key={idx} className="flex items-center">
                  <Skeleton className="w-24 h-4 bg-gray-200" />
                  <Skeleton className="w-32 h-4 bg-gray-200 ml-4" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}

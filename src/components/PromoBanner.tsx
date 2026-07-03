import Image from 'next/image';
import Link from 'next/link';

export default function PromoBanner() {
  return (
    <div className="w-full bg-[#f5f5f5] pt-4">
      <div className="container mx-auto px-4 md:px-0 max-w-[1200px] flex flex-col md:flex-row gap-4">
        {/* Banner 1: Salami Deals */}
        <Link href="/products?category=gaming" className="block w-full md:w-2/3 rounded-lg overflow-hidden relative h-48 md:h-64 bg-gradient-to-r from-gray-100 to-gray-200 group border border-gray-200">
          <div className="absolute inset-0 p-6 flex flex-col justify-center w-2/3">
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-yellow-400 text-black text-xs font-bold px-2 py-1 rounded">VIBE GAMING</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black italic text-black leading-tight drop-shadow-sm">SALAMI DEALS</h2>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="bg-yellow-400 text-black font-black text-xl md:text-3xl italic px-3 py-1 shadow-md transform -skew-x-12">UP TO</span>
              <span className="text-black font-black text-4xl md:text-6xl italic drop-shadow-md">40% OFF</span>
            </div>
            <p className="text-gray-600 font-medium text-xs md:text-sm mt-3">Premium Gear. Unstoppable Performance.</p>
          </div>
          <div className="absolute right-0 bottom-0 h-full w-1/2 bg-[url('https://picsum.photos/seed/gaming/400/400')] bg-cover bg-center mask-image-gradient"></div>
        </Link>
        
        {/* Banner 2: Productive Deals */}
        <Link href="/products?category=office" className="block w-full md:w-1/3 rounded-lg overflow-hidden relative h-48 md:h-64 bg-gradient-to-br from-indigo-50 to-blue-100 group border border-gray-200">
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-10">
            <span className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-2 border border-gray-300 px-3 py-1 rounded-full bg-white/50">Work & Office Sale</span>
            <h2 className="text-2xl md:text-3xl font-black text-[#0f2850] leading-tight">PRODUCTIVE</h2>
            <h3 className="text-3xl md:text-4xl font-light text-yellow-600 mb-2">DEALS</h3>
            <p className="text-gray-500 text-xs mt-2 uppercase tracking-wide">Upgrade your workspace</p>
          </div>
          <div className="absolute inset-0 opacity-20 bg-[url('https://picsum.photos/seed/office/400/400')] bg-cover bg-center"></div>
        </Link>
      </div>
    </div>
  );
}

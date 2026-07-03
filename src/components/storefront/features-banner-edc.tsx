import { Truck, ShieldCheck, CreditCard, RotateCcw } from "lucide-react";

const features = [
  {
    icon: <Truck className="w-8 h-8 text-orange-500" />,
    title: "Free Shipping",
    description: "On all orders over $99",
  },
  {
    icon: <ShieldCheck className="w-8 h-8 text-orange-500" />,
    title: "Lifetime Warranty",
    description: "Built to outlast you",
  },
  {
    icon: <RotateCcw className="w-8 h-8 text-orange-500" />,
    title: "Easy Returns",
    description: "30-day no questions asked",
  },
  {
    icon: <CreditCard className="w-8 h-8 text-orange-500" />,
    title: "Secure Checkout",
    description: "100% encrypted payments",
  },
];

export function FeaturesBannerEdc() {
  return (
    <section className="border-y border-zinc-800 bg-zinc-950">
      <div className="max-w-7xl mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800">
          {features.map((feature, index) => (
            <div
              key={index}
              className={`flex flex-col items-center text-center space-y-3 ${
                index !== 0 ? "pt-8 sm:pt-0" : ""
              }`}
            >
              <div className="p-4 bg-zinc-900 rounded-full">{feature.icon}</div>
              <div>
                <h4 className="text-white font-bold tracking-wide uppercase">
                  {feature.title}
                </h4>
                <p className="text-zinc-400 text-sm mt-1">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

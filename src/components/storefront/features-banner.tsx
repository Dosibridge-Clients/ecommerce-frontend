export function FeaturesBanner() {
  const features = [
    {
      title: "Premium Quality",
      desc: "Crafted with the finest materials."
    },
    {
      title: "Sustainable Sourcing",
      desc: "Ethically made and environmentally conscious."
    },
    {
      title: "Global Shipping",
      desc: "Complimentary delivery on orders over $200."
    },
    {
      title: "Secure Checkout",
      desc: "Your data is safe with our encrypted payment systems."
    }
  ];

  return (
    <div className="bg-muted py-12 border-y border-border/40">
      <div className="container mx-auto max-w-[1400px] px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 divide-y md:divide-y-0 md:divide-x divide-border/50">
          {features.map((f, i) => (
            <div key={i} className={`flex flex-col space-y-2 pt-6 md:pt-0 ${i !== 0 ? 'md:pl-8' : ''}`}>
              <h4 className="font-serif text-lg font-medium text-foreground">{f.title}</h4>
              <p className="text-sm font-light text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

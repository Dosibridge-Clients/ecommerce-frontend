import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Track Your Order | DosiShop',
  description: 'Track the shipping status of your DosiShop order using your Order ID and billing email address.',
  alternates: {
    canonical: 'https://ecommerce-frontend-swart-one-17.vercel.app/track-order',
  },
};

export default function TrackOrderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Your Shopping Cart | DosiShop',
  description: 'Review your items and proceed to checkout securely on DosiShop.',
  alternates: {
    canonical: 'https://ecommerce-frontend-swart-one-17.vercel.app/cart',
  },
};

export default function CartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

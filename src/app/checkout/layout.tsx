import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Secure Checkout | DosiShop',
  description: 'Complete your purchase securely. Fast delivery across Bangladesh with DosiShop.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

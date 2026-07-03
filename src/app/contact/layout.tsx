import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Us | DosiShop Support',
  description: 'Have questions or need support? Contact the DosiShop team. We are here to help you with your orders and inquiries.',
  alternates: {
    canonical: 'https://ecommerce-frontend-swart-one-17.vercel.app/contact',
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

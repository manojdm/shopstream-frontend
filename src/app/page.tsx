import type { Metadata } from 'next';
import { HomePage } from '@/features/catalog/home-page';

export const metadata: Metadata = {
  title: 'ShopStream',
  description: 'Describe what you need and ShopStream finds products you can order.',
};

export default function Page() {
  return <HomePage />;
}

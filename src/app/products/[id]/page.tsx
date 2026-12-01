import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Container } from '@/components/layout/container';
import { ProductDetail } from '@/features/catalog/product-detail';
import { ApiError } from '@/lib/api/client';
import { getProduct } from '@/lib/api/endpoints';
import { cache } from 'react';

const loadProduct = cache(getProduct);

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  try {
    const product = await loadProduct(id);
    return { title: product.name, description: product.shortDescription };
  } catch {
    return { title: 'Product', description: 'This product is unavailable.' };
  }
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let product: Awaited<ReturnType<typeof loadProduct>> | undefined;
  let missing = false;
  try {
    product = await loadProduct(id);
  } catch (error) {
    if (error instanceof ApiError && error.code === 'PRODUCT_NOT_FOUND') missing = true;
    else throw error;
  }
  if (missing || !product) notFound();
  return (
    <Container className="py-8">
      <ProductDetail product={product} />
    </Container>
  );
}

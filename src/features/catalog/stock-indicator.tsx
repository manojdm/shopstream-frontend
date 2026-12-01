import Link from 'next/link';

export function StockIndicator({
  stockLevel,
  status,
  similarHref,
}: {
  stockLevel: number;
  status: string;
  similarHref?: string;
}) {
  if (status === 'OUT_OF_STOCK' || stockLevel <= 0) {
    return (
      <p className="text-sm text-muted-foreground">
        <span className="mr-2 inline-block size-2 rounded-full bg-muted-foreground" aria-hidden />
        Out of stock
        {similarHref ? (
          <>
            {' '}
            <Link href={similarHref} className="text-brand underline-offset-4 hover:underline">
              See similar
            </Link>
          </>
        ) : null}
      </p>
    );
  }
  if (stockLevel <= 5) {
    return (
      <p className="text-sm">
        <span className="mr-2 inline-block size-2 rounded-full bg-warning" aria-hidden />
        Only {stockLevel} left
      </p>
    );
  }
  return (
    <p className="text-sm">
      <span className="mr-2 inline-block size-2 rounded-full bg-success" aria-hidden />
      In stock
    </p>
  );
}

import { cn } from '@/lib/utils';
import { formatMoney } from '@/lib/format';

export function Price({
  cents,
  currency,
  className,
}: {
  cents: number;
  currency: string;
  className?: string;
}) {
  return <span className={cn('text-[15px] font-semibold tabular-nums', className)}>{formatMoney(cents, currency)}</span>;
}

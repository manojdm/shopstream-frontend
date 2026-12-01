import Link from 'next/link';
import { Button } from '@/components/ui/button';

export function EmptyState({
  title,
  body,
  actionHref,
  actionLabel,
}: {
  title: string;
  body: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-border px-6 py-16 text-center">
      <h2 className="text-xl font-medium">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{body}</p>
      {actionHref && actionLabel ? (
        <Button className="mt-6 h-11" nativeButton={false} render={<Link href={actionHref} />}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}

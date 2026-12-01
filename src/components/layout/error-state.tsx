import { Button } from '@/components/ui/button';

export function ErrorState({
  title,
  body,
  onRetry,
}: {
  title: string;
  body: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-6 py-10 text-center" role="alert">
      <h2 className="text-lg font-medium">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{body}</p>
      {onRetry ? (
        <Button type="button" variant="outline" className="mt-6 h-11" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}

'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function OrderLookupForm({ initialEmail = '' }: { initialEmail?: string }) {
  const router = useRouter();
  const [number, setNumber] = useState('');
  const [email, setEmail] = useState(initialEmail);

  return (
    <form
      className="mx-auto flex w-full max-w-[440px] flex-col gap-3 rounded-xl border border-border bg-card p-6"
      onSubmit={(event) => {
        event.preventDefault();
        const ref = number.trim().toUpperCase();
        if (!ref || !email.trim()) return;
        router.push(`/orders/${encodeURIComponent(ref)}?email=${encodeURIComponent(email.trim())}`);
      }}
    >
      <h1 className="text-xl font-semibold">Find an order</h1>
      <p className="text-sm text-muted-foreground">Use the order number and the email from checkout.</p>
      <label className="flex flex-col gap-2 text-sm">
        Order number
        <input
          value={number}
          onChange={(event) => setNumber(event.target.value.toUpperCase())}
          placeholder="SS-YYMMDD-XXXXX"
          className="h-11 rounded-lg border border-border bg-card px-3 font-mono uppercase"
        />
      </label>
      <label className="flex flex-col gap-2 text-sm">
        Email
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="h-11 rounded-lg border border-border bg-card px-3"
        />
      </label>
      <Button type="submit" className="h-11">
        Find order
      </Button>
    </form>
  );
}

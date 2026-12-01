'use client';

import { Container } from '@/components/layout/container';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { OrderHistoryList } from '@/features/orders/order-history-list';
import { OrderLookupForm } from '@/features/orders/order-lookup-form';
import { useCustomerStore } from '@/lib/stores/customer.store';
import { usePersistedHydrated } from '@/lib/stores/use-persisted';

export default function OrdersPage() {
  const email = useCustomerStore((state) => state.email);
  const ready = usePersistedHydrated(useCustomerStore);
  return (
    <Container className="py-8">
      <Tabs defaultValue="find">
        <TabsList variant="line" className="h-10">
          <TabsTrigger value="find">Find an order</TabsTrigger>
          <TabsTrigger value="mine">My orders</TabsTrigger>
        </TabsList>
        <TabsContent value="find" className="pt-8">
          {ready ? <OrderLookupForm initialEmail={email} /> : <p className="text-sm text-muted-foreground">Loading…</p>}
        </TabsContent>
        <TabsContent value="mine" className="pt-6">
          <OrderHistoryList />
        </TabsContent>
      </Tabs>
    </Container>
  );
}

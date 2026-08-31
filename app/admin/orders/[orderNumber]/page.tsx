import OrderDetails from "@/components/admin/orders/OrderDetails";

interface PageProps {
  params: Promise<{
    orderNumber: string;
  }>;
}

export default async function AdminOrderDetailsPage({
  params,
}: PageProps) {
  const { orderNumber } =
    await params;

  return (
    <main className="p-6">
      <div className="mx-auto max-w-6xl">
        <OrderDetails
          orderNumber={orderNumber}
        />
      </div>
    </main>
  );
}
import OrderDetails from "@/components/account/orders/OrderDetails";

interface PageProps {
  params: Promise<{
    orderNumber: string;
  }>;
}

export default async function AccountOrderDetailsPage({
  params,
}: PageProps) {
  const { orderNumber } =
    await params;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <OrderDetails
          orderNumber={orderNumber}
        />
      </div>
    </main>
  );
}
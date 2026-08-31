import PaymentSuccess from "@/components/checkout/PaymentSuccess";

interface SuccessPageProps {
  searchParams: Promise<{
    order?: string;
  }>;
}

export default async function SuccessPage({
  searchParams,
}: SuccessPageProps) {
  const params =
    await searchParams;

  const orderNumber =
    params.order;

  if (!orderNumber) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <h1 className="text-2xl font-bold">
            Invalid Order
          </h1>

          <p className="mt-2 text-gray-500">
            We couldn't find your order.
          </p>
        </div>
      </main>
    );
  }

  return (
    <PaymentSuccess
      orderNumber={orderNumber}
    />
  );
}
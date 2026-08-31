import OrdersTable from "@/components/admin/orders/OrdersTable";

export default function AdminOrdersPage() {
  return (
    <main className="p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            Orders
          </h1>

          <p className="mt-2 text-gray-500">
            Manage customer orders,
            payments and fulfillment.
          </p>
        </div>

        <OrdersTable />
      </div>
    </main>
  );
}
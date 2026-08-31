import CategoryForm from "@/components/admin/categories/CategoryForm";

export default function CreateCategoryPage() {
  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="mb-8 text-2xl font-bold">
        Create Category
      </h1>

      <CategoryForm />
    </div>
  );
}
import { notFound } from "next/navigation";
import { ObjectId } from "mongodb";

import { getDatabase } from "@/lib/db";
import CategoryForm from "@/components/admin/categories/CategoryForm";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditCategoryPage({
  params,
}: Props) {
  const { id } = await params;

  if (!ObjectId.isValid(id)) {
    notFound();
  }

  const db = await getDatabase();

  const category =
    await db.collection("categories").findOne({
      _id: new ObjectId(id),
    });

  if (!category) {
    notFound();
  }

  const serializedCategory = {
    ...category,
    _id: category._id.toString(),
    parentId:
      category.parentId?.toString() || null,
  };

  return (
    <div className="mx-auto max-w-4xl p-6">

      <h1 className="mb-8 text-2xl font-bold">
        Edit Category
      </h1>

      <CategoryForm
        category={
          serializedCategory as any
        }
      />

    </div>
  );
}
import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/db";
import { auth } from "@/lib/auth";

interface Params {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(
  request: NextRequest,
  { params }: Params
) {
  try {
    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid product ID",
        },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const product = await db.collection("products").findOne({
      _id: new ObjectId(id),
    });

    if (!product) {
      return NextResponse.json(
        {
          success: false,
          message: "Product not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Get product error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch product",
      },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: Params
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    if (session.user.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Forbidden",
        },
        { status: 403 }
      );
    }

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid product ID",
        },
        { status: 400 }
      );
    }

    const body = await request.json();

    const {
      name,
      slug,
      description,
      shortDescription,
      images,
      price,
      compareAtPrice,
      sku,
      categoryId,
      variants,
      inventory,
      tags,
      featured,
      status,
      seo,
    } = body;

    const db = await getDatabase();

    const updateData: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    if (name !== undefined) {
      updateData.name = name.trim();
    }

    if (slug !== undefined) {
      updateData.slug = slug
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-");
    }

    if (description !== undefined) {
      updateData.description = description.trim();
    }

    if (shortDescription !== undefined) {
      updateData.shortDescription =
        shortDescription.trim();
    }

    if (images !== undefined) {
      updateData.images = images;
    }

    if (price !== undefined) {
      updateData.price = Number(price);
    }

    if (compareAtPrice !== undefined) {
      updateData.compareAtPrice =
        compareAtPrice === null
          ? null
          : Number(compareAtPrice);
    }

    if (sku !== undefined) {
      updateData.sku = sku.trim();
    }

    if (categoryId !== undefined) {
      if (!ObjectId.isValid(categoryId)) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid category ID",
          },
          { status: 400 }
        );
      }

      updateData.categoryId = new ObjectId(categoryId);
    }

    if (variants !== undefined) {
      updateData.variants = variants;
    }

    if (inventory !== undefined) {
      updateData.inventory = Number(inventory);
    }

    if (tags !== undefined) {
      updateData.tags = tags;
    }

    if (featured !== undefined) {
      updateData.featured = Boolean(featured);
    }

    if (status !== undefined) {
      updateData.status = status;
    }

    if (seo !== undefined) {
      updateData.seo = seo;
    }

    const result = await db
      .collection("products")
      .findOneAndUpdate(
        {
          _id: new ObjectId(id),
        },
        {
          $set: updateData,
        },
        {
          returnDocument: "after",
        }
      );

    if (!result) {
      return NextResponse.json(
        {
          success: false,
          message: "Product not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Product updated successfully",
      product: result,
    });
  } catch (error) {
    console.error("Update product error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update product",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: Params
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    if (session.user.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Forbidden",
        },
        { status: 403 }
      );
    }

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid product ID",
        },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const result = await db.collection("products").deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Product not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete product error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete product",
      },
      { status: 500 }
    );
  }
}
import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/db";
import { auth } from "@/lib/auth";
import { productSchema } from "@/lib/validations/product";

export async function GET(
  request: NextRequest
) {
  try {
    const { searchParams } =
      new URL(request.url);

    const search =
      searchParams.get("search")?.trim() || "";

    const category =
      searchParams.get("category") || "";

    const minPrice =
      searchParams.get("minPrice");

    const maxPrice =
      searchParams.get("maxPrice");

    const sort =
      searchParams.get("sort") ||
      "newest";

    const page = Math.max(
      Number(searchParams.get("page")) || 1,
      1
    );

    const limit = Math.min(
      Number(searchParams.get("limit")) || 12,
      50
    );

    const skip = (page - 1) * limit;

    const db = await getDatabase();

    const filter: any = {
      status: "active",
    };

    // Search
    if (search) {
      filter.$or = [
        {
          name: {
            $regex: search,
            $options: "i",
          },
        },
        {
          description: {
            $regex: search,
            $options: "i",
          },
        },
        {
          tags: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    // Category
    if (category) {
      if (ObjectId.isValid(category)) {
        filter.categoryId =
          new ObjectId(category);
      }
    }

    // Price
    if (
      minPrice !== null ||
      maxPrice !== null
    ) {
      filter.price = {};

      if (minPrice !== null) {
        filter.price.$gte =
          Number(minPrice);
      }

      if (maxPrice !== null) {
        filter.price.$lte =
          Number(maxPrice);
      }
    }

    // Sorting
    let sortOption:
      | Record<string, 1 | -1> = {
      createdAt: -1,
    };

    if (sort === "price-asc") {
      sortOption = {
        price: 1,
      };
    }

    if (sort === "price-desc") {
      sortOption = {
        price: -1,
      };
    }

    if (sort === "name-asc") {
      sortOption = {
        name: 1,
      };
    }

    if (sort === "name-desc") {
      sortOption = {
        name: -1,
      };
    }

    const collection =
      db.collection("products");

    const [products, total] =
      await Promise.all([
        collection
          .find(filter)
          .sort(sortOption)
          .skip(skip)
          .limit(limit)
          .toArray(),

        collection.countDocuments(filter),
      ]);

    return NextResponse.json({
      success: true,

      products,

      pagination: {
        page,
        limit,
        total,
        totalPages:
          Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(
      "Get products error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to fetch products",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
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

    const body = await request.json();

    const validation = productSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    const db = await getDatabase();

    // Check duplicate slug
    const existingProduct =
      await db.collection("products").findOne({
        slug: data.slug,
      });

    if (existingProduct) {
      return NextResponse.json(
        {
          success: false,
          message: "A product with this slug already exists",
        },
        { status: 409 }
      );
    }

    // Check category
    if (!ObjectId.isValid(data.categoryId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid category",
        },
        { status: 400 }
      );
    }

    const category =
      await db.collection("categories").findOne({
        _id: new ObjectId(data.categoryId),
      });

    if (!category) {
      return NextResponse.json(
        {
          success: false,
          message: "Category not found",
        },
        { status: 400 }
      );
    }

    const variants = (data.variants ?? []).map(
      (variant) => ({
        _id: new ObjectId(),

        name: variant.name,

        sku: variant.sku,

        price: variant.price,

        compareAtPrice:
          variant.compareAtPrice,

        inventory:
          variant.inventory,

        options: variant.options,
      })
    );

    const product = {
      name: data.name,
      slug: data.slug,

      description: data.description,
      shortDescription: data.shortDescription,

      images: data.images,

      price: data.price,
      compareAtPrice: data.compareAtPrice,

      sku: data.sku,

      categoryId: new ObjectId(
        data.categoryId
      ),

      //variants: data.variants,

      variants: variants,

      inventory: data.inventory,

      tags: data.tags,

      featured: data.featured,

      status: data.status,

      seo: data.seo,

      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result =
      await db.collection("products").insertOne(
        product
      );

    return NextResponse.json(
      {
        success: true,
        message: "Product created successfully",
        productId: result.insertedId.toString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create product error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
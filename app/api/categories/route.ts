import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { getDatabase } from "@/lib/db";
import { auth } from "@/lib/auth";
import { categorySchema } from "@/lib/validations/category";

export async function GET() {
  try {
    const db = await getDatabase();

    const categories =
      await db
        .collection("categories")
        .find({})
        .sort({ name: 1 })
        .toArray();

    return NextResponse.json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch categories",
      },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest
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

    const body = await request.json();

    const validation =
      categorySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    const db = await getDatabase();

    const existing =
      await db
        .collection("categories")
        .findOne({
          slug: data.slug,
        });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Category slug already exists",
        },
        { status: 409 }
      );
    }

    let parentId = null;

    if (data.parentId) {
      if (
        !ObjectId.isValid(data.parentId)
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid parent category",
          },
          { status: 400 }
        );
      }

      const parent =
        await db
          .collection("categories")
          .findOne({
            _id: new ObjectId(
              data.parentId
            ),
          });

      if (!parent) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Parent category not found",
          },
          { status: 400 }
        );
      }

      parentId = new ObjectId(
        data.parentId
      );
    }

    const category = {
      name: data.name,
      slug: data.slug,
      description: data.description,
      image: data.image,
      parentId,
      status: data.status,
      seo: data.seo,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result =
      await db
        .collection("categories")
        .insertOne(category);

    return NextResponse.json(
      {
        success: true,
        categoryId:
          result.insertedId.toString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to create category",
      },
      { status: 500 }
    );
  }
}
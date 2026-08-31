import { NextRequest, NextResponse } from "next/server";
import { unlink } from "fs/promises";
import path from "path";

import { auth } from "@/lib/auth";

const ALLOWED_FOLDERS = [
  "products",
  "categories",
  "blog",
  "users",
];

export async function DELETE(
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

    const imageUrl = body.url;

    if (
      typeof imageUrl !== "string" ||
      !imageUrl.startsWith("/uploads/")
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid image URL",
        },
        { status: 400 }
      );
    }

    /**
     * Convert URL into filesystem path
     *
     * /uploads/products/abc.webp
     *
     * becomes
     *
     * /project/public/uploads/products/abc.webp
     */
    const relativePath =
      imageUrl.replace(
        /^\/uploads\//,
        ""
      );

    const parts =
      relativePath.split("/");

    const folder = parts[0];

    if (
      !ALLOWED_FOLDERS.includes(folder)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid upload folder",
        },
        { status: 400 }
      );
    }

    /**
     * Prevent path traversal
     */
    if (
      relativePath.includes("..") ||
      relativePath.includes("\\")
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid file path",
        },
        { status: 400 }
      );
    }

    const filePath = path.join(
      process.cwd(),
      "public",
      "uploads",
      relativePath
    );

    try {
      await unlink(filePath);
    } catch (error: any) {
      /**
       * If file doesn't exist, don't
       * treat it as a fatal error.
       */
      if (error.code !== "ENOENT") {
        throw error;
      }
    }

    return NextResponse.json({
      success: true,
      message: "Image deleted successfully",
    });
  } catch (error) {
    console.error(
      "Image deletion error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Image deletion failed",
      },
      { status: 500 }
    );
  }
}
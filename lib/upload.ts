import { unlink } from "fs/promises";
import path from "path";

export async function deleteLocalImage(
  imageUrl: string
) {
  if (
    typeof imageUrl !== "string" ||
    !imageUrl.startsWith("/uploads/")
  ) {
    return;
  }

  const relativePath =
    imageUrl.replace(
      /^\/uploads\//,
      ""
    );

  if (
    relativePath.includes("..") ||
    relativePath.includes("\\")
  ) {
    throw new Error(
      "Invalid image path"
    );
  }

  const allowedFolders = [
    "products",
    "categories",
    "blog",
    "users",
  ];

  const folder =
    relativePath.split("/")[0];

  if (!allowedFolders.includes(folder)) {
    throw new Error(
      "Invalid upload folder"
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
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
}

export function getImageUrl(path: string) {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  return `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
}
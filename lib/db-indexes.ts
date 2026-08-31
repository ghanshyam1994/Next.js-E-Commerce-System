import { getDatabase } from "./db";

export async function createIndexes() {
  const db = await getDatabase();

  // Users
  await db.collection("users").createIndex(
    { email: 1 },
    { unique: true }
  );

  // Products
  await db.collection("products").createIndex(
    { slug: 1 },
    { unique: true }
  );

  await db.collection("products").createIndex({
    category: 1,
  });

  await db.collection("products").createIndex({
    status: 1,
  });


  await db.collection("products").createIndex({
    featured: 1,
  });

    await db.collection("products").createIndex({
        name: "text",
        description: "text",
    });

  // Categories
  await db.collection("categories").createIndex(
    { slug: 1 },
    { unique: true }
  );

  // Orders
  await db.collection("orders").createIndex({
    userId: 1,
  });

  await db.collection("orders").createIndex({
    createdAt: -1,
  });

  await db.collection("orders").createIndex({ 
    orderNumber: 1 },
    { unique: true 
  });

  // Blog
  await db.collection("blog_posts").createIndex(
    { slug: 1 },
    { unique: true }
  );

  await db.collection("blog_posts").createIndex({
    category: 1,
  });

  await db.collection("blog_posts").createIndex({
    publishedAt: -1,
  });

  await db.collection("paymentTransactions").createIndex(
      { provider: 1, eventId: 1, },
      { unique: true, }
    );

  await db.collection("orders").createIndex({
      userId: 1,
      createdAt: -1,
    });

  await db.collection("orders").createIndex(
      { orderNumber: 1, },
      { unique: true, }
    );

  await db.collection("carts").createIndex(
      { userId: 1, },
      { unique: true, }
    );

  console.log("Database indexes created successfully");
}
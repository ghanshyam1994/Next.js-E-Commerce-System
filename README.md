# Next.js E-Commerce System

A full-stack eCommerce management system built with **Next.js, MongoDB, TypeScript, Tailwind CSS, Auth.js, Zod, Stripe, and Razorpay**.

The project includes customer authentication, product management, variants, cart, wishlist, checkout, orders, payments, inventory management, and a complete  foundation.

---

## 🚀 Features

### 🛍️ E-Commerce

* Product catalog
* Product categories
* Product variants
* SKU management
* Product pricing
* Inventory management
* Product search
* Category filtering
* Price filtering
* Sorting
* Pagination
* Product detail pages
* Related products
* Add to cart
* Cart synchronization with MongoDB
* Wishlist
* Checkout
* Shipping address
* Contact information
* Order creation
* Order validation
* Order history
* Order details
* Order status management
* Inventory reservation/deduction
* Cart item cleanup after successful payment

---

### 💳 Payment System

The project supports multiple payment providers:

* Stripe
* Razorpay

Payment processing includes:

* Payment session creation
* Payment verification
* Webhook handling
* Webhook signature verification
* Payment transaction records
* Idempotent payment processing
* Payment status updates
* Inventory deduction after successful payment
* Order confirmation
* Confirmation email support

Both providers can be used in test/sandbox mode during development.

---

### 👤 Authentication & Users

* User registration
* Secure password hashing with bcrypt
* Auth.js authentication
* Login
* Logout
* Session management
* Protected account pages
* Protected admin pages
* Customer role
* Admin role
* User account area

---

### 📦 Orders

Customers can:

* View all orders
* View individual orders
* View order status
* View order items
* View shipping address
* View payment status
* View order totals

Admins can:

* View all orders
* View order details
* Update order status
* View payment transactions
* Manage order processing

Supported order statuses:

```text
pending
confirmed
processing
shipped
delivered
cancelled
refunded
```

---

### 🖼️ Image Management

Product and content images are stored locally instead of using third-party cloud storage.

Features include:

* Local image upload
* Automatic WebP conversion
* Image optimization
* Image deletion
* Reusable upload infrastructure
* Product image support
* Category image support
* User avatar support

Images are stored inside the application's public uploads directory.

---

## 🧰 Tech Stack

| Technology             | Purpose                    |
| ---------------------- | -------------------------- |
| Next.js                | Full-stack React framework |
| TypeScript             | Type safety                |
| MongoDB                | Database                   |
| MongoDB Node.js Driver | Database connection        |
| Auth.js                | Authentication             |
| bcrypt                 | Password hashing           |
| Zod                    | Request/form validation    |
| Tailwind CSS           | Styling                    |
| Stripe                 | International payments     |
| Razorpay               | India payments             |
| WebP                   | Image optimization         |
| Nodemailer             | Email delivery             |

---

# 📁 Project Structure

The project does **not** use a `src` directory.

```text
.
├── app/
│   │
│   ├── account/
│   │   ├── orders/
│   │   │   ├── page.tsx
│   │   │   └── [orderNumber]/
│   │   │       └── page.tsx
│   │   │
│   │   └── ...
│   │
│   ├── admin/
│   │   ├── orders/
│   │   │   ├── page.tsx
│   │   │   └── [orderNumber]/
│   │   │       └── page.tsx
│   │   │
│   │   ├── products/
│   │   ├── categories/
│   │   └── ...
│   │
│   ├── api/
│   │   │
│   │   ├── account/
│   │   │   └── orders/
│   │   │
│   │   ├── admin/
│   │   │   ├── orders/
│   │   │   ├── products/
│   │   │   └── categories/
│   │   │
│   │   ├── auth/
│   │   │
│   │   ├── cart/
│   │   │   └── sync/
│   │   │
│   │   ├── checkout/
│   │   │   └── validate/
│   │   │
│   │   ├── orders/
│   │   │
│   │   ├── payments/
│   │   │   └── webhook/
│   │   │
│   │   └── upload/
│   │
│   ├── products/
│   │   └── [slug]/
│   │
│   ├── shop/
│   │
│   ├── checkout/
│   │
│   ├── wishlist/
│   │
│   └── ...
│
├── components/
│   │
│   ├── account/
│   │   └── orders/
│   │
│   ├── admin/
│   │
│   ├── checkout/
│   │   ├── CheckoutForm.tsx
│   │   ├── ContactInformation.tsx
│   │   ├── ShippingAddressForm.tsx
│   │   ├── OrderSummary.tsx
│   │   └── CheckoutErrors.tsx
│   │
│   ├── products/
│   ├── cart/
│   ├── wishlist/
│   └── ...
│
├── lib/
│   ├── db.ts
│   ├── auth.ts
│   ├── payments/
│   │   ├── stripe.ts
│   │   ├── razorpay.ts
│   │   └── verifyRazorpayWebhook.ts
│   │
│   ├── validation/
│   ├── upload/
│   └── ...
│
├── models/
│   ├── User.ts
│   ├── Product.ts
│   ├── Category.ts
│   ├── Order.ts
│   └── ...
│
├── public/
│   └── uploads/
│
├── .env.local
├── .gitignore
├── next.config.ts
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

---

# 🗄️ Database Structure

MongoDB is used as the primary database.

Main collections include:

```text
users
products
categories
carts
wishlists
orders
paymentTransactions
```

### Users

```text
users
├── _id
├── firstName
├── lastName
├── email
├── password
├── role
├── image
├── createdAt
└── updatedAt
```

Roles:

```text
customer
admin
```

---

### Products

```text
products
├── _id
├── name
├── slug
├── description
├── categoryId
├── images[]
├── price
├── compareAtPrice
├── variants[]
│   ├── _id
│   ├── title
│   ├── sku
│   ├── price
│   └── inventory
│       └── quantity
├── seo
│   ├── title
│   └── description
├── status
├── createdAt
└── updatedAt
```

---

### Orders

```text
orders
├── _id
├── orderNumber
├── userId
├── contact
├── shippingAddress
├── items[]
├── pricing
├── payment
├── status
├── confirmationEmail
├── createdAt
└── updatedAt
```

---

# 🔐 Environment Variables

Create a `.env.local` file in the project root.

```env
# MongoDB
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB=your_database_name

# Auth.js
AUTH_SECRET=your_auth_secret

# Stripe
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

# Razorpay
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
RAZORPAY_WEBHOOK_SECRET=your_razorpay_webhook_secret

# Email
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_email
SMTP_PASSWORD=your_password
SMTP_FROM=your_email
```

> Never commit `.env.local` to GitHub.

---

# ⚙️ Installation

## 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
```

Move into the project:

```bash
cd YOUR_REPOSITORY
```

---

## 2. Install dependencies

```bash
npm install
```

---

## 3. Configure environment variables

Create:

```text
.env.local
```

Add the required environment variables.

---

## 4. Start MongoDB

Make sure MongoDB is running locally.

Example:

```text
mongodb://127.0.0.1:27017
```

---

## 5. Start development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

# 🧪 Development

Run the development server:

```bash
npm run dev
```

Build the project:

```bash
npm run build
```

Start production:

```bash
npm start
```

Run lint:

```bash
npm run lint
```

---

# 🔒 Security

The application follows several security practices:

* Passwords are hashed using bcrypt
* Authentication is handled using Auth.js
* Admin APIs verify admin roles
* Customer APIs verify authenticated users
* Customer orders are queried using both `orderNumber` and `userId`
* Checkout requests are validated with Zod
* Payment webhooks verify provider signatures
* Payment events use idempotency checks
* Inventory uses atomic MongoDB updates
* Sensitive environment variables are not committed
* Customer APIs don't expose internal admin/payment transaction data

---

# 💰 Payment Flow

The payment architecture follows this flow:

```text
Customer
   │
   ▼
Checkout
   │
   ▼
Validate Checkout
   │
   ▼
Create Pending Order
   │
   ▼
Create Payment
   │
   ├───────────────┐
   ▼               ▼
Stripe          Razorpay
   │               │
   └───────┬───────┘
           ▼
        Webhook
           │
           ▼
 Verify Signature
           │
           ▼
 Idempotency Check
           │
           ▼
 Verify Amount
           │
           ▼
 Deduct Inventory
           │
           ▼
 Mark Order Paid
           │
           ▼
 Clear Purchased Cart Items
           │
           ▼
 Send Confirmation Email
```

---

# 🖼️ Screenshots

Screenshots are stored in:

```text
docs/
└── screenshots/
    ├── screenshot_20260831_181845.png
    ├── screenshot_20260831_181854.png
    ├── screenshot_20260831_181902.png
    ├── screenshot_20260831_181908.png
    ├── screenshot_20260831_181913.png
    ├── screenshot_20260831_181918.png
    ├── screenshot_20260831_181922.png
    ├── screenshot_20260831_181927.png
    ├── screenshot_20260831_181934.png
    ├── screenshot_20260831_181941.png
    ├── screenshot_20260831_181946.png
    └── screenshot_20260831_182000.png
```

Screenshots can then be displayed in this README using:

```md
![Home Page](docs/screenshots/home.png)
```

For example:

## Home Page

![Home Page](docs/screenshots/screenshot_20260831_182000.png)

## Shop

![Shop](docs/screenshots/screenshot_20260831_182000.png)

## Product Details

![Product Details](docs/screenshots/screenshot_20260831_181946.png)

## Checkout

![Checkout](docs/screenshots/screenshot_20260831_181927.png)

## Customer Orders

![Customer Orders](docs/screenshots/screenshot_20260831_181941.png)

## Admin Orders

![Admin Orders](docs/screenshots/screenshot_20260831_181922.png)

---

# 🧑‍💻 Admin System

The admin dashboard provides management functionality for:

```text
Dashboard
│
├── Products
│   ├── Product List
│   ├── Add Product
│   ├── Edit Product
│   └── Delete Product
│
├── Categories
│   ├── Category List
│   ├── Add Category
│   └── Edit Category
│
├── Orders
│   ├── Order List
│   └── Order Details
│
├── Customers
│
```

---

# 🛒 Cart Architecture

Cart items contain references to both the product and selected variant.

Example:

```json
{
  "productId": "PRODUCT_ID",
  "variantId": "VARIANT_ID",
  "quantity": 2
}
```

This allows the cart to correctly identify:

```text
Product
+
Selected Variant
+
Quantity
```

---

# 📦 Inventory Architecture

Inventory is maintained at the variant level.

Example:

```text
Product
│
└── Variant
    ├── SKU: TSHIRT-BLK-M
    └── Inventory
        └── Quantity: 25
```

Successful payment performs an atomic inventory decrement.

This prevents multiple successful payments from incorrectly reducing stock below the available quantity.

---

# ✉️ Order Confirmation

After successful payment:

```text
Payment Success
       ↓
Order Confirmed
       ↓
Inventory Deducted
       ↓
Cart Items Removed
       ↓
Confirmation Email
```

---

# 🖼️ Local Image Upload

Images are intentionally stored locally instead of using third-party cloud storage.

Example:

```text
public/
└── uploads/
    ├── products/
    ├── categories/

```

Uploaded images are converted to WebP automatically.

Example:

```text
product-image.jpg
        ↓
WebP conversion
        ↓
product-image.webp
```

When an image is removed from a product, category, the corresponding local file can also be deleted.

---

# 🚧 Roadmap

### Completed / In Progress

* [ ] Next.js setup
* [ ] MongoDB connection
* [ ] User model
* [ ] Authentication
* [ ] Customer/Admin roles
* [ ] Product model
* [ ] Product variants
* [ ] Zod validation
* [ ] Local image upload
* [ ] WebP conversion
* [ ] Image deletion
* [ ] Product APIs
* [ ] Cart synchronization
* [ ] Wishlist
* [ ] Checkout validation
* [ ] Order model
* [ ] Order APIs
* [ ] Customer order pages
* [ ] Admin order pages
* [ ] Stripe integration
* [ ] Razorpay integration
* [ ] Payment webhooks
* [ ] Inventory deduction
* [ ] Cart cleanup
* [ ] Order confirmation email

---

# 🤝 Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch

```bash
git checkout -b feature/your-feature
```

3. Make your changes
4. Commit your changes

```bash
git commit -m "Add your feature"
```

5. Push the branch

```bash
git push origin feature/your-feature
```

6. Open a Pull Request

---

# 📄 License

This project is currently intended for development and learning purposes.

Add your preferred license here before publishing the project for production or commercial use.

---

# 👨‍💻 Author

**Your Name**

Built with:

* Next.js
* MongoDB
* TypeScript
* Tailwind CSS
* Auth.js
* Zod
* Stripe
* Razorpay

---

## ⭐ Support

If you find this project useful, consider giving the repository a ⭐ on GitHub.

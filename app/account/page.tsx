import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AccountPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">
        My Account
      </h1>

      <div className="mt-6">
        <p>
          Welcome, {session.user.name}
        </p>

        <p>
          Email: {session.user.email}
        </p>

        <p>
          Role: {session.user.role}
        </p>
      </div>
    </main>
  );
}
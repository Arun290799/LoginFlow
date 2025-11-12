"use client";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut({ 
        callbackUrl: "/sign-in",
        redirect: false // We'll handle the redirect manually
      });
      // If we get here, sign out was successful
      router.push("/sign-in");
      router.refresh();
    } catch (error) {
      console.error('Error during sign out:', error);
      // If there's an error (like session not found), still redirect to sign-in
      router.push("/sign-in");
    }
  };

  return (
    <button
      onClick={handleSignOut}
      className="inline-flex items-center gap-2 rounded-md px-4 py-2 font-medium text-white bg-linear-to-r from-fuchsia-500 via-violet-500 to-indigo-500 hover:from-fuchsia-600 hover:via-violet-600 hover:to-indigo-600 transition-colors shadow"
    >
      Logout
    </button>
  );
}
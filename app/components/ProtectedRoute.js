"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    fetch("/api/v1/auth/me")
      .then((response) => {
        if (!response.ok) throw new Error("Not signed in");
        setIsAuthenticated(true);
      })
      .catch(() => router.replace("/login"));
  }, [router]);

  if (!isAuthenticated) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground font-medium animate-pulse">Checking authentication...</p>
      </div>
    );
  }

  return children;
}

"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "./Footer/Footer";
import { Loader2 } from "lucide-react";

export default function ClientLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  
  // Define routes that require authentication
  const protectedRoutes = ["/pages/profile", "/profile", "/pages/setting"];
  
  // Admin routes (except login/register) require both auth and admin role
  const isAdminRoute = pathname?.startsWith("/admin") && !pathname?.includes("/login") && !pathname?.includes("/register");
  const isDoctorRoute = pathname?.startsWith("/doctor") && pathname !== "/doctor/register";
  const isAssistantRoute = pathname === "/assistant";
  const isProtectedRoute = protectedRoutes.includes(pathname) || isAdminRoute || isDoctorRoute || isAssistantRoute;

  const isAdminOrLogin = pathname?.startsWith("/admin") || pathname?.startsWith("/login") || pathname?.startsWith("/register") || pathname === "/doctor/register";

  useEffect(() => {
    if (isProtectedRoute) {
      fetch("/api/v1/auth/me", { credentials: "same-origin" })
        .then((response) => response.ok ? response.json() : Promise.reject())
        .then(({ data }) => {
          if ((isAdminRoute && data?.user?.role !== "admin") || (isDoctorRoute && data?.user?.role !== "doctor") || (isAssistantRoute && data?.user?.role !== "patient")) {
            setIsAuthenticated(false);
            router.replace(isAdminRoute ? "/admin/login" : "/login");
            return;
          }
          setIsAuthenticated(true);
        })
        .catch(() => {
          setIsAuthenticated(false);
          router.replace(isAdminRoute ? "/admin/login" : "/login");
        });
    } else {
      setIsAuthenticated(true);
    }
  }, [pathname, isProtectedRoute, isAdminRoute, isDoctorRoute, isAssistantRoute, router]);

  if (isProtectedRoute && isAuthenticated === null) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground font-medium animate-pulse">Verifying Access...</p>
      </div>
    );
  }

  if (isProtectedRoute && isAuthenticated === false) return null;

  return (
    <>
      {!isAdminOrLogin && <Header />}
      <main className="flex-1">{children}</main>
      {!isAdminOrLogin && <Footer />}
    </>
  );
}

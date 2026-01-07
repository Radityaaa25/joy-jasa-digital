"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Lock, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";

export default function AdminLogin() {
  const [pin, setPin] = useState("");
  const router = useRouter();

  // Cek kalau sudah login, langsung lempar ke dashboard
  useEffect(() => {
    const isLogin = localStorage.getItem("JOY_ADMIN_SESSION");
    if (isLogin === "true") {
      router.push("/admin");
    }
  }, [router]);

  const handleLogin = (e?: React.FormEvent) => {
    e?.preventDefault(); // Mencegah reload halaman

    // --- PIN RAHASIA (GANTI DI SINI) ---
    const SECRET_PIN = process.env.NEXT_PUBLIC_ADMIN_PIN; 
    // -----------------------------------

    if (!SECRET_PIN) {
      toast.error("ERROR: PIN Admin belum disetting di Server (.env)!");
      return;
    }

    if (pin === SECRET_PIN) {
      localStorage.setItem("JOY_ADMIN_SESSION", "true"); // Simpan kunci
      toast.success("Login Berhasil! Selamat datang Bos.");
      router.push("/admin"); // Masuk ke dashboard
    } else {
      toast.error("PIN Salah! Coba lagi.");
      setPin("");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <Card className="w-full max-w-sm shadow-xl border-t-4 border-t-blue-600">
        <CardHeader className="text-center">
          <div className="mx-auto bg-blue-100 p-3 rounded-full w-fit mb-2">
            <Lock className="h-6 w-6 text-blue-600" />
          </div>
          <CardTitle className="text-xl font-bold text-slate-800">Admin Login</CardTitle>
          <CardDescription>Masukkan PIN Keamanan</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <Input 
              type="password" 
              placeholder="Masukkan PIN..." 
              className="text-center text-lg tracking-widest"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              autoFocus
            />
            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
              Masuk Dashboard <ArrowRight className="ml-2 h-4 w-4"/>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
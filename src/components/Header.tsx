import { Zap } from "lucide-react";

export function Header() {
  // Ambil tanggal hari ini dalam format Indonesia (Contoh: Rabu, 7 Januari 2026)
  const today = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  return (
    <header className="bg-blue-700 text-white p-4 shadow-md sticky top-0 z-10">
      <div className="container mx-auto max-w-lg flex flex-col items-center justify-center">
        
        {/* JUDUL & LOGO */}
        <div className="flex items-center gap-2">
          <div className="bg-white p-1.5 rounded-full">
            <Zap className="h-5 w-5 text-blue-700" fill="currentColor" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">
            JOY JASA <span className="text-blue-200">DIGITAL</span>
          </h1>
        </div>

        {/* TANGGAL HARI INI */}
        <p className="text-blue-200 text-xs mt-1 font-medium capitalize">
          {today}
        </p>

      </div>
    </header>
  );
}
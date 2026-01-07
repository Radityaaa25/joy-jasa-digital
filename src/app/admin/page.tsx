"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation"; 
import { supabase } from "@/lib/supabase";
import { Loader2, TrendingUp, Download, FolderOpen, Search, Eye, LogOut } from "lucide-react"; 
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import * as XLSX from "xlsx";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// --- TIPE DATA ---
interface Vehicle {
  nopol: string;
  process_status: string;
  photo_stnk_path: string | null;
  photo_bpkb_path: string | null;
  photo_bpkb_path_2: string | null;
}

interface Transaction {
  id: string;
  created_at: string;
  grand_total: number;
  amount_paid: number; // <--- TAMBAHAN: Uang Diterima
  customers: { name: string } | null;
  vehicles: Vehicle[];
}

interface ChartData {
  name: string;
  total: number;
}

export default function AdminDashboard() {
  const router = useRouter(); 
  
  // State Data
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [totalOmzet, setTotalOmzet] = useState(0);
  const [chartData, setChartData] = useState<ChartData[]>([]);

  // State Keamanan (Anti-Kedip)
  const [isAuthorized, setIsAuthorized] = useState(false);

  // Helper Format
  const formatRupiah = (num: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(num);
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  // --- 1. CEK LOGIN & FETCH DATA ---
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    const { data } = await supabase
      .from("transactions")
      .select(`
        *, 
        customers(name), 
        vehicles(nopol, process_status, photo_stnk_path, photo_bpkb_path, photo_bpkb_path_2)
      `)
      .order("created_at", { ascending: false });

    if (data) {
      const typedData = data as unknown as Transaction[];
      setTransactions(typedData);
      
      const omzet = typedData.reduce((acc, curr) => acc + (curr.grand_total || 0), 0);
      setTotalOmzet(omzet);

      const chartMap: Record<string, number> = {};
      typedData.forEach(t => {
        const date = new Date(t.created_at).toLocaleDateString("id-ID", { day: 'numeric', month: 'short' });
        chartMap[date] = (chartMap[date] || 0) + t.grand_total;
      });
      
      const chartArray: ChartData[] = Object.keys(chartMap).map(key => ({
        name: key,
        total: chartMap[key]
      }));
      setChartData(chartArray.reverse());
    }
    setIsLoading(false);
  }, []); 

  useEffect(() => {
    const isLogin = localStorage.getItem("JOY_ADMIN_SESSION");
    
    if (!isLogin) {
      router.push("/admin/login");
    } else {
      setIsAuthorized(true);
      fetchData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- 2. LOGOUT ---
  const handleLogout = () => {
    if (confirm("Yakin mau keluar?")) {
      localStorage.removeItem("JOY_ADMIN_SESSION");
      router.push("/admin/login");
    }
  };

  // --- 3. EXPORT EXCEL RAPI ---
  const filteredTrx = transactions.filter(t => {
    const lowerTerm = searchTerm.toLowerCase();
    const customerMatch = t.customers?.name.toLowerCase().includes(lowerTerm);
    const nopolMatch = t.vehicles.some(v => v.nopol.toLowerCase().includes(lowerTerm));
    return customerMatch || nopolMatch;
  });

  const handleExportExcel = () => {
    // A. Map Data (Tambah Kolom Uang Diterima)
    const dataToExport = filteredTrx.map(t => ({
      "Tanggal Transaksi": formatDate(t.created_at),
      "Nama Pelanggan": t.customers?.name || "-",
      "Nopol Kendaraan": t.vehicles.map(v => v.nopol).join(", "),
      "Total Tagihan (Rp)": t.grand_total, // Kolom Total Semuanya
      "Uang Diterima (Rp)": t.amount_paid  // Kolom Uang yang Diterima
    }));

    // B. Buat Worksheet
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);

    // C. Atur Lebar Kolom (Biar Rapi Otomatis)
    const columnWidths = [
      { wch: 20 }, // Tanggal
      { wch: 30 }, // Nama
      { wch: 25 }, // Nopol
      { wch: 20 }, // Total Tagihan
      { wch: 20 }, // Uang Diterima
    ];
    worksheet['!cols'] = columnWidths;

    // D. Download File
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Joy Jasa");
    XLSX.writeFile(workbook, "Laporan_Joy_Jasa.xlsx");
  };

  // --- BLOCK RENDER (ANTI KEDIP) ---
  if (!isAuthorized) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Monitoring Dashboard</h1>
          <p className="text-slate-500">Laporan Keuangan & Arsip Data</p>
        </div>
        <div className="flex gap-2">
           <Button onClick={fetchData} variant="outline">Refresh Data</Button>
           <Button onClick={handleExportExcel} className="bg-green-600 hover:bg-green-700">
             <Download className="mr-2 h-4 w-4"/> Download Excel
           </Button>
           <Button onClick={handleLogout} variant="destructive" size="icon" title="Keluar">
             <LogOut className="h-4 w-4"/>
           </Button>
        </div>
      </div>

      {/* STATISTIK & GRAFIK */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="bg-linear-to-br from-blue-600 to-blue-800 text-white shadow-xl border-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-100">
              <TrendingUp className="h-5 w-5"/> Total Pendapatan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{formatRupiah(totalOmzet)}</div>
            <p className="text-blue-200 text-sm mt-2">Akumulasi semua transaksi masuk</p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 shadow-md">
          <CardHeader><CardTitle>Grafik Pendapatan Harian</CardTitle></CardHeader>
          <CardContent className="h-50">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{fontSize: 12}} />
                <YAxis tickFormatter={(val) => `${val/1000}k`} tick={{fontSize: 12}} />
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                <Tooltip formatter={(value: any) => [formatRupiah(Number(value)), "Total"]} />
                <Bar dataKey="total" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* TABEL DATA */}
      <Card className="shadow-md border-t-4 border-t-slate-800">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Arsip Transaksi</CardTitle>
          <div className="relative w-64">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Cari Nama / Nopol..." 
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 text-slate-600 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Pelanggan</th>
                  <th className="px-4 py-3">Kendaraan / Nopol</th>
                  <th className="px-4 py-3 text-right">Nominal</th>
                  <th className="px-4 py-3 text-center">Foto</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={5} className="text-center py-8"><Loader2 className="animate-spin mx-auto"/></td></tr>
                ) : filteredTrx.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-8 text-slate-400">Data tidak ditemukan.</td></tr>
                ) : (
                  filteredTrx.map((trx) => (
                    <tr key={trx.id} className="border-b hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-slate-600">{formatDate(trx.created_at)}</td>
                      <td className="px-4 py-3 font-bold uppercase">{trx.customers?.name}</td>
                      <td className="px-4 py-3">
                        {trx.vehicles.map((v, i) => (
                          <div key={i} className="mb-1">
                            <span className="font-mono bg-slate-200 px-2 py-0.5 rounded text-xs">{v.nopol}</span>
                          </div>
                        ))}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-slate-800">{formatRupiah(trx.grand_total)}</td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex justify-center gap-2">
                            {trx.vehicles[0]?.photo_stnk_path && (
                                <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => window.open(trx.vehicles[0].photo_stnk_path || '', '_blank')} title="Lihat STNK">
                                    <Eye className="h-4 w-4 text-blue-600"/>
                                </Button>
                            )}
                             <Button variant="ghost" size="sm" className="text-xs text-slate-500" onClick={() => window.open('https://supabase.com/dashboard/project/_/storage/buckets/vehicle-documents', '_blank')}>
                                <FolderOpen className="h-3 w-3 mr-1"/> Arsip
                            </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
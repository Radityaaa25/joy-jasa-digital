"use client";

import { useState, useRef } from "react";
import { Plus, Save, Loader2, Download, Share2, FileCheck } from "lucide-react";
import { toPng } from "html-to-image"; 
import { supabase } from "@/lib/supabase";
import { Header } from "@/components/Header";
import { CustomerInfo } from "@/components/CustomerInfo";
import { VehicleCard, VehicleData } from "@/components/VehicleCard";
import { BillingCard } from "@/components/BillingCard"; 
import { InvoiceReceipt } from "@/components/InvoiceReceipt";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export default function Home() {
  const [customerName, setCustomerName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const invoiceRef = useRef<HTMLDivElement>(null);

  // FIX ERROR DI SINI: Kita tambahkan photoBpkb2: null
  const [vehicles, setVehicles] = useState<VehicleData[]>([
    { id: "1", nopol: "", tax: 0, fine: 0, isTaxEst: false, isFineEst: false, photoStnk: null, photoBpkb: null, photoBpkb2: null }
  ]);

  const [serviceFee, setServiceFee] = useState(0);
  const [amountPaid, setAmountPaid] = useState(0);

  // Perhitungan
  const totalTax = vehicles.reduce((sum, v) => sum + (v.tax || 0), 0);
  const totalFine = vehicles.reduce((sum, v) => sum + (v.fine || 0), 0);
  const grandTotal = totalTax + totalFine + serviceFee;
  const remainingBalance = grandTotal - amountPaid;

  const billingData = {
    totalTax,
    totalFine,
    serviceFee,
    grandTotal,
    amountPaid,
    remainingBalance
  };

  const todayDate = new Date().toLocaleDateString("id-ID", {
    day: "numeric", month: "long", year: "numeric"
  });

  const addVehicle = () => {
    const newId = Math.random().toString(36).substr(2, 9);
    // FIX ERROR DI SINI JUGA: Tambahkan photoBpkb2: null
    setVehicles([...vehicles, { id: newId, nopol: "", tax: 0, fine: 0, isTaxEst: false, isFineEst: false, photoStnk: null, photoBpkb: null, photoBpkb2: null }]);
  };

  // UPDATE DATA
  const updateVehicle = (id: string, field: keyof VehicleData, value: string | number | boolean | File | null) => {
    setVehicles(vehicles.map((v) => v.id === id ? { ...v, [field]: value } : v));
  };

  const removeVehicle = (id: string) => {
    setVehicles(vehicles.filter((v) => v.id !== id));
  };

  // --- FUNGSI SIMPAN KE DATABASE (DENGAN FOLDER RAPI) ---
  const handleSaveTransaction = async () => {
    if (!customerName.trim()) return toast.error("Isi Nama Pelanggan dulu!");
    if (vehicles.some(v => !v.nopol)) return toast.error("Lengkapi Nopol kendaraan!");

    setIsLoading(true);

    try {
      // 1. SIMPAN PELANGGAN
      const { data: customerData, error: custError } = await supabase
        .from('customers')
        .insert([{ name: customerName }])
        .select()
        .single();

      if (custError) throw new Error("Gagal simpan pelanggan: " + custError.message);
      const customerId = customerData.id;

      // 2. SIMPAN TRANSAKSI
      const { data: transactionData, error: transError } = await supabase
        .from('transactions')
        .insert([{
          customer_id: customerId,
          service_fee: serviceFee,
          total_tax: totalTax,
          total_fine: totalFine,
          grand_total: grandTotal,
          amount_paid: amountPaid,
          remaining_balance: remainingBalance,
          payment_status: remainingBalance <= 0 ? 'LUNAS' : 'BELUM LUNAS'
        }])
        .select()
        .single();

      if (transError) throw new Error("Gagal simpan transaksi: " + transError.message);
      const transactionId = transactionData.id;

      // 3. UPLOAD FOTO & SIMPAN KENDARAAN
      for (const v of vehicles) {
        let stnkUrl = null;
        let bpkbUrl = null;
        let bpkb2Url = null;

        // --- LOGIC FOLDER RAPI ---
        // Bersihkan nama folder dari karakter aneh
        const safeName = customerName.replace(/[^a-zA-Z0-9 ]/g, "").trim(); 
        const safeNopol = v.nopol.replace(/[^a-zA-Z0-9]/g, "").trim();
        const folderName = `${safeName} - ${safeNopol}`; // Contoh: "Budi Santoso - B1234XYZ"

        // Helper Function Upload
        const uploadFile = async (file: File, filename: string) => {
          const filePath = `${folderName}/${filename}`; // Masuk folder otomatis
          const { error } = await supabase.storage.from('vehicle-documents').upload(filePath, file);
          if (error) throw error;
          const { data } = supabase.storage.from('vehicle-documents').getPublicUrl(filePath);
          return data.publicUrl;
        };

        // A. Upload STNK
        if (v.photoStnk) {
          try {
            stnkUrl = await uploadFile(v.photoStnk, "STNK.jpg"); // Nama file distandarkan
          } catch (e) {
            console.error("Gagal upload STNK", e);
            toast.error(`Gagal upload STNK ${v.nopol}`);
          }
        }

        // B. Upload BPKB 1
        if (v.photoBpkb) {
          try {
            bpkbUrl = await uploadFile(v.photoBpkb, "BPKB_1.jpg");
          } catch (e) {
            console.error("Gagal upload BPKB 1", e);
          }
        }

        // C. Upload BPKB 2 (BARU)
        if (v.photoBpkb2) {
          try {
            bpkb2Url = await uploadFile(v.photoBpkb2, "BPKB_2.jpg");
          } catch (e) {
            console.error("Gagal upload BPKB 2", e);
          }
        }

        // D. Simpan Data Kendaraan
        const { error: vehicleError } = await supabase
          .from('vehicles')
          .insert([{
            transaction_id: transactionId,
            nopol: v.nopol,
            tax_amount: v.tax,
            fine_amount: v.fine,
            is_tax_est: v.isTaxEst,
            is_fine_est: v.isFineEst,
            photo_stnk_path: stnkUrl,
            photo_bpkb_path: bpkbUrl,
            photo_bpkb_path_2: bpkb2Url, // <--- Simpan URL Foto Ke-2
            process_status: 'PENDING'
          }]);

        if (vehicleError) throw new Error("Gagal simpan kendaraan: " + vehicleError.message);
      }

      toast.success("Data Tersimpan & Terarsip Rapi!");
      setShowSuccessDialog(true);

    } catch (error) {
      console.error(error);
      let errorMessage = "Terjadi kesalahan sistem.";
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // --- FUNGSI DOWNLOAD GAMBAR ---
  const handleDownloadImage = async () => {
    if (invoiceRef.current === null) return;
    try {
      const dataUrl = await toPng(invoiceRef.current, { cacheBust: true, backgroundColor: '#ffffff' });
      const link = document.createElement("a");
      link.download = `INVOICE-${customerName.replace(/\s+/g, "-")}.png`;
      link.href = dataUrl;
      link.click();
      toast.success("Gambar Invoice berhasil didownload!");
    } catch (err) {
      console.error("Gagal generate gambar:", err);
      toast.error("Gagal membuat gambar. Coba lagi.");
    }
  };

  const handleShareWA = async () => {
    await handleDownloadImage();
    const message = `Halo Kak ${customerName}, berikut invoice transaksi pengurusan STNK Anda. Terima kasih!`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    setTimeout(() => {
      window.open(waUrl, "_blank");
      toast.info("Silakan lampirkan gambar yang baru didownload ke chat WA.");
    }, 1000);
  };

  return (
    <main className="min-h-screen bg-slate-50 pb-32">
      <Header />
      
      <InvoiceReceipt 
        ref={invoiceRef}
        customerName={customerName}
        transactionDate={todayDate}
        vehicles={vehicles}
        billing={billingData}
      />

      <div className="container mx-auto max-w-lg p-4 space-y-6">
        <section><CustomerInfo customerName={customerName} setCustomerName={setCustomerName} /></section>
        
        <section>
          {vehicles.map((v, i) => (
            <VehicleCard key={v.id} index={i} data={v} onUpdate={updateVehicle} onRemove={removeVehicle} />
          ))}
          <Button onClick={addVehicle} variant="outline" className="w-full mt-4"><Plus className="mr-2 h-4 w-4"/> Tambah Kendaraan</Button>
        </section>

        <section>
          <BillingCard 
            taxTotal={totalTax} fineTotal={totalFine}
            serviceFee={serviceFee} setServiceFee={setServiceFee}
            amountPaid={amountPaid} setAmountPaid={setAmountPaid}
          />
        </section>

        <div className="fixed bottom-0 left-0 w-full bg-white p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] md:relative md:bg-transparent md:shadow-none">
          <div className="container mx-auto max-w-lg">
            <Button onClick={handleSaveTransaction} disabled={isLoading} className="w-full bg-blue-700 py-6 text-lg font-bold hover:bg-blue-800">
              {isLoading ? <Loader2 className="animate-spin mr-2"/> : <Save className="mr-2"/>}
              {isLoading ? "Menyimpan..." : "Simpan & Buat Invoice"}
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emerald-600">
              <FileCheck className="h-6 w-6" />
              Transaksi Berhasil Disimpan!
            </DialogTitle>
            <DialogDescription>
              Data tersimpan aman. Folder arsip foto telah dibuat otomatis.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-2 gap-3 py-4">
            <Button variant="outline" onClick={handleDownloadImage} className="flex flex-col h-24 gap-2 border-slate-300 hover:bg-slate-50">
              <Download className="h-8 w-8 text-blue-600" />
              <span>Simpan Gambar</span>
            </Button>
            
            <Button variant="outline" onClick={handleShareWA} className="flex flex-col h-24 gap-2 border-emerald-200 bg-emerald-50 hover:bg-emerald-100">
              <Share2 className="h-8 w-8 text-emerald-600" />
              <span>Kirim ke WA</span>
            </Button>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowSuccessDialog(false)} className="w-full">
              Tutup & Transaksi Baru
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </main>
  );
}
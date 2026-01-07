"use client";

import { Trash2, Car, FileText, Download } from "lucide-react"; // Tambah icon Download
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export interface VehicleData {
  id: string;
  nopol: string;
  tax: number;
  fine: number;
  isTaxEst: boolean;
  isFineEst: boolean;
  photoStnk: File | null;
  photoBpkb: File | null;
  photoBpkb2: File | null;
}

interface VehicleCardProps {
  index: number;
  data: VehicleData;
  onUpdate: (id: string, field: keyof VehicleData, value: string | number | boolean | File | null) => void;
  onRemove: (id: string) => void;
}

export function VehicleCard({ index, data, onUpdate, onRemove }: VehicleCardProps) {
  
  // Handle Upload Foto
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: keyof VehicleData) => {
    if (e.target.files && e.target.files[0]) {
      onUpdate(data.id, field, e.target.files[0]);
    }
  };

  // --- FITUR BARU: DOWNLOAD FOTO LOKAL ---
  const downloadLocalFile = (file: File | null, label: string) => {
    if (!file) return;
    try {
      // 1. Buat URL sementara dari file yang ada di memori browser
      const tempUrl = URL.createObjectURL(file);
      
      // 2. Buat elemen link palsu untuk memicu download
      const link = document.createElement("a");
      link.href = tempUrl;
      link.download = `${label}-${data.nopol || "Scan"}.jpg`; // Nama file saat didownload
      document.body.appendChild(link);
      link.click();
      
      // 3. Bersihkan memori
      document.body.removeChild(link);
      URL.revokeObjectURL(tempUrl);
      
      toast.success("Foto berhasil disimpan ke Galeri!");
    } catch (err) {
      console.error(err);
      toast.error("Gagal mendownload foto.");
    }
  };

  // Handle Input Angka (Supaya ada titiknya)
  const handleCurrencyChange = (e: React.ChangeEvent<HTMLInputElement>, field: keyof VehicleData) => {
    const rawValue = e.target.value.replace(/\D/g, "");
    const numericValue = rawValue ? parseInt(rawValue, 10) : 0;
    onUpdate(data.id, field, numericValue);
  };

  const displayCurrency = (value: number) => {
    return value > 0 ? value.toLocaleString("id-ID") : "";
  };

  return (
    <Card className="mb-4 border-l-4 border-l-blue-600 shadow-md">
      <CardHeader className="flex flex-row items-center justify-between bg-slate-50 pb-2">
        <CardTitle className="text-base font-bold text-slate-700 flex items-center gap-2">
          <Car className="h-5 w-5 text-blue-600"/>
          Kendaraan #{index + 1}
        </CardTitle>
        {index > 0 && (
          <Button variant="ghost" size="sm" onClick={() => onRemove(data.id)} className="text-red-500 hover:bg-red-50 hover:text-red-700">
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </CardHeader>
      <CardContent className="grid gap-4 pt-4">
        {/* NOPOL */}
        <div>
          <Label className="text-xs font-bold text-slate-500">NOMOR POLISI</Label>
          <Input 
            placeholder="Contoh: B 1234 XYZ" 
            className="border-slate-300 font-mono text-lg uppercase font-bold placeholder:font-sans placeholder:text-sm placeholder:font-normal"
            value={data.nopol}
            onChange={(e) => onUpdate(data.id, "nopol", e.target.value.toUpperCase())}
          />
        </div>

        {/* PAJAK & DENDA */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-xs text-slate-500">Pajak (PKB)</Label>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Rp</span>
              <Input 
                type="text" 
                inputMode="numeric"
                placeholder="0"
                className="font-bold"
                value={displayCurrency(data.tax)}
                onChange={(e) => handleCurrencyChange(e, "tax")}
              />
            </div>
            <div className="flex items-center space-x-2 mt-1">
              <Checkbox id={`tax-est-${data.id}`} checked={data.isTaxEst} onCheckedChange={(c) => onUpdate(data.id, "isTaxEst", c)}/>
              <label htmlFor={`tax-est-${data.id}`} className="text-[10px] text-slate-500">Hanya estimasi?</label>
            </div>
          </div>
          <div>
            <Label className="text-xs text-slate-500">Denda (SWDKLLJ)</Label>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Rp</span>
              <Input 
                type="text"
                inputMode="numeric"
                placeholder="0"
                className="font-bold text-red-600"
                value={displayCurrency(data.fine)}
                onChange={(e) => handleCurrencyChange(e, "fine")}
              />
            </div>
            <div className="flex items-center space-x-2 mt-1">
              <Checkbox id={`fine-est-${data.id}`} checked={data.isFineEst} onCheckedChange={(c) => onUpdate(data.id, "isFineEst", c)}/>
              <label htmlFor={`fine-est-${data.id}`} className="text-[10px] text-slate-500">Hanya estimasi?</label>
            </div>
          </div>
        </div>

        {/* AREA UPLOAD FOTO (DENGAN TOMBOL DOWNLOAD) */}
        <div className="space-y-3 border-t border-dashed pt-3">
          <Label className="text-xs font-bold text-slate-500 flex items-center gap-1">
            <FileText className="h-3 w-3"/> DOKUMEN (Opsional)
          </Label>
          
          {/* FOTO STNK */}
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <Label htmlFor={`stnk-${data.id}`} className="text-xs">Foto STNK</Label>
            <div className="flex gap-2">
                <Input id={`stnk-${data.id}`} type="file" accept="image/*" onChange={(e) => handleFileChange(e, "photoStnk")} />
                {data.photoStnk && (
                    <Button type="button" size="icon" variant="outline" onClick={() => downloadLocalFile(data.photoStnk, "STNK")} title="Simpan ke Galeri">
                        <Download className="h-4 w-4 text-green-600" />
                    </Button>
                )}
            </div>
          </div>

          {/* FOTO BPKB 1 */}
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <Label htmlFor={`bpkb-${data.id}`} className="text-xs">Foto BPKB (Halaman 1)</Label>
            <div className="flex gap-2">
                <Input id={`bpkb-${data.id}`} type="file" accept="image/*" onChange={(e) => handleFileChange(e, "photoBpkb")} />
                {data.photoBpkb && (
                    <Button type="button" size="icon" variant="outline" onClick={() => downloadLocalFile(data.photoBpkb, "BPKB1")} title="Simpan ke Galeri">
                        <Download className="h-4 w-4 text-green-600" />
                    </Button>
                )}
            </div>
          </div>

          {/* FOTO BPKB 2 */}
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <Label htmlFor={`bpkb2-${data.id}`} className="text-xs text-blue-600">Foto BPKB (Halaman 2 / Lanjutan)</Label>
            <div className="flex gap-2">
                <Input id={`bpkb2-${data.id}`} type="file" accept="image/*" onChange={(e) => handleFileChange(e, "photoBpkb2")} />
                {data.photoBpkb2 && (
                    <Button type="button" size="icon" variant="outline" onClick={() => downloadLocalFile(data.photoBpkb2, "BPKB2")} title="Simpan ke Galeri">
                        <Download className="h-4 w-4 text-green-600" />
                    </Button>
                )}
            </div>
          </div>

        </div>
      </CardContent>
    </Card>
  );
}
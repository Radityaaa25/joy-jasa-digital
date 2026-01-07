"use client";

import { Wallet } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface BillingCardProps {
  taxTotal: number;
  fineTotal: number;
  serviceFee: number;
  setServiceFee: (val: number) => void;
  amountPaid: number;
  setAmountPaid: (val: number) => void;
}

export function BillingCard({
  taxTotal,
  fineTotal,
  serviceFee,
  setServiceFee,
  amountPaid,
  setAmountPaid,
}: BillingCardProps) {
  
  const grandTotal = taxTotal + fineTotal + serviceFee;
  const remainingBalance = grandTotal - amountPaid;

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);
  };

  const handleNumberInput = (e: React.ChangeEvent<HTMLInputElement>, setter: (v: number) => void) => {
    const val = parseInt(e.target.value.replace(/\D/g, "")) || 0; 
    setter(val);
  };

  return (
    <Card className="border-t-4 border-t-emerald-600 shadow-lg">
      <CardHeader className="bg-emerald-50 pb-4">
        <CardTitle className="flex items-center gap-2 text-xl text-emerald-800">
          <Wallet className="h-6 w-6" />
          Rincian Biaya
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4 pt-6">
        
        {/* Rincian Pajak & Denda */}
        <div className="space-y-2 rounded-lg bg-slate-100 p-3 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-600">Total Pajak</span>
            <span className="font-bold text-slate-800">{formatRupiah(taxTotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Total Denda</span>
            <span className="font-bold text-red-600">{formatRupiah(fineTotal)}</span>
          </div>
          <Separator className="bg-slate-300" />
          <div className="flex justify-between pt-1">
            <span className="font-bold text-slate-700">Subtotal</span>
            <span className="font-bold text-slate-900">{formatRupiah(taxTotal + fineTotal)}</span>
          </div>
        </div>

        {/* Input Jasa Biro */}
        <div className="space-y-2">
          <Label className="text-slate-600">Biaya Jasa Pengurusan</Label>
          <div className="relative">
            {/* FIX: Gunakan top-1/2 dan -translate-y-1/2 agar pas di tengah */}
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">Rp</span>
            <Input
              type="text"
              value={serviceFee > 0 ? serviceFee.toLocaleString("id-ID") : ""}
              onChange={(e) => handleNumberInput(e, setServiceFee)}
              className="pl-10 text-lg font-bold text-emerald-700"
              placeholder="0"
            />
          </div>
        </div>

        <Separator className="my-2" />

        {/* Total Tagihan */}
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-slate-700">Total Tagihan</span>
          <span className="text-xl font-extrabold text-emerald-600">
            {formatRupiah(grandTotal)}
          </span>
        </div>

        {/* Input Uang yang Diterima */}
        <div className="space-y-2 rounded-lg border border-blue-200 bg-blue-50 p-3">
          <Label className="text-blue-800">Uang yang Diterima (Bayar)</Label>
          <div className="relative">
             {/* FIX: Gunakan top-1/2 dan -translate-y-1/2 agar pas di tengah */}
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400">Rp</span>
            <Input
              type="text"
              value={amountPaid > 0 ? amountPaid.toLocaleString("id-ID") : ""}
              onChange={(e) => handleNumberInput(e, setAmountPaid)}
              className="border-blue-200 bg-white pl-10 font-bold text-blue-700 focus-visible:ring-blue-400"
              placeholder="0"
            />
          </div>
        </div>

        {/* Sisa Kurang Bayar */}
        <div className="mt-2 rounded-lg bg-slate-900 p-4 text-center text-white">
          <p className="text-xs font-light opacity-80">
            {remainingBalance > 0 ? "Sisa Kekurangan" : "Status Pembayaran"}
          </p>
          <p className="text-2xl font-bold tracking-wider">
            {remainingBalance > 0 ? formatRupiah(remainingBalance) : "LUNAS"}
          </p>
        </div>

      </CardContent>
    </Card>
  );
}
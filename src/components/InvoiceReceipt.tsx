"use client";

import { forwardRef } from "react";
import { CarFront } from "lucide-react";
import { VehicleData } from "@/components/VehicleCard";

interface InvoiceProps {
  customerName: string;
  transactionDate: string;
  vehicles: VehicleData[];
  billing: {
    totalTax: number;
    totalFine: number;
    serviceFee: number;
    grandTotal: number;
    amountPaid: number;
    remainingBalance: number;
  };
}

export const InvoiceReceipt = forwardRef<HTMLDivElement, InvoiceProps>(
  ({ customerName, transactionDate, vehicles, billing }, ref) => {
    
    const formatRupiah = (num: number) => {
      return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
      }).format(num);
    };

    // DEFINISI STYLE MANUAL (HEX CODE)
    // Kita hindari Tailwind untuk warna agar html2canvas tidak error "lab color"
    const styles = {
      wrapper: {
        position: "absolute" as const,
        top: 0,
        left: 0,
        zIndex: -50, // Taruh di belakang layar
      },
      container: {
        width: "400px",
        fontFamily: 'Courier New, monospace',
        backgroundColor: "#ffffff", // WAJIB HEX
        color: "#000000",           // WAJIB HEX
        padding: "24px",
      },
      header: {
        borderBottom: "2px solid #000000",
        paddingBottom: "16px",
        marginBottom: "24px",
        textAlign: "center" as const,
      },
      dashedBorder: {
        borderTop: "1px dashed #64748b", // Abu-abu
        paddingTop: "8px",
        marginTop: "16px",
        marginBottom: "16px",
      },
      solidBorder: {
        borderTop: "2px solid #000000",
        paddingTop: "8px",
        marginTop: "8px",
      },
      dottedBorder: {
        borderTop: "1px dotted #000000",
        marginTop: "8px",
        paddingTop: "8px",
      }
    };

    return (
      <div style={styles.wrapper}>
        <div ref={ref} style={styles.container}>
          
          {/* HEADER */}
          <div style={styles.header}>
            <div className="flex justify-center mb-2">
              {/* Paksa icon jadi hitam */}
              <CarFront size={40} color="#000000" />
            </div>
            <h1 className="text-2xl font-bold uppercase">JOY JASA DIGITAL</h1>
            <p className="text-xs">Solusi Cepat STNK & BPKB</p>
            <p className="text-xs mt-1">WA: 0812-8138-9543</p>
          </div>

          {/* INFO PELANGGAN */}
          <div className="mb-4 text-xs">
            <div className="flex justify-between">
              <span>Tanggal:</span>
              <span>{transactionDate}</span>
            </div>
            <div className="flex justify-between">
              <span>Pelanggan:</span>
              <span className="font-bold uppercase">{customerName}</span>
            </div>
          </div>

          {/* DAFTAR ITEM */}
          <div style={styles.dashedBorder}>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left">
                  <th className="pb-2">Ket</th>
                  <th className="pb-2 text-right">Biaya</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map((v, i) => (
                  <tr key={i}>
                    <td className="py-1">
                      <div className="font-bold">{v.nopol || "NO POLISI"}</div>
                      <div className="text-[10px]" style={{ color: "#64748b" }}>
                        Pajak {v.isTaxEst && "(Est)"} + Denda {v.isFineEst && "(Est)"}
                      </div>
                    </td>
                    <td className="py-1 text-right align-top">
                      {formatRupiah((v.tax || 0) + (v.fine || 0))}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td className="py-1 pt-2">Jasa Pengurusan</td>
                  <td className="py-1 pt-2 text-right">{formatRupiah(billing.serviceFee)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* TOTAL */}
          <div style={styles.solidBorder} className="text-sm">
            <div className="flex justify-between font-bold">
              <span>TOTAL TAGIHAN</span>
              <span>{formatRupiah(billing.grandTotal)}</span>
            </div>
            <div className="flex justify-between text-xs mt-1">
              <span>Pembayaran (Tunai/TF)</span>
              <span>{formatRupiah(billing.amountPaid)}</span>
            </div>
            
            <div style={styles.dottedBorder} className="flex justify-between font-bold text-lg">
              <span>SISA / KURANG</span>
              <span>{billing.remainingBalance <= 0 ? "LUNAS" : formatRupiah(billing.remainingBalance)}</span>
            </div>
          </div>

          {/* FOOTER */}
          <div className="mt-8 text-center text-[10px]" style={{ color: "#64748b" }}>
            <p>Terima kasih atas kepercayaan Anda.</p>
            <p>Harap simpan struk ini sebagai bukti.</p>
          </div>

        </div>
      </div>
    );
  }
);

InvoiceReceipt.displayName = "InvoiceReceipt";
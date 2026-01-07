"use client";

import { User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CustomerInfoProps {
  customerName: string;
  setCustomerName: (name: string) => void;
}

export function CustomerInfo({ customerName, setCustomerName }: CustomerInfoProps) {
  return (
    <Card className="border-l-4 border-l-blue-600 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg text-blue-900">
          <User className="h-5 w-5 text-blue-600" />
          Data Pelanggan
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-2">
          <Label htmlFor="customerName" className="text-slate-600">
            Nama Lengkap
          </Label>
          <Input
            id="customerName"
            placeholder="Contoh: Bpk. Hasan Joy"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="h-12 text-lg border-slate-300 focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
      </CardContent>
    </Card>
  );
}
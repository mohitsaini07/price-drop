"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ExportRow {
  product_name?: string;
  domain?: string;
  price: number;
  currency: string;
  checked_at: string;
}

interface ExportHistoryButtonProps {
  rows: ExportRow[];
  filename?: string;
}

function escapeCsv(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function ExportHistoryButton({
  rows,
  filename = "pricedrop-history.csv",
}: ExportHistoryButtonProps) {
  const handleExport = () => {
    if (rows.length === 0) return;

    const headers = ["Product", "Retailer", "Price", "Currency", "Checked At"];
    const lines = [
      headers.join(","),
      ...rows.map((r) =>
        [
          escapeCsv(r.product_name ?? "Product"),
          escapeCsv(r.domain ?? ""),
          String(r.price),
          escapeCsv(r.currency),
          escapeCsv(new Date(r.checked_at).toISOString()),
        ].join(",")
      ),
    ];

    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={rows.length === 0}
      onClick={handleExport}
    >
      <Download className="mr-1.5 h-3.5 w-3.5" />
      Export CSV
    </Button>
  );
}

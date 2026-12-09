import Link from "next/link";
import { LineChart } from "lucide-react";
import { getAllUserPriceHistory } from "@/lib/services/products";
import { formatPrice } from "@/lib/utils/price";
import { ExportHistoryButton } from "@/components/dashboard/ExportHistoryButton";

export default async function PriceHistoryPage() {
  const history = await getAllUserPriceHistory();
  const sorted = [...history].reverse();

  return (
    <div className="space-y-6 sm:px-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Price History
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Chronological ledger of verified price changes across all tracked products.
          </p>
        </div>
        <ExportHistoryButton rows={sorted} />
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center">
          <LineChart className="mx-auto h-8 w-8 text-muted-foreground/60" />
          <p className="mt-3 text-sm font-medium text-foreground">
            No price history recorded yet
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Add a product to begin recording verified price ticks.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-secondary/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Product</th>
                  <th className="px-5 py-3.5 font-medium">Retailer</th>
                  <th className="px-5 py-3.5 font-medium">Recorded Price</th>
                  <th className="px-5 py-3.5 font-medium">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sorted.map((entry) => (
                  <tr
                    key={entry.id}
                    className="transition-colors hover:bg-secondary/25"
                  >
                    <td className="max-w-xs truncate px-5 py-3.5 font-medium text-foreground">
                      <Link
                        href={`/dashboard/products/${entry.product_id}`}
                        className="hover:text-emerald-400 transition-colors"
                      >
                        {entry.product_name}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-muted-foreground">
                      {entry.domain}
                    </td>
                    <td className="px-5 py-3.5 font-mono font-semibold tabular-nums text-foreground">
                      {formatPrice(Number(entry.price), entry.currency)}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-muted-foreground">
                      {new Date(entry.checked_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

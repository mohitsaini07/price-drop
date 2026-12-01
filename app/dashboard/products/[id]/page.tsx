import { notFound } from "next/navigation";
import { getProductById } from "@/lib/services/products";
import { ProductDetailClient } from "@/components/dashboard/ProductDetailClient";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { product, history, logs, notifications } = await getProductById(id);

  if (!product) {
    notFound();
  }

  return (
    <ProductDetailClient
      product={product}
      history={history}
      logs={logs}
      notifications={notifications}
    />
  );
}

import { getUserProducts } from "@/lib/services/products";
import { ProductsManager } from "@/components/dashboard/ProductsManager";

export default async function ProductsPage() {
  const products = await getUserProducts();
  return <ProductsManager products={products} />;
}

"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardFooter, CardHeader } from "./ui/card";
import { Badge } from "./ui/badge";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Trash2,
  TrendingDown,
} from "lucide-react";
import { Button } from "./ui/button";
import Link from "next/link";
import PriceChart from "./PriceChart";

const ProductCard = ({ product }) => {
  const [showChart, setShowChart] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Remove this product from tracking?")) return;

    setDeleting(true);

    const result = await deleteProduct(product.id);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(result.message || "Product removed successfully!");
    }
    setDeleting(false);
  }
  
  return (
    <div>
      <Card className="border border-border bg-card p-8 transition-all hover:border-accent/50 hover:shadow-lg">
        <CardHeader className="pb-3">
          <div className="flex gap-4">
            {product.image_url && (
              <img
                src={product.image_url}
                alt={product.name}
                className="w-20 h-20 object-cover rounded-md border"
              />
            )}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 line-clamp-2 mb-2">
                {product.name}
              </h3>

              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-semibold tracking-tighter">
                  {product.currency} {product.current_price}
                </span>

                <Badge variant="secondary" className="gap-1">
                  <TrendingDown className="w-4 h-4" />
                  Tracking
                </Badge>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="default"
              size="sm"
              onClick={() => setShowChart(!showChart)}
              className="gap-1 bg-green-50 hover:bg-green-50 text-black"
            >
              {showChart ? (
                <>
                  Hide Chart
                  <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  Show Chart
                  <ChevronDown className="w-4 h-4" />
                </>
              )}
            </Button>

            <Button variant="default" size="sm" asChild className="gap-1 bg-green-50 hover:bg-green-50 text-black">
              <Link
                href={product.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="w-4 h-4" />
                View Product
              </Link>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              className="text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-50 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
        {showChart && (
          <CardFooter className="pt-0">
            <PriceChart productId={product.id} />
          </CardFooter>
        )}
      </Card>
    </div>
  );
};

export default ProductCard;

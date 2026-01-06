"use client";

import { useState } from "react";
import { addProduct } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import {toast} from "sonner"
import AuthModal from "@/components/AuthModal";

export function HeroSection({user}) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const handleSubmit = async (e) => { 
    e.preventDefault();

    if (!user) {
      setShowAuthModal(true);
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("url", url);

    const result = await addProduct(formData);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(result.message || "Product tracked successfully!");
      setUrl("");
    }

    setLoading(false);
  };
  return (
    <section className="relative overflow-hidden py-20 md:py-32">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-accent/10 blur-[120px]" />
      </div>

      <div className="container">
        <div className="mx-auto max-w-4xl text-center">
          {/* Badge */}
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-1.5 text-sm font-medium">
            <Sparkles className="h-4 w-4 text-accent" />
            <span className="text-balance">
              Trusted by over 100,000 smart shoppers
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-balance md:text-6xl lg:text-7xl">
            Find the best deals{" "}
            <span className="relative inline-block text-accent">
              instantly
              <svg
                className="absolute left-0 -bottom-2 w-full"  
                viewBox="0 0 200 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="none"
              >
                <path
                  d="M2 12C45 8 105 6 198 10"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M5 16C50 13 110 11 195 15"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              </svg>
            </span>
          </h1>

          {/* Subheading */}
          <p className="mb-12 text-sm text-muted-foreground text-balance md:text-lg lg:text-xl">
            Paste any product link and discover the lowest prices across all
            major retailers. Save time, save money.
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="mx-auto mb-6 max-w-2xl">
            <div className="relative">
              <Input
                type="url"
                placeholder="Paste product link here (Amazon, eBay, Walmart, etc.)"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="h-14 pr-32 text-base placeholder:text-muted-foreground/60"
                required
                disabled={loading}
              />
              <Button
                size="lg"
                type="submit"
                disabled={loading}
                className="absolute right-1.5 top-1.5 h-11 bg-primary hover:bg-primary/90 cursor-pointer"
              >
                {loading ? (
                  <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> 
                  </>
                ) : (
                  "Track Price"
                )}
                {/* <ArrowRight className="ml-2 h-4 w-4" /> */}
              </Button>
            </div>
          </form>

          {/* Trust indicators */}
          <p className="text-sm text-muted-foreground">
            {"No signup required • Free forever • Compare 50+ retailers"}
          </p>

          <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
        </div>
      </div>
    </section>
  );
}

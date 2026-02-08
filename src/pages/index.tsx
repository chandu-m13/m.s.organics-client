import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
// shadcn/ui components (assume they're available in the project)
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/ui/landing-page/nav-bar";
import TopStrip from "@/components/ui/landing-page/top-stripper";
import Hero from "@/components/ui/landing-page/Hero";
import Benefits from "@/components/ui/landing-page/Benefits";
import ProductsGrid from "@/components/ui/landing-page/ProductsGrid";
import Certifications from "@/components/ui/landing-page/Ceritfications";
import { type Product } from "../interfaces/Product";
import FAQ from "@/components/ui/landing-page/Faq";
import Footer from "@/components/ui/landing-page/Footer";
import BlogPreview from "@/components/ui/landing-page/BlogPreview";
import ContactPage from "@/components/ui/landing-page/ContactPage";
import CTA from "@/components/ui/landing-page/Cta";
// Icons (lucide-react assumed)

// Single-file multi-section app (Landing + Contact) ready to drop into your React+TS+Tailwind+shadcn project.
// Replace placeholder images and shadcn component imports as needed in your codebase.


const SAMPLE_PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "Garden Boost Mix",
    price: "₹299",
    short: "Small-batch compost for potted plants",
    image: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=1200&q=80",
    desc:
      "Fine-textured vermicompost tailored for pots and small beds. Rich in nutrients and micro-organisms that aid root development.",
  },
  {
    id: "p2",
    name: "Premium Worm Gold",
    price: "₹399",
    short: "Field-grade compost for lawns & gardens",
    image: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=1200&q=80&auto=format&fit=crop",
    desc:
      "Slow-release nutrient profile — perfect for vegetable beds and flower gardens. Improves water retention and soil structure.",
  },
  {
    id: "p3",
    name: "Organic Plant Elixir",
    price: "₹349",
    short: "Premium blend for flowering plants",
    image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&q=80",
    desc:
      "Boost flowering and fruiting with this carefully balanced vermicompost. Gentle, odour-controlled, and high-performing.",
  },
];

export default function MSOrganicsApp(): React.ReactElement {
  const [route, setRoute] = useState<"home" | "contact" | "products">("home");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 400);
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // close mobile menu when route changes
    setMobileMenu(false);
    // scroll to top on route change
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [route]);

  return (
    <div className="min-h-screen font-sans bg-[#FAF7F0] text-gray-900">
      <TopStrip />
      <Navbar
        onNav={(r: any) => setRoute(r)}
        active={route}
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
      />

      <main>
        <>
          <div id="home">
            <Hero onShop={() => setRoute("products")} />
            <section className="container mx-auto px-6 py-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <Benefits />
              </motion.div>
            </section>

            <section className="py-12 bg-green-50">
              <div id="products" className="container mx-auto px-6">
                <ProductsGrid
                  products={SAMPLE_PRODUCTS}
                  onQuickView={(p: any) => setSelectedProduct(p)}
                />
              </div>
            </section>

            <section className="container mx-auto px-6 py-12">
              <Certifications />
            </section>

            <section className="container mx-auto px-6 py-12">
              <FAQ />
            </section>

            <section className="container mx-auto px-6 py-12">
              <BlogPreview />
            </section>

            <CTA onContact={() => setRoute("contact")} />
          </div>
        </>

        <div id="contact" className="container mx-auto px-6 py-12">
          <ContactPage />
        </div>
      </main>

      <Footer onNav={(r: string) => setRoute(r as any)} />

      {showTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          title="Back to top"
          className="fixed right-6 bottom-6 z-50 rounded-full p-3 bg-green-700 text-white shadow-lg"
        >
          ↑
        </button>
      )}

      {/* Quick view dialog */}
      {selectedProduct && (
        <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
          <DialogTrigger />
          <DialogContent className="max-w-2xl">
            <div className="flex flex-col md:flex-row gap-6">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="w-full md:w-1/2 rounded-xl object-cover h-64"
              />
              <div className="flex-1">
                <h3 className="text-2xl font-semibold">{selectedProduct.name}</h3>
                <p className="text-green-700 font-bold mt-2">{selectedProduct.price}</p>
                <p className="mt-4 text-gray-700">{selectedProduct.desc}</p>
                <div className="mt-6 flex gap-3">
                  <Button className="bg-green-700 hover:bg-green-800 text-white">Add to cart</Button>
                  <Button variant="ghost">View details</Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
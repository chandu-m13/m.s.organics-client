import { motion } from "framer-motion";
import { type Product } from "../../../interfaces/Product";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export default function ProductsGrid({ products, onQuickView }: any) {

  return (
    <div>
      <h2 className="text-3xl font-serif font-bold text-center mb-8">Our Bestsellers</h2>
      <div className="grid md:grid-cols-3 gap-6">
        {products.map((p: Product) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl shadow overflow-hidden flex flex-col"
          >
            <div className="relative group">
              <div className="h-48 overflow-hidden">
                <img
                  src={p.image}
                  alt={p.name}
                  className="w-full h-full object-cover transform transition-transform group-hover:scale-105"
                />
              </div>
              <div className="absolute right-3 top-3">
                <Badge>Best</Badge>
              </div>
            </div>

            <div className="p-6 flex flex-col flex-grow">
              <h3 className="text-lg font-semibold">{p.name}</h3>
              <p className="text-sm text-gray-600 mt-2">{p.short}</p>
              <div className="mt-4 flex items-center justify-between">
                <div className="text-green-700 font-bold">{p.price}</div>
                <div className="flex items-center gap-2">
                  <Link
                    to="/customer/products"
                  >
                    <Button
                      className="bg-green-700 hover:bg-green-800 text-white"
                    >Buy Now</Button>
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

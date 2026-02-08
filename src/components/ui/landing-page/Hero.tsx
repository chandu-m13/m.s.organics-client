import { motion } from "framer-motion";
import { Leaf, Star } from "lucide-react";
import { Button } from "../../ui/button";


export default function Hero({ onShop }: { onShop: () => void }) {
  return (
    <section className="relative bg-gradient-to-r from-green-700 to-green-600 text-white">
      <div className="container mx-auto px-6 py-20 grid md:grid-cols-2 gap-8 items-center">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
        >
          <h1 className="text-4xl md:text-6xl font-serif font-bold leading-tight">M.S Organics</h1>
          <p className="mt-4 text-lg max-w-md">
            Premium, eco-friendly vermicompost for healthier plants and a greener planet. Turning waste into nature's gold.
          </p>
          <div className="mt-6 flex gap-4">
            <Button onClick={onShop} className="bg-yellow-400 text-black">Shop Now</Button>
            <Button variant="ghost">Learn More</Button>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Leaf /> <span className="text-sm">100% Organic</span>
            </div>
            <div className="flex items-center gap-2">
              <Star /> <span className="text-sm">Premium Quality</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="flex justify-center md:justify-end"
        >
          <div className="max-w-md rounded-3xl overflow-hidden shadow-2xl transform hover:scale-105 transition-transform">
            <img
              src="https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=1200&q=80"
              // src="https://images.unsplash.com/photos/a-hand-holding-a-potted-plant-PKQHPDetrtc"
              alt="vermicompost bag"
              className="w-full h-72 object-cover"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
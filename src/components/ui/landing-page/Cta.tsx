import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";


export default function CTA({ onContact }: any) {
    return (
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="py-12"
      >
        <div className="container mx-auto px-6 bg-green-700 rounded-2xl text-white p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-serif font-bold">Ready to make your garden thrive?</h3>
            <p className="mt-2 text-sm">Contact us for bulk orders, retail packs, and gardening consultations.</p>
          </div>
          <div className="flex gap-4">
            <Button className="bg-yellow-400 text-black" onClick={onContact}>Contact Us</Button>
            <Button variant="ghost" className="text-white">Shop Now</Button>
          </div>
        </div>
      </motion.section>
    );
  }
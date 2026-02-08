import { motion } from "framer-motion";
import { Star, Truck, Leaf } from "lucide-react";

export default function Benefits() {
    return (
      <div className="grid md:grid-cols-3 gap-6">
        <motion.div whileHover={{ y: -6 }} className="p-6 bg-white rounded-2xl shadow">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-green-50">
              <Leaf className="text-green-700" />
            </div>
            <div>
              <h3 className="font-semibold">100% Organic</h3>
              <p className="text-sm text-gray-600">No chemicals, just natural goodness.</p>
            </div>
          </div>
        </motion.div>
  
        <motion.div whileHover={{ y: -6 }} className="p-6 bg-white rounded-2xl shadow">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-green-50">
              <Star className="text-green-700" />
            </div>
            <div>
              <h3 className="font-semibold">Premium Quality</h3>
              <p className="text-sm text-gray-600">Tested and trusted — rich nutrient profile.</p>
            </div>
          </div>
        </motion.div>
  
        <motion.div whileHover={{ y: -6 }} className="p-6 bg-white rounded-2xl shadow">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-green-50">
              <Truck className="text-green-700" />
            </div>
            <div>
              <h3 className="font-semibold">Fast Delivery</h3>
              <p className="text-sm text-gray-600">Quick dispatch and safe packaging.</p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }
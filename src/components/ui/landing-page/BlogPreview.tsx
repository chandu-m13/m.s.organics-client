import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";


export default function BlogPreview() {


    const blogs = [
      { title: "5 Benefits of Using Vermicompost", excerpt: "Why vermicompost helps your garden thrive..." },
      { title: "How to Improve Soil Health Naturally", excerpt: "Simple steps to transform soil structure..." },
      { title: "Organic Farming Trends in 2025", excerpt: "What’s changing in the sustainable farming world..." },
    ];
  
    return (
      <div>
        <h3 className="text-2xl font-semibold mb-6">From the Blog</h3>
        <div className="grid md:grid-cols-3 gap-6">
          {blogs.map((b, i) => (
            <motion.div key={i} whileHover={{ scale: 1.02 }} className="bg-white rounded-2xl shadow p-6">
              <div className="h-40 bg-gray-100 rounded-md mb-4 flex items-center justify-center">Image</div>
              <h4 className="font-semibold">{b.title}</h4>
              <p className="text-sm text-gray-600 mt-2">{b.excerpt}</p>
              <Button variant="link" className="mt-4">Read more</Button>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

import { motion } from 'framer-motion'
import { MapPin, Phone, Mail } from 'lucide-react'

export default function ContactSection() {
  return (
    <section
      id="contact"
      className="bg-gradient-to-b from-green-50 to-green-100 py-20 relative"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold text-green-800">Contact Us</h2>
          <p className="mt-4 text-lg text-gray-700 max-w-2xl mx-auto">
            Have a question or feedback? We’d love to hear from you! Reach out using the details
            below or drop us a message.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Contact Details */}
          <div className="bg-white rounded-lg shadow-lg p-8 space-y-6">
            <div className="flex items-center space-x-4">
              <MapPin className="text-green-600 w-6 h-6" />
              <span className="text-gray-700 font-medium">123 Organic Street, Green City, Earth</span>
            </div>
            <div className="flex items-center space-x-4">
              <Phone className="text-green-600 w-6 h-6" />
              <span className="text-gray-700 font-medium">+1 (234) 567-890</span>
            </div>
            <div className="flex items-center space-x-4">
              <Mail className="text-green-600 w-6 h-6" />
              <span className="text-gray-700 font-medium">contact@msorganics.com</span>
            </div>
          </div>

          {/* Contact Form */}
          <form className="bg-white rounded-lg shadow-lg p-8 space-y-6">
            <input
              type="text"
              placeholder="Your Name"
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
            <input
              type="email"
              placeholder="Your Email"
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
            <textarea
              placeholder="Your Message"
              rows={5}
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-400"
            ></textarea>
            <button
              type="submit"
              className="bg-green-600 text-white py-3 px-6 rounded-lg hover:bg-green-700 transition"
            >
              Send Message
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}

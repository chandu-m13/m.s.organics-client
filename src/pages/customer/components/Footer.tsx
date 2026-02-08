import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Youtube, MapPin, Phone, Mail, Clock } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-green-700 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="inline-flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">MS</span>
              </div>
              <span className="font-bold text-xl">M.S Organics</span>
            </Link>
            <p className="text-green-200 mb-4 max-w-md">
              Leading provider of premium organic vermi compost and eco-friendly farming solutions.
              We're committed to sustainable agriculture and helping farmers grow healthier crops naturally.
            </p>
            <div className="flex space-x-4">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-300 hover:text-white transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-300 hover:text-white transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-300 hover:text-white transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-300 hover:text-white transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/customer/products" className="text-white/90 hover:text-white transition-colors block font-medium" style={{ color: 'rgba(255,255,255,0.9)', textDecoration: 'none' }}>
                  Our Products
                </Link>
              </li>
              <li>
                <Link to="/customer/cart" className="text-white/90 hover:text-white transition-colors block font-medium" style={{ color: 'rgba(255,255,255,0.9)', textDecoration: 'none' }}>
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/" className="text-white/90 hover:text-white transition-colors block font-medium" style={{ color: 'rgba(255,255,255,0.9)', textDecoration: 'none' }}>
                  Home
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Contact Info</h3>
            <div className="space-y-3 text-green-300">
              <div className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span className="text-sm">
                  Hyderabad, Telangana<br />
                  India
                </span>
              </div>
              <a
                href="tel:+919876543210"
                className="flex items-center space-x-2 hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm">+91 98765 43210</span>
              </a>
              <a
                href="mailto:info@msorganics.com"
                className="flex items-center space-x-2 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm">info@msorganics.com</span>
              </a>
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm">Mon-Sat: 9AM-6PM</span>
              </div>
            </div>
          </div>
        </div>

        {/* Certifications */}
        <div className="border-t border-green-600 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-6 mb-4 md:mb-0">
              <div className="text-center">
                <div className="text-2xl mb-1">🌿</div>
                <span className="text-xs text-green-300">100% Organic</span>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-1">♻️</div>
                <span className="text-xs text-green-300">Eco-Friendly</span>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-1">🏆</div>
                <span className="text-xs text-green-300">Quality Certified</span>
              </div>
            </div>

            <div className="text-sm text-green-300">
              © {currentYear} M.S Organics. All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

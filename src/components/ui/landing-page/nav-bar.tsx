import { useEffect, useState } from "react";
import { Button } from '@/components/ui/button';
import { Menu, X } from "lucide-react";
import { Link as ScrollLink } from "react-scroll";
import { Link } from "react-router-dom";


export default function Navbar({ onNav, active, mobileMenu, setMobileMenu }: any) {
    const [scrolled, setScrolled] = useState(false);
    useEffect(() => {
      const onScroll = () => setScrolled(window.scrollY > 20);
      window.addEventListener("scroll", onScroll);
      return () => window.removeEventListener("scroll", onScroll);
    }, []);
  
    return (
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled ? "backdrop-blur bg-white/70 shadow" : ""
        }`}
      >
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="rounded-md p-2 bg-green-700 text-white shadow">MS</div>
            <div>
              <div className="font-serif text-xl font-bold">M.S Organics</div>
              <div className="text-xs text-gray-600">Turning waste into nature's gold</div>
            </div>
          </div>
  
          <nav className="hidden md:flex items-center gap-6">
          <div className="space-x-6">
          {[{section:'home', label:'Home'}, {section: 'products',label:'Products'}, {section:'contact', label:'Contact Us'}].map((navLink) => (
            <ScrollLink
              key={navLink.section}
              to={navLink.section}
              smooth={true}
              duration={500}
              offset={-70} // so header doesn’t hide top content
            >
              <span className="cursor-pointer text-gray-700 hover:text-green-600 capitalize">{navLink.label}</span>
            </ScrollLink>
          ))}
        </div>
            <Link
              to="/products"
              className="primary bg-yellow-400 text-black hover:bg-blue-700 hover:text-white px-4 py-2 rounded-md font-medium cursor-pointer"
            >
              Shop Now
            </Link>
          </nav>
  
          <div className="md:hidden">
            <button onClick={() => setMobileMenu(!mobileMenu)} className="p-2">
              {mobileMenu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
  
        {mobileMenu && (
          <div className="space-x-6">
          {[{section: 'home', label: 'Home'},{ section:'products', label: 'Products'}, { section:'contact',label:'Contact Us'}].map((navLink) => (
            <ScrollLink
              key={navLink.section}
              duration={500}
              offset={-70}
              to={navLink.section}
            >
              <span className="cursor-pointer text-gray-700 hover:text-green-600 capitalize">{navLink.label}</span>
            </ScrollLink>
          ))}
        </div>
        )}
      </header>
    );
  }
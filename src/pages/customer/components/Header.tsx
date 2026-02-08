import { Link, useLocation } from 'react-router-dom';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { useAppSelector } from '../../../store/hooks';

export default function Header() {
  const location = useLocation();
  const cartItems = useAppSelector(state => state.cart.items);

  const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <header className="bg-green-50/80 backdrop-blur-sm border-b border-green-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-4">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">MS</span>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-green-800 text-lg">M.S Organics</span>
                <span className="text-xs text-green-600 -mt-1">Organic Compost Solutions</span>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              to="/customer/products"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/customer/products')
                  ? 'bg-green-100 text-green-800'
                  : 'text-green-700 hover:bg-green-100 hover:text-green-800'
                }`}
            >
              Products
            </Link>
            <Link
              to="/customer/cart"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/customer/cart')
                  ? 'bg-green-100 text-green-800'
                  : 'text-green-700 hover:bg-green-100 hover:text-green-800'
                }`}
            >
              Cart
            </Link>
            <Link
              to="/"
              className="px-3 py-2 rounded-md text-sm font-medium text-green-700 hover:bg-green-100 hover:text-green-800 transition-colors"
            >
              Home
            </Link>
          </nav>

          {/* Cart Badge and User Actions */}
          <div className="flex items-center space-x-4">
            <Link to="/customer/cart" className="relative">
              <Button variant="outline" size="sm" className="border-green-300 text-green-700 hover:bg-green-100">
                🛒 Cart
                {totalItems > 0 && (
                  <Badge variant="secondary" className="ml-2 bg-green-600 text-white text-xs">
                    {totalItems}
                  </Badge>
                )}
              </Button>
            </Link>

            <div className="hidden sm:flex items-center space-x-2 text-sm text-green-700">
              <span>🌱</span>
              <span>100% Organic</span>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden pb-4">
          <div className="flex space-x-4">
            <Link
              to="/customer/products"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/customer/products')
                  ? 'bg-green-100 text-green-800'
                  : 'text-green-700 hover:bg-green-100'
                }`}
            >
              Products
            </Link>
            <Link
              to="/customer/cart"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/customer/cart')
                  ? 'bg-green-100 text-green-800'
                  : 'text-green-700 hover:bg-green-100'
                }`}
            >
              Cart
            </Link>
            <Link
              to="/"
              className="px-3 py-2 rounded-md text-sm font-medium text-green-700 hover:bg-green-100 transition-colors"
            >
              Home
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

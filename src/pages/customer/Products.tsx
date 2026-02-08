
// ProductsSection.tsx
import { motion } from 'framer-motion'
import { ShoppingCart, Plus, Minus } from 'lucide-react'
import { Toaster, toast } from 'react-hot-toast'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { addToCart, updateQuantity } from '../../store/slices/cartSlice'
import type { Product } from '../../store/slices/cartSlice'

export default function ProductsSection() {
  const dispatch = useAppDispatch()
  const cartItems = useAppSelector(state => state.cart.items)

  const products: Product[] = [
    {
      id: 1,
      name: 'Premium Vermi Compost',
      description: 'High-quality organic vermi compost for healthy plant growth.',
      price: 299,
      image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 2,
      name: 'Organic Potting Mix',
      description: 'Nutrient-rich potting mix with vermi compost blend.',
      price: 199,
      image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 3,
      name: 'Vermi Compost Tea',
      description: 'Liquid fertilizer made from premium vermi compost.',
      price: 149,
      image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 4,
      name: 'Garden Soil Enhancer',
      description: 'Soil conditioner with vermi compost for better drainage.',
      price: 249,
      image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 5,
      name: 'Seedling Starter Mix',
      description: 'Perfect blend for starting seeds and young plants.',
      price: 179,
      image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 6,
      name: 'Organic Mulch',
      description: 'Natural mulch with vermi compost for moisture retention.',
      price: 129,
      image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80'
    }
  ]

  const handleAddToCart = (product: Product) => {
    dispatch(addToCart(product))
    toast.success('Added to cart successfully!', { position: 'top-right', duration: 3000 })
  }

  const handleUpdateQuantity = (productId: number, newQuantity: number) => {
    dispatch(updateQuantity({ id: productId, quantity: newQuantity }))
  }

  const getCartQuantity = (productId: number) => {
    const cartItem = cartItems.find(item => item.product.id === productId)
    return cartItem ? cartItem.quantity : 0
  }

  return (
    <section id="products" className="bg-gradient-to-b from-white to-green-50 py-20">
      <Toaster position="top-center" reverseOrder={false} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-4xl font-bold text-center text-green-700 mb-12"
        >
          Our Products
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product) => {
            const quantity = getCartQuantity(product.id)
            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="bg-white rounded-lg shadow-lg overflow-hidden"
              >
                <img src={product.image} alt={product.name} className="w-full h-48 object-cover" />
                <div className="p-6 space-y-3">
                  <h3 className="text-lg font-semibold text-gray-800">{product.name}</h3>
                  <p className="text-gray-600 text-sm">{product.description}</p>
                  <p className="text-green-600 font-bold">₹{product.price}</p>

                  {quantity === 0 ? (
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="w-full flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-all duration-200"
                    >
                      <ShoppingCart size={18} /> Add to Cart
                    </button>
                  ) : (
                    <div className="flex items-center justify-center gap-3">
                      <button
                        onClick={() => handleUpdateQuantity(product.id, quantity - 1)}
                        className="flex items-center justify-center w-8 h-8 bg-green-50 text-green-700 rounded-full hover:bg-green-100 transition-all duration-200"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="text-lg font-semibold text-green-700 px-4">
                        {quantity}
                      </span>
                      <button
                        onClick={() => handleUpdateQuantity(product.id, quantity + 1)}
                        className="flex items-center justify-center w-8 h-8 bg-green-600 text-white rounded-full hover:bg-green-700 transition"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
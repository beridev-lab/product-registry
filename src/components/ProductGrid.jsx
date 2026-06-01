import { motion, AnimatePresence } from 'framer-motion'
import ProductCard from './ProductCard'
import './ProductGrid.css'

export default function ProductGrid({ products, onSelect, catalogLoaded }) {
  if (products.length === 0) {
    return (
      <motion.div
        className="empty-state"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <span className="empty-icon">🔍</span>
        {catalogLoaded ? (
          <>
            <p className="empty-title">No products found</p>
            <p className="empty-sub">Try a different search term or category</p>
          </>
        ) : (
          <>
            <p className="empty-title">No catalog loaded</p>
            <p className="empty-sub">Upload an Excel or CSV file using the Import button above</p>
          </>
        )}
      </motion.div>
    )
  }

  return (
    <motion.div className="product-grid" layout>
      <AnimatePresence mode="popLayout">
        {products.map((product, i) => (
          <ProductCard
            key={product.id}
            product={product}
            index={i}
            onClick={onSelect}
          />
        ))}
      </AnimatePresence>
    </motion.div>
  )
}

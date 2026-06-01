import { useState } from 'react'
import { motion } from 'framer-motion'
import { useImageMap } from '../contexts/ImageContext'
import { resolveImage } from '../utils/imageMapper'
import './ProductCard.css'

const PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%23F0F0F0'/%3E%3Ctext x='50%25' y='50%25' fill='%23A6A6A6' font-size='40' text-anchor='middle' dominant-baseline='middle'%3E📦%3C/text%3E%3C/svg%3E"

export default function ProductCard({ product, onClick, index }) {
  const imageMap = useImageMap()
  const [imgError, setImgError] = useState(false)

  const resolved = resolveImage(product.image, imageMap)
  const imageSrc = imgError || !resolved ? PLACEHOLDER : resolved

  // Reset error state when image source changes (new folder loaded)
  const handleError = () => setImgError(true)

  return (
    <motion.div
      className="product-card"
      layout
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.4) }}
      whileHover={{ y: -6, scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onClick(product)}
    >
      <div className="card-image-wrap">
        <img
          className="card-image"
          src={imageSrc}
          alt={product.name}
          onError={handleError}
        />
        {!resolved && !imgError && (
          <div className="card-no-image-badge" title="No image loaded for this product">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
              <rect x="1" y="1" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M1 11l4-4 3 3 2-2 5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="5.5" cy="5.5" r="1.5" fill="currentColor"/>
            </svg>
          </div>
        )}
        {product.category && (
          <span className="card-category">{product.category}</span>
        )}
      </div>

      <div className="card-body">
        <p className="card-name">{product.name}</p>

        {product.id && (
          <p className="card-sku">ID: {product.id}</p>
        )}

        <div className="card-footer">
          {product.price ? (
            <span className="card-price">{formatPrice(product.price)}</span>
          ) : (
            <span />
          )}
          <motion.span className="card-view-btn" whileHover={{ x: 3 }}>
            View →
          </motion.span>
        </div>
      </div>
    </motion.div>
  )
}

function formatPrice(value) {
  const num = parseFloat(String(value).replace(/[^0-9.]/g, ''))
  if (isNaN(num)) return value
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num)
}

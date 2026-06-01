import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useImageMap } from '../contexts/ImageContext'
import { resolveImage } from '../utils/imageMapper'
import './ProductModal.css'

const PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23E8E8E8'/%3E%3Ctext x='50%25' y='50%25' fill='%23A6A6A6' font-size='80' text-anchor='middle' dominant-baseline='middle'%3E📦%3C/text%3E%3C/svg%3E"

export default function ProductModal({ product, onClose }) {
  const imageMap = useImageMap()
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  if (!product) return null
  const resolved = resolveImage(product.image, imageMap)
  const imageSrc = imgError || !resolved ? PLACEHOLDER : resolved

  return (
    <AnimatePresence>
      <motion.div
        className="modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="modal-window"
          initial={{ opacity: 0, scale: 0.88, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.88, y: 30 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
        >
          <button className="modal-close" onClick={onClose} aria-label="Close">×</button>

          <div className="modal-content">
            <div className="modal-image-col">
              <div className="modal-image-wrap">
                <img
                  className="modal-image"
                  src={imageSrc}
                  alt={product.name}
                  onError={() => setImgError(true)}
                  key={resolved}
                />
                {product.category && (
                  <span className="modal-category">{product.category}</span>
                )}
              </div>
            </div>

            <div className="modal-info-col">
              {(product.superCategory || product.category) && (
                <nav className="modal-breadcrumb">
                  {product.superCategory && (
                    <span className="breadcrumb-segment">{product.superCategory}</span>
                  )}
                  {product.superCategory && product.category && (
                    <span className="breadcrumb-sep">›</span>
                  )}
                  {product.category && (
                    <span className="breadcrumb-segment">{product.category}</span>
                  )}
                  <span className="breadcrumb-sep">›</span>
                  <span className="breadcrumb-current">{product.name}</span>
                </nav>
              )}

              {product.brand && (
                <p className="modal-brand">{product.brand}</p>
              )}
              <h2 className="modal-name">{product.name}</h2>

              {product.price && (
                <p className="modal-price">{formatPrice(product.price)}</p>
              )}

              {product.description && (
                <p className="modal-description">{product.description}</p>
              )}

              <div className="modal-meta">
                {product.sku && (
                  <div className="meta-item">
                    <span className="meta-label">SKU</span>
                    <span className="meta-value">{product.sku}</span>
                  </div>
                )}
                {Object.entries(product.extra || {}).map(([key, val]) => (
                  <div key={key} className="meta-item">
                    <span className="meta-label">{key}</span>
                    <span className="meta-value">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

function formatPrice(value) {
  const num = parseFloat(String(value).replace(/[^0-9.]/g, ''))
  if (isNaN(num)) return value
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num)
}

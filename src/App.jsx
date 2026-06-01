import { useState, useMemo, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Header from './components/Header'
import NavBar from './components/NavBar'
import ProductGrid from './components/ProductGrid'
import ProductModal from './components/ProductModal'
import { ImageContext } from './contexts/ImageContext'
import { products as staticProducts } from './data/products'
import './App.css'

const DEFAULT_FILTERS = { superCategory: 'All', category: 'All', nameQuery: '' }

export default function App() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [selectedProduct, setSelectedProduct] = useState(null)

  const handleFilterChange = useCallback((patch) => {
    setFilters(prev => ({ ...prev, ...patch }))
  }, [])

  const filtered = useMemo(() => {
    const { superCategory, category, nameQuery } = filters
    const q = nameQuery.toLowerCase().trim()
    return staticProducts.filter(p => {
      if (superCategory && superCategory !== 'All' && p.superCategory !== superCategory) return false
      if (category && category !== 'All' && p.category !== category) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.id?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.superCategory?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
      )
    })
  }, [filters])

  return (
    <ImageContext.Provider value={new Map()}>
      <div className="app-shell">
        <Header
          products={staticProducts}
          filters={filters}
          onFilterChange={handleFilterChange}
        />

        <NavBar
          products={staticProducts}
          filters={filters}
          onFilterChange={handleFilterChange}
        />

        <ProductGrid
          products={filtered}
          onSelect={setSelectedProduct}
          catalogLoaded={true}
        />

        <AnimatePresence>
          {selectedProduct && (
            <ProductModal
              product={selectedProduct}
              onClose={() => setSelectedProduct(null)}
            />
          )}
        </AnimatePresence>
      </div>
    </ImageContext.Provider>
  )
}

import { useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './SearchBar.css'

export default function SearchBar({ query, setQuery }) {
  const inputRef = useRef()

  return (
    <motion.div
      className="search-wrap"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.1 }}
    >
      <div className="search-icon">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </div>

      <input
        ref={inputRef}
        className="search-input"
        type="text"
        placeholder="Search products, SKU, category..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <AnimatePresence>
        {query && (
          <motion.button
            className="search-clear"
            onClick={() => { setQuery(''); inputRef.current.focus() }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            whileTap={{ scale: 0.8 }}
          >
            ×
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

import { useState, useRef, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './Header.css'

export default function Header({ products, filters, onFilterChange }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const wrapRef = useRef()
  const inputRef = useRef()

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Push nameQuery to the grid filter
  useEffect(() => {
    onFilterChange({ nameQuery: query.trim() })
  }, [query])

  // All super-categories (shown when search is empty)
  const allSuperCats = useMemo(() => (
    [...new Set(products.map(p => p.superCategory).filter(Boolean))].sort().map(sc => ({
      label: sc,
      count: products.filter(p => p.superCategory === sc).length,
    }))
  ), [products])

  // Filtered results (shown when query has text)
  const results = useMemo(() => {
    if (!query.trim()) return null
    const q = query.toLowerCase()

    const superCats = allSuperCats.filter(sc => sc.label.toLowerCase().includes(q))

    const cats = [...new Set(products.map(p => p.category).filter(Boolean))]
      .filter(c => c.toLowerCase().includes(q))
      .map(cat => ({
        label: cat,
        superCat: products.find(p => p.category === cat)?.superCategory || '',
        count: products.filter(p => p.category === cat).length,
      }))

    const names = products
      .filter(p => p.name.toLowerCase().includes(q))
      .slice(0, 12)

    return { superCats, cats, names }
  }, [query, products, allSuperCats])

  const handleSelectSuperCat = (sc) => {
    onFilterChange({ superCategory: sc, category: 'All', nameQuery: '' })
    setQuery('')
    setOpen(false)
  }

  const handleSelectCat = (cat) => {
    onFilterChange({ category: cat, nameQuery: '' })
    setQuery('')
    setOpen(false)
  }

  const handleSelectName = (product) => {
    onFilterChange({ superCategory: 'All', category: 'All', nameQuery: product.name })
    setQuery(product.name)
    setOpen(false)
  }

  const clearSearch = () => {
    setQuery('')
    onFilterChange({ nameQuery: '' })
    inputRef.current?.focus()
  }

  const hasResults = results && (results.superCats.length || results.cats.length || results.names.length)

  return (
    <div className="header-shell">
      <header className="app-header">
        <div className="header-inner">
          {/* Brand */}
          <div className="header-brand">
            <div className="brand-logo">PR</div>
            <p className="brand-name">Product Registry</p>
          </div>

          {/* Search */}
          <div className="search-outer" ref={wrapRef}>
            <div className={`search-box ${open ? 'focused' : ''}`}>
              <svg className="search-icon" width="15" height="15" viewBox="0 0 16 16" fill="none">
                <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" strokeWidth="1.5" />
                <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <input
                ref={inputRef}
                className="search-input"
                type="text"
                placeholder="Search by name, category, ID…"
                value={query}
                onChange={e => { setQuery(e.target.value); setOpen(true) }}
                onFocus={() => setOpen(true)}
              />
              <AnimatePresence>
                {query && (
                  <motion.button
                    className="search-clear"
                    onClick={clearSearch}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                  >×</motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Search result dropdown */}
            <AnimatePresence>
              {open && (
                <motion.div
                  className="search-dropdown"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.15 }}
                >
                  {/* Empty query: list all super-categories */}
                  {!query.trim() && (
                    <div className="search-section">
                      <p className="search-section-label">Browse by Super-Category</p>
                      {allSuperCats.map(sc => (
                        <button
                          key={sc.label}
                          className="search-result-item"
                          onClick={() => handleSelectSuperCat(sc.label)}
                        >
                          <span className="sri-icon sri-supercat">SC</span>
                          <span className="sri-label">{sc.label}</span>
                          <span className="sri-count">{sc.count} products</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Active query: filtered results */}
                  {query.trim() && (
                    <>
                      {!hasResults && (
                        <p className="search-empty">No results for "{query}"</p>
                      )}

                      {results?.superCats.length > 0 && (
                        <div className="search-section">
                          <p className="search-section-label">Super-Category</p>
                          {results.superCats.map(sc => (
                            <button
                              key={sc.label}
                              className="search-result-item"
                              onClick={() => handleSelectSuperCat(sc.label)}
                            >
                              <span className="sri-icon sri-supercat">SC</span>
                              <span className="sri-label">{highlight(sc.label, query)}</span>
                              <span className="sri-count">{sc.count} products</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {results?.cats.length > 0 && (
                        <div className="search-section">
                          <p className="search-section-label">Category</p>
                          {results.cats.map(c => (
                            <button
                              key={c.label}
                              className="search-result-item"
                              onClick={() => handleSelectCat(c.label)}
                            >
                              <span className="sri-icon sri-cat">C</span>
                              <span className="sri-label">{highlight(c.label, query)}</span>
                              {c.superCat && <span className="sri-meta">{c.superCat}</span>}
                              <span className="sri-count">{c.count}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {results?.names.length > 0 && (
                        <div className="search-section">
                          <p className="search-section-label">Products</p>
                          {results.names.map(p => (
                            <button
                              key={p._rowIndex}
                              className="search-result-item"
                              onClick={() => handleSelectName(p)}
                            >
                              <span className="sri-icon sri-product">P</span>
                              <span className="sri-label">{highlight(p.name, query)}</span>
                              <span className="sri-meta">
                                {[p.superCategory, p.category].filter(Boolean).join(' › ')}
                              </span>
                              {p.price && <span className="sri-price">{p.price}</span>}
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>
    </div>
  )
}

function highlight(text, query) {
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark className="search-hl">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  )
}

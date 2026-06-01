import { useState, useMemo, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './NavSidebar.css'

const PANEL_WIDTH = 304

export default function NavSidebar({ products, filters, onFilterChange }) {
  const [isOpen, setIsOpen] = useState(false)
  const [expandedSuperCat, setExpandedSuperCat] = useState(null)
  const searchRef = useRef()

  const { superCategory, category, nameQuery } = filters

  // Build nav tree from products
  const navTree = useMemo(() => {
    const tree = {}
    products.forEach(p => {
      const sc = p.superCategory || 'Uncategorized'
      const cat = p.category || 'General'
      if (!tree[sc]) tree[sc] = { count: 0, categories: {} }
      tree[sc].count++
      if (!tree[sc].categories[cat]) tree[sc].categories[cat] = 0
      tree[sc].categories[cat]++
    })
    return tree
  }, [products])

  // Name search matches
  const nameMatches = useMemo(() => {
    if (!nameQuery.trim()) return []
    const q = nameQuery.toLowerCase()
    return products
      .filter(p => p.name.toLowerCase().includes(q))
      .slice(0, 10)
  }, [nameQuery, products])

  // Status text shown on the bookmark tab
  const statusParts = useMemo(() => {
    const parts = []
    if (superCategory && superCategory !== 'All') parts.push(superCategory)
    if (category && category !== 'All') parts.push(category)
    if (nameQuery) parts.push(`"${nameQuery}"`)
    return parts.length ? parts : ['All Products']
  }, [superCategory, category, nameQuery])

  // Auto-expand the active super-category
  useEffect(() => {
    if (superCategory && superCategory !== 'All') {
      setExpandedSuperCat(superCategory)
    }
  }, [superCategory])

  const setFilter = (patch) => {
    onFilterChange({ superCategory, category, nameQuery, ...patch })
  }

  const clearAll = () => {
    onFilterChange({ superCategory: 'All', category: 'All', nameQuery: '' })
    setExpandedSuperCat(null)
  }

  const selectSuperCat = (sc) => {
    const next = sc === superCategory ? 'All' : sc
    setExpandedSuperCat(next === 'All' ? null : next)
    onFilterChange({ superCategory: next, category: 'All', nameQuery: '' })
  }

  const selectCategory = (cat) => {
    const next = cat === category ? 'All' : cat
    setFilter({ category: next, nameQuery: '' })
  }

  const selectName = (product) => {
    onFilterChange({ superCategory: 'All', category: 'All', nameQuery: product.name })
  }

  const hasActiveFilter = (superCategory && superCategory !== 'All') ||
    (category && category !== 'All') || !!nameQuery

  return (
    <div className="nav-root">
      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="nav-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.35 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Container: [bookmark-tab][panel] — slides as one unit */}
      <motion.div
        className="nav-container"
        animate={{ x: isOpen ? 0 : PANEL_WIDTH }}
        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
        style={{ width: PANEL_WIDTH + 44 }}
      >
        {/* Bookmark tab */}
        <button
          className="nav-bookmark-tab"
          onClick={() => setIsOpen(o => !o)}
          aria-label={isOpen ? 'Close navigation' : 'Open navigation'}
        >
          <motion.div
            className="nav-tab-arrow"
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.25 }}
          >
            ‹
          </motion.div>
          <div className="nav-tab-label">
            {statusParts.map((part, i) => (
              <span key={i} className="nav-tab-status-line">{part}</span>
            ))}
          </div>
          {hasActiveFilter && <span className="nav-tab-dot" />}
        </button>

        {/* Panel */}
        <div className="nav-panel">
          {/* Panel header / status bar */}
          <div className="nav-status-bar">
            <div className="nav-status-breadcrumb">
              <span
                className={`nav-crumb ${!hasActiveFilter ? 'nav-crumb-active' : ''}`}
                onClick={clearAll}
              >
                All
              </span>
              {superCategory && superCategory !== 'All' && (
                <>
                  <span className="nav-crumb-sep">›</span>
                  <span
                    className={`nav-crumb ${category === 'All' && !nameQuery ? 'nav-crumb-active' : ''}`}
                    onClick={() => setFilter({ category: 'All', nameQuery: '' })}
                  >
                    {superCategory}
                  </span>
                </>
              )}
              {category && category !== 'All' && (
                <>
                  <span className="nav-crumb-sep">›</span>
                  <span className="nav-crumb nav-crumb-active">{category}</span>
                </>
              )}
              {nameQuery && (
                <>
                  <span className="nav-crumb-sep">›</span>
                  <span className="nav-crumb nav-crumb-active">"{nameQuery}"</span>
                </>
              )}
            </div>
            {hasActiveFilter && (
              <button className="nav-clear-btn" onClick={clearAll}>Clear</button>
            )}
          </div>

          {/* Search input */}
          <div className="nav-search-wrap">
            <svg className="nav-search-icon" width="14" height="14" viewBox="0 0 16 16" fill="none">
              <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              ref={searchRef}
              className="nav-search-input"
              type="text"
              placeholder="Search by name…"
              value={nameQuery}
              onChange={e => setFilter({ nameQuery: e.target.value })}
            />
            <AnimatePresence>
              {nameQuery && (
                <motion.button
                  className="nav-search-clear"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  onClick={() => setFilter({ nameQuery: '' })}
                >×</motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* Navigation sections */}
          <div className="nav-sections">

            {/* Name results */}
            <AnimatePresence>
              {nameQuery && (
                <motion.div
                  className="nav-section"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <p className="nav-section-label">Products</p>
                  {nameMatches.length === 0 ? (
                    <p className="nav-no-results">No products match "{nameQuery}"</p>
                  ) : (
                    nameMatches.map(p => (
                      <motion.button
                        key={p._rowIndex}
                        className={`nav-item nav-item-product ${nameQuery === p.name ? 'active' : ''}`}
                        onClick={() => selectName(p)}
                        whileHover={{ x: 3 }}
                      >
                        <span className="nav-item-name">{highlightMatch(p.name, nameQuery)}</span>
                        {p.category && <span className="nav-item-sub">{p.category}</span>}
                      </motion.button>
                    ))
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Super-Categories */}
            <div className="nav-section">
              <p className="nav-section-label">Super-Category</p>
              <motion.button
                className={`nav-item ${!superCategory || superCategory === 'All' ? 'active' : ''}`}
                onClick={() => selectSuperCat('All')}
                whileHover={{ x: 3 }}
              >
                <span>All Products</span>
                <span className="nav-item-count">{products.length}</span>
              </motion.button>
              {Object.entries(navTree).map(([sc, data]) => (
                <div key={sc}>
                  <motion.button
                    className={`nav-item nav-item-expandable ${superCategory === sc ? 'active' : ''}`}
                    onClick={() => selectSuperCat(sc)}
                    whileHover={{ x: 3 }}
                  >
                    <span>{sc}</span>
                    <div className="nav-item-right">
                      <span className="nav-item-count">{data.count}</span>
                      <motion.span
                        className="nav-expand-icon"
                        animate={{ rotate: expandedSuperCat === sc ? 90 : 0 }}
                        transition={{ duration: 0.2 }}
                      >›</motion.span>
                    </div>
                  </motion.button>

                  {/* Category sub-items */}
                  <AnimatePresence>
                    {expandedSuperCat === sc && (
                      <motion.div
                        className="nav-sub-items"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22 }}
                      >
                        {Object.entries(data.categories).sort().map(([cat, count]) => (
                          <motion.button
                            key={cat}
                            className={`nav-sub-item ${category === cat ? 'active' : ''}`}
                            onClick={() => selectCategory(cat)}
                            whileHover={{ x: 3 }}
                          >
                            <span>{cat}</span>
                            <span className="nav-item-count">{count}</span>
                          </motion.button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>

            {/* Category flat list (when no super-category filter active) */}
            {(!superCategory || superCategory === 'All') && (
              <div className="nav-section">
                <p className="nav-section-label">Category</p>
                {Array.from(new Set(products.map(p => p.category).filter(Boolean))).sort().map(cat => {
                  const count = products.filter(p => p.category === cat).length
                  return (
                    <motion.button
                      key={cat}
                      className={`nav-item ${category === cat ? 'active' : ''}`}
                      onClick={() => selectCategory(cat)}
                      whileHover={{ x: 3 }}
                    >
                      <span>{cat}</span>
                      <span className="nav-item-count">{count}</span>
                    </motion.button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

function highlightMatch(text, query) {
  if (!query) return text
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark className="nav-highlight">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  )
}

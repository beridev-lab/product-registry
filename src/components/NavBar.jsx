import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './NavBar.css'

export default function NavBar({ products, filters, onFilterChange }) {
  const { superCategory, category } = filters

  // Build nav tree
  const navTree = useMemo(() => {
    const tree = {}
    products.forEach(p => {
      const sc = p.superCategory || 'Uncategorized'
      const cat = p.category || 'General'
      if (!tree[sc]) tree[sc] = { count: 0, cats: {} }
      tree[sc].count++
      tree[sc].cats[cat] = (tree[sc].cats[cat] || 0) + 1
    })
    return tree
  }, [products])

  const superCats = Object.keys(navTree).sort()

  // Determine which options to expand under the breadcrumb
  const hasActiveSuperCat = superCategory && superCategory !== 'All'
  const hasActiveCategory = category && category !== 'All'

  // Options shown in the expansion row
  const expansionItems = hasActiveSuperCat
    ? Object.entries(navTree[superCategory]?.cats || {}).sort(([a], [b]) => a.localeCompare(b))
    : superCats.map(sc => [sc, navTree[sc]])

  const selectSuperCat = (sc) => {
    if (superCategory === sc) {
      onFilterChange({ superCategory: 'All', category: 'All', nameQuery: '' })
    } else {
      onFilterChange({ superCategory: sc, category: 'All', nameQuery: '' })
    }
  }

  const selectCategory = (cat) => {
    if (category === cat) {
      onFilterChange({ category: 'All', nameQuery: '' })
    } else {
      onFilterChange({ category: cat, nameQuery: '' })
    }
  }

  const hasFilter = hasActiveSuperCat || hasActiveCategory

  // Breadcrumb steps to render
  const steps = [
    { key: 'all', label: 'All', active: !hasFilter },
    ...(hasActiveSuperCat ? [{ key: 'sc', label: superCategory, active: !hasActiveCategory }] : []),
    ...(hasActiveCategory ? [{ key: 'cat', label: category, active: true }] : []),
  ]

  return (
    <div className="navbar-shell">
      {/* Breadcrumb row with bookmark-arrow shapes */}
      <div className="navbar-breadcrumb">
        <div className="breadcrumb-steps">
          {steps.map((step, i) => (
            <motion.button
              key={step.key}
              className={`bc-step bc-pos-${i} ${step.active ? 'bc-active' : 'bc-done'} ${i === steps.length - 1 ? 'bc-last' : ''}`}
              onClick={() => {
                if (step.key === 'all') onFilterChange({ superCategory: 'All', category: 'All', nameQuery: '' })
                else if (step.key === 'sc') onFilterChange({ category: 'All', nameQuery: '' })
              }}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              whileTap={{ scale: 0.96 }}
              layout
            >
              {step.label}
            </motion.button>
          ))}
        </div>

        {/* Bookmark point — right-side status shape */}
        <div className="navbar-bookmark-point">
          <span className="bookmark-label">
            {hasActiveCategory ? category : hasActiveSuperCat ? superCategory : 'All Products'}
          </span>
        </div>

        {hasFilter && (
          <motion.button
            className="navbar-clear"
            onClick={() => onFilterChange({ superCategory: 'All', category: 'All', nameQuery: '' })}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            whileTap={{ scale: 0.94 }}
          >
            ✕ Clear
          </motion.button>
        )}
      </div>

      {/* Expansion area — always shows current level's options */}
      <AnimatePresence mode="wait">
        {expansionItems.length > 0 && (
          <motion.div
            key={hasActiveSuperCat ? 'cats' : 'supercats'}
            className="navbar-expansion"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
          >
            <span className="expansion-hint">
              {hasActiveSuperCat ? 'Category' : 'Super-Category'}
            </span>
            <div className="expansion-options">
              {expansionItems.map(([label, data]) => {
                const count = typeof data === 'number' ? data : data?.count
                const isActive = hasActiveSuperCat ? category === label : superCategory === label
                return (
                  <motion.button
                    key={label}
                    className={`exp-option ${isActive ? 'active' : ''}`}
                    onClick={() => hasActiveSuperCat ? selectCategory(label) : selectSuperCat(label)}
                    whileHover={{ scale: 1.04, y: -1 }}
                    whileTap={{ scale: 0.96 }}
                    layout
                  >
                    {label}
                    <span className="exp-count">{count}</span>
                  </motion.button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

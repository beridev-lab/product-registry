import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './FileUploader.css'

export default function FileUploader({ onUpload }) {
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef()

  const handleFile = (file) => {
    setError('')
    if (!file) return
    const ext = file.name.split('.').pop().toLowerCase()
    if (!['xlsx', 'xls', 'csv'].includes(ext)) {
      setError('Please upload an Excel (.xlsx, .xls) or CSV file.')
      return
    }
    onUpload(file)
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  return (
    <motion.div
      className="uploader-wrapper"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <div className="uploader-hero">
        <motion.div
          className="uploader-icon"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
            <rect width="72" height="72" rx="18" fill="#231F20" />
            <path d="M36 16L22 30H30V48H42V30H50L36 16Z" fill="#E31B23" />
            <rect x="18" y="52" width="36" height="5" rx="2.5" fill="#A6A6A6" />
          </svg>
        </motion.div>
        <h1 className="uploader-title">Product <span>Registry</span></h1>
        <p className="uploader-subtitle">Import your Excel or CSV product catalog to get started</p>
      </div>

      <motion.div
        className={`drop-zone ${dragging ? 'dragging' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current.click()}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files[0])}
        />
        <AnimatePresence mode="wait">
          {dragging ? (
            <motion.div key="drop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="drop-label">Release to import</p>
            </motion.div>
          ) : (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="drop-label">Drag & drop your file here</p>
              <p className="drop-hint">or click to browse — .xlsx, .xls, .csv supported</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.p
            className="upload-error"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="format-hint">
        <p>Expected columns (flexible headers):</p>
        <div className="column-tags">
          {['Name', 'SKU', 'Price', 'Category', 'Description', 'Image', 'Brand'].map(tag => (
            <span key={tag} className="column-tag">{tag}</span>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

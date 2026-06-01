import * as XLSX from 'xlsx'

const FIELD_ALIASES = {
  superCategory: ['super category', 'super-category', 'supercategory', 'super cat', 'super_category', 'main category', 'main-category', 'department', 'division'],
  category: ['category', 'sub category', 'sub-category', 'subcategory', 'type', 'group', 'class'],
  id: ['id', 'sku', 'code', 'product id', 'item id', 'product code', 'item code', 'ref', 'reference'],
  name: ['name', 'product', 'title', 'item', 'product name', 'item name'],
  price: ['price', 'cost', 'msrp', 'retail price', 'unit price'],
  description: ['description', 'desc', 'details', 'notes', 'info'],
  image: ['image', 'img', 'photo', 'picture', 'image url', 'photo url', 'img url'],
}

function normalizeHeaders(headers) {
  const map = {}
  headers.forEach((h, i) => {
    const lower = String(h).toLowerCase().trim()
    for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
      if (aliases.includes(lower)) {
        map[field] = i
        break
      }
    }
    map[`_raw_${lower}`] = i
  })
  return map
}

export function parseExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result)
        const workbook = XLSX.read(data, { type: 'array' })
        const sheet = workbook.Sheets[workbook.SheetNames[0]]
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' })

        if (rows.length < 2) { resolve([]); return }

        const headers = rows[0].map(String)
        const fieldMap = normalizeHeaders(headers)
        const knownAliases = new Set(Object.values(FIELD_ALIASES).flat())

        const products = rows.slice(1)
          .filter(row => row.some(cell => String(cell).trim() !== ''))
          .map((row, idx) => {
            const get = (field) => {
              const i = fieldMap[field]
              return i !== undefined ? String(row[i] ?? '').trim() : ''
            }

            const extra = {}
            headers.forEach((h, i) => {
              if (!knownAliases.has(h.toLowerCase().trim()) && row[i] !== '') {
                extra[h] = String(row[i])
              }
            })

            return {
              id: get('id') || String(idx + 1),
              _rowIndex: idx + 1,
              name: get('name') || `Product ${idx + 1}`,
              superCategory: get('superCategory') || '',
              category: get('category') || '',
              price: get('price'),
              description: get('description'),
              image: get('image'),
              extra,
            }
          })

        resolve(products)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsArrayBuffer(file)
  })
}

export function buildNavTree(products) {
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
}

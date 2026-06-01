export function buildImageMap(fileList) {
  const map = new Map()
  const objectUrls = []

  for (const file of fileList) {
    if (!file.type.startsWith('image/')) continue
    const url = URL.createObjectURL(file)
    // Store by lowercase filename for case-insensitive matching
    map.set(file.name.toLowerCase(), url)
    objectUrls.push(url)
  }

  return { map, objectUrls }
}

export function resolveImage(imageField, imageMap) {
  if (!imageField) return null
  // Already a full URL — use directly
  if (/^https?:\/\/|^data:/.test(imageField)) return imageField
  // Match against the folder map (case-insensitive)
  return imageMap.get(imageField.toLowerCase()) ?? null
}

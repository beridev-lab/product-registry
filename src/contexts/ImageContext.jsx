import { createContext, useContext } from 'react'

export const ImageContext = createContext(new Map())
export const useImageMap = () => useContext(ImageContext)

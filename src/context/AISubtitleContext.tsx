import React, { createContext, useContext, useState, useCallback } from 'react'

interface AISubtitleContextType {
  isEnabled: boolean
  setEnabled: (enabled: boolean) => void
}

const AISubtitleContext = createContext<AISubtitleContextType>({
  isEnabled: false,
  setEnabled: () => {}
})

/**
 * AI字幕上下文提供者组件
 * 用于管理AI字幕开关状态
 */
export const AISubtitleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isEnabled, setIsEnabled] = useState(false)

  const setEnabled = useCallback((enabled: boolean) => {
    setIsEnabled(enabled)
  }, [])

  return (
    <AISubtitleContext.Provider value={{ isEnabled, setEnabled }}>
      {children}
    </AISubtitleContext.Provider>
  )
}

/**
 * 自定义Hook，用于在组件中使用AI字幕上下文
 * @returns AI字幕上下文对象，包含isEnabled状态和setEnabled方法
 * @example
 * const { isEnabled, setEnabled } = useAISubtitle()
 */
export const useAISubtitle = () => {
  const context = useContext(AISubtitleContext)
  if (!context) {
    throw new Error('useAISubtitle must be used within an AISubtitleProvider')
  }
  return context
}

export default AISubtitleContext

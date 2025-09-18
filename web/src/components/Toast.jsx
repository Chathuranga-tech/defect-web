import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const ToastContext = createContext({ push: () => {} })

export const useToast = () => useContext(ToastContext)

export const ToastProvider = ({ children }) => {
  const [items, setItems] = useState([])

  const remove = useCallback((id) => setItems((xs) => xs.filter((x) => x.id !== id)), [])

  const push = useCallback((message, type = 'info') => {
    const id = Math.random().toString(36).slice(2)
    setItems((xs) => [...xs, { id, message, type }])
    setTimeout(() => remove(id), 3000)
  }, [remove])

  const value = useMemo(() => ({ push }), [push])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack">
        {items.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>{t.message}</div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export default ToastProvider



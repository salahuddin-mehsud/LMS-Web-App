// context/AuthContext.jsx
import { createContext, useContext } from 'react'

export const AuthContext = createContext({})

export const AuthProvider = ({ children }) => {
  const logout = () => {
    localStorage.clear()
    window.location.href = '/login'
  }

  const value = {
    user: null, // We won't use context state
    logout
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
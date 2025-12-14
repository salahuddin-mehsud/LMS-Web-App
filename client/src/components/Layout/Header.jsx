import { Link } from 'react-router-dom'
import Button from '../UI/Button.jsx'

const Header = ({ user, onLogout }) => {
  const getRoleColor = (role) => {
    switch(role) {
      case 'admin': return 'bg-red-100 text-red-800'
      case 'teacher': return 'bg-blue-100 text-blue-800'
      case 'student': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="hidden md:block">
            <h1 className="text-xl font-bold text-gray-900">
              Welcome back, {user.firstName}!
            </h1>
            <p className="text-sm text-gray-600">Manage your school activities</p>
          </div>
          <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getRoleColor(user.role)}`}>
            {user.role.toUpperCase()}
          </span>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="hidden md:block text-right">
            <p className="text-sm font-medium text-gray-900">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-xs text-gray-500">{user.email}</p>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={onLogout}
            className="flex items-center space-x-2"
          >
            <span>🚪</span>
            <span>Logout</span>
          </Button>
        </div>
      </div>
    </header>
  )
}

export default Header
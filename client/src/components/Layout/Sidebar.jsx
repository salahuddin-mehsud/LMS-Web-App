import { NavLink } from 'react-router-dom'
import { useState, useEffect } from 'react'

const Sidebar = ({ user, isOpen }) => {
  const [navItems, setNavItems] = useState([])

  useEffect(() => {
    if (!user) return

    const items = []
    
    if (user.role === 'admin') {
      items.push(
        { path: '/dashboard', label: 'Dashboard', icon: '📊' },
        { path: '/students', label: 'Students', icon: '👨‍🎓' },
        { path: '/teachers', label: 'Teachers', icon: '👨‍🏫' },
        { path: '/attendance', label: 'Attendance', icon: '📝' },
        { path: '/results', label: 'Results', icon: '📈' },
        { path: '/classes', label: 'Classes', icon: '🏫' }
      )
    } else if (user.role === 'teacher') {
      items.push(
        { path: '/teacher-dashboard', label: 'Dashboard', icon: '📊' },
        { path: '/students', label: 'Students', icon: '👨‍🎓' },
        { path: '/attendance', label: 'Attendance', icon: '📝' },
        { path: '/results', label: 'Results', icon: '📈' },
        { path: '/classes', label: 'Classes', icon: '🏫' }
      )
    } else if (user.role === 'student') {
      items.push(
    { path: '/student-dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/profile', label: 'My Profile', icon: '👤' },
    { path: '/results', label: 'My Results', icon: '📈' },
    { path: '/classes', label: 'My Classes', icon: '🏫' }
  )
    }
    
    setNavItems(items)
  }, [user])

  if (!user || !isOpen) return null

  return (
    <div className="w-64 h-full bg-white">
      {/* Logo/School Name */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
            <span className="text-blue-600 text-xl font-bold">S</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">School Management</h2>
            <p className="text-xs text-gray-500 capitalize">{user.role}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-4">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) => `
                  flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors
                  ${isActive 
                    ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600' 
                    : 'text-gray-700 hover:bg-gray-50'
                  }
                `}
                end
              >
                <span className="text-lg">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Profile section */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="px-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Profile
            </p>
            <div className="flex items-center space-x-3">
              {user.profileImage ? (
                <img
                  src={user.profileImage}
                  alt="Profile"
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-blue-600 font-semibold">
                    {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                  </span>
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </div>
  )
}

export default Sidebar
import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { ROUTES } from '@/constants'
import { Avatar } from '@/components/common/Avatar'
import { Dropdown, DropdownItem, DropdownSeparator } from '@/components/common/Dropdown'
import { Badge } from '@/components/common/Badge'
import { Settings, LogOut, User, ChevronLeft, ChevronRight, Home, Briefcase, Megaphone, BarChart } from 'lucide-react'

interface MainLayoutProps {
  children: React.ReactNode
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const location = useLocation()
  const { user, logout } = useAuthStore()

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  const navigation = [
    { name: 'Dashboard', href: ROUTES.DASHBOARD, icon: Home, current: location.pathname === ROUTES.DASHBOARD },
    { name: 'Projects', href: '/projects', icon: Briefcase, current: location.pathname.startsWith('/projects') },
    { name: 'Campaigns', href: '/campaigns', icon: Megaphone, current: location.pathname.startsWith('/campaigns') },
    { name: 'Reports', href: '/reports', icon: BarChart, current: location.pathname.startsWith('/reports') },
    { name: 'Settings', href: ROUTES.SETTINGS, icon: Settings, current: location.pathname === ROUTES.SETTINGS },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div
        className={`${
          sidebarCollapsed ? 'w-32' : 'w-64'
        } transition-width flex flex-col border-r border-gray-200 bg-white duration-300 ease-in-out`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between border-b border-gray-200 p-4">
          <Link to={ROUTES.DASHBOARD} className="flex items-center space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
              <Home size={20} className="text-white" />
            </div>
            {!sidebarCollapsed && (
              <span className="text-lg font-semibold text-gray-900">SEO Workspace</span>
            )}
          </Link>

          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-2">
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className={`flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                item.current
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <item.icon size={18} className="mr-3 flex-shrink-0" />
              {!sidebarCollapsed && item.name}
            </Link>
          ))}
        </nav>

        {/* User menu */}
        <div className="border-t border-gray-200 p-2">
          <Dropdown
            side="top"
            trigger={
              <div className="flex w-full cursor-pointer items-center rounded-md px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900">
                <Avatar user={user || undefined} size="sm" className="mr-3" />
                {!sidebarCollapsed && (
                  <div className="flex-1 text-left">
                    <div className="truncate text-sm font-medium text-gray-900">
                      {user?.first_name} {user?.last_name}
                    </div>
                    <div className="truncate text-xs text-gray-500">{user?.email}</div>
                  </div>
                )}
              </div>
            }
          >
            <DropdownItem icon={<User size={16} />}>
              <span>Profile</span>
            </DropdownItem>
            <DropdownItem icon={<Settings size={16} />}>
              <span>Settings</span>
            </DropdownItem>
            <DropdownSeparator />
            <DropdownItem icon={<LogOut size={16} />} onClick={handleLogout}>
              <span>Sign out</span>
            </DropdownItem>
          </Dropdown>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="border-b border-gray-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold text-gray-900">
              {navigation.find((item) => item.current)?.name || 'Dashboard'}
            </h1>

            <div className="flex items-center space-x-4">
              {/* Online status */}
              <Badge variant="success" size="sm">
                Online
              </Badge>

              {/* Quick actions can go here */}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}

export { MainLayout }

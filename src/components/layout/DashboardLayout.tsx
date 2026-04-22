'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  Package, 
  ArrowDownLeft, 
  ArrowUpRight, 
  BarChart3, 
  Settings, 
  LogOut,
  Menu,
  X,
  Bell
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/ThemeToggle'

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Items', href: '/items', icon: Package },
  { name: 'Goods Received', href: '/grn', icon: ArrowDownLeft },
  { name: 'Goods Issue', href: '/gin', icon: ArrowUpRight },
  { name: 'Stock Ledger', href: '/stock', icon: BarChart3 },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true)

  return (
    <div className="flex h-screen bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {!isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-zinc-950/50 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(true)}
        />
      )}
      
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-72 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 shadow-2xl lg:shadow-none",
        isSidebarOpen && "-translate-x-full lg:translate-x-0"
      )}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between h-16 px-6 border-b border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center">
              <Package className="w-6 h-6 mr-3 text-zinc-900 dark:text-zinc-100" />
              <span className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">StoreFlow</span>
            </div>
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setIsSidebarOpen(true)}>
              <X className="w-5 h-5" />
            </Button>
          </div>
          
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => {
                    // Auto-close sidebar on mobile after navigation
                    if (window.innerWidth < 1024) setIsSidebarOpen(true)
                  }}
                  className={cn(
                    "flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all group",
                    isActive 
                      ? "bg-zinc-900 text-white shadow-lg shadow-zinc-900/20 dark:bg-zinc-100 dark:text-zinc-900 dark:shadow-none" 
                      : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                  )}
                >
                  <item.icon className={cn(
                    "w-5 h-5 mr-3 shrink-0",
                    isActive ? "text-white dark:text-zinc-900" : "text-zinc-400 group-hover:text-zinc-600 dark:text-zinc-500"
                  )} />
                  {item.name}
                </Link>
              )
            })}
          </nav>

          <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
            <Link
              href="/settings"
              className="flex items-center px-4 py-2.5 text-sm font-medium text-zinc-600 rounded-lg hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors"
            >
              <Settings className="w-5 h-5 mr-3 text-zinc-400" />
              Settings
            </Link>
            <button
              className="flex items-center w-full px-4 py-2.5 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30 transition-colors mt-1"
            >
              <LogOut className="w-5 h-5 mr-3 text-red-400" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between h-16 px-4 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 lg:px-8">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 -ml-2 text-zinc-600 rounded-md lg:hidden"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex items-center ml-auto space-x-2">
            <ThemeToggle />
            <button className="p-2 text-zinc-400 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-3">
              <div className="hidden text-right lg:block">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">John Doe</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Admin</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center border border-zinc-300 dark:border-zinc-700">
                <span className="text-xs font-bold text-zinc-600 dark:text-zinc-400">JD</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

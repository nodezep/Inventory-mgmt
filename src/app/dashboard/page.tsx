'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { 
  Package, 
  ArrowDownLeft, 
  ArrowUpRight, 
  AlertTriangle,
  TrendingUp,
  History
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { StockLevel } from '@/types/database'

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalItems: 0,
    lowStock: 0,
    recentGRNs: 0,
    recentGINs: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      // Total Items
      const { count: itemsCount } = await supabase
        .from('items')
        .select('*', { count: 'exact', head: true })

      // Low Stock (using the view)
      const { data: lowStockData } = await supabase
        .from('stock_levels')
        .select('*')
        .filter('balance', 'lte', 'minimum_stock')

      // Recent Movements (last 7 days)
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

      const { count: grnCount } = await supabase
        .from('grn')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', sevenDaysAgo.toISOString())

      const { count: ginCount } = await supabase
        .from('gin')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', sevenDaysAgo.toISOString())

      setStats({
        totalItems: itemsCount || 0,
        lowStock: lowStockData?.length || 0,
        recentGRNs: grnCount || 0,
        recentGINs: ginCount || 0
      })
      setLoading(false)
    }

    fetchStats()
  }, [])

  const cards = [
    {
      title: 'Total Items',
      value: stats.totalItems,
      icon: Package,
      color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/30'
    },
    {
      title: 'Low Stock Alert',
      value: stats.lowStock,
      icon: AlertTriangle,
      color: 'bg-red-50 text-red-600 dark:bg-red-950/30',
      description: 'Items below minimum level'
    },
    {
      title: 'Recent Reciepts',
      value: stats.recentGRNs,
      icon: ArrowDownLeft,
      color: 'bg-green-50 text-green-600 dark:bg-green-950/30',
      description: 'Last 7 days'
    },
    {
      title: 'Recent Issues',
      value: stats.recentGINs,
      icon: ArrowUpRight,
      color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/30',
      description: 'Last 7 days'
    }
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Dashboard Overview</h1>
        <p className="text-zinc-500 dark:text-zinc-400 mt-1">Welcome back. Here is what is happening in your store today.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.title} className="border-zinc-200 dark:border-zinc-800 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <div className={`p-2 rounded-lg ${card.color}`}>
                <card.icon className="w-4 h-4" />
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-8 w-24 bg-zinc-100 dark:bg-zinc-800 animate-pulse rounded" />
              ) : (
                <div className="text-2xl font-bold">{card.value}</div>
              )}
              {card.description && (
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{card.description}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-zinc-200 dark:border-zinc-800 shadow-sm">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center h-[200px] text-zinc-500 italic text-sm">
              <History className="w-5 h-5 mr-2 opacity-50" />
              No recent movements found
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-zinc-200 dark:border-zinc-800 shadow-sm">
          <CardHeader>
            <CardTitle>Inventory Distribution</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="flex items-center justify-center h-[200px] text-zinc-500 italic text-sm">
              <TrendingUp className="w-5 h-5 mr-2 opacity-50" />
              Loading distribution data...
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

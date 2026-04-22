'use client'

import React, { useEffect, useState } from 'react'
import { Search, Loader2, Download, Filter, TrendingDown, TrendingUp } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { StockLevel } from '@/types/database'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

export default function StockPage() {
  const [stock, setStock] = useState<StockLevel[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterLowStock, setFilterLowStock] = useState(false)

  useEffect(() => {
    fetchStock()
  }, [])

  const fetchStock = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('stock_levels')
      .select('*')
      .order('name', { ascending: true })
    
    if (data) setStock(data)
    setLoading(false)
  }

  const filteredStock = stock.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filterLowStock ? item.balance <= item.minimum_stock : true
    return matchesSearch && matchesFilter
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Stock Inventory</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">Real-time stock levels and availability tracking.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => { /* Export Logic */ }}>
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <Card className="md:col-span-1 border-zinc-200 dark:border-zinc-800">
           <CardHeader>
             <CardTitle className="text-sm font-medium">Filters</CardTitle>
           </CardHeader>
           <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <Input 
                  placeholder="Search item name..." 
                  className="pl-10"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="flex items-center space-x-2">
                <input 
                  type="checkbox" 
                  id="low-stock" 
                  checked={filterLowStock}
                  onChange={(e) => setFilterLowStock(e.target.checked)}
                  className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-700 accent-zinc-900"
                />
                <Label htmlFor="low-stock" className="cursor-pointer">Show only low stock items</Label>
              </div>
              <Button variant="ghost" className="w-full text-xs" onClick={() => { setSearch(''); setFilterLowStock(false); }}>
                Clear All Filters
              </Button>
           </CardContent>
         </Card>

         <Card className="md:col-span-2 border-zinc-200 dark:border-zinc-800 overflow-hidden">
            <CardContent className="p-0">
               <Table>
                 <TableHeader>
                   <TableRow>
                     <TableHead>Item Name</TableHead>
                     <TableHead>Unit</TableHead>
                     <TableHead className="text-center">Total In</TableHead>
                     <TableHead className="text-center">Total Out</TableHead>
                     <TableHead className="text-right">Balance</TableHead>
                     <TableHead className="text-right">Status</TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {loading ? (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                          <Loader2 className="w-6 h-6 animate-spin mx-auto text-zinc-400" />
                        </TableCell>
                      </TableRow>
                   ) : filteredStock.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center text-zinc-500 italic">
                          No items matching your filters.
                        </TableCell>
                      </TableRow>
                   ) : filteredStock.map((item) => {
                      const isLow = item.balance <= item.minimum_stock
                      return (
                        <TableRow key={item.item_id}>
                          <TableCell className="font-medium group">
                            <Link href={`/stock/${item.item_id}`} className="hover:underline flex items-center">
                              {item.name}
                            </Link>
                          </TableCell>
                          <TableCell className="text-zinc-500">{item.unit}</TableCell>
                          <TableCell className="text-center text-green-600 font-medium">
                            <span className="flex items-center justify-center">
                              <TrendingUp className="w-3 h-3 mr-1 opacity-50" />
                              {item.total_in}
                            </span>
                          </TableCell>
                          <TableCell className="text-center text-red-600 font-medium">
                            <span className="flex items-center justify-center">
                              <TrendingDown className="w-3 h-3 mr-1 opacity-50" />
                              {item.total_out}
                            </span>
                          </TableCell>
                          <TableCell className={cn("text-right font-bold text-lg", isLow ? "text-red-500" : "text-zinc-900 dark:text-zinc-100")}>
                            {item.balance}
                          </TableCell>
                          <TableCell className="text-right">
                             {isLow ? (
                               <Badge variant="destructive">Low Stock</Badge>
                             ) : (
                               <Badge variant="secondary" className="bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-100">Optimal</Badge>
                             )}
                          </TableCell>
                        </TableRow>
                      )
                   })}
                 </TableBody>
               </Table>
            </CardContent>
         </Card>
      </div>
    </div>
  )
}

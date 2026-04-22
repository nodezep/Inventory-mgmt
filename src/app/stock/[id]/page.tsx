'use client'

import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { 
  ArrowLeft, 
  Search, 
  Loader2, 
  Calendar, 
  ArrowDownLeft, 
  ArrowUpRight,
  History
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { StockMovement, Item } from '@/types/database'
import { Button } from '@/components/ui/button'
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
import { format } from 'date-fns'
import Link from 'next/link'
import { Label } from '@/components/ui/label'

export default function BinCardPage() {
  const { id } = useParams()
  const [item, setItem] = useState<Item | null>(null)
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      // Fetch Item
      const { data: itemData } = await supabase
        .from('items')
        .select('*')
        .eq('id', id)
        .single()
      
      if (itemData) setItem(itemData)

      // Fetch Movements
      const { data: moveData } = await supabase
        .from('stock_movements')
        .select('*')
        .eq('item_id', id)
        .order('date', { ascending: false })
      
      if (moveData) setMovements(moveData)
      setLoading(false)
    }
    fetchData()
  }, [id])

  if (loading && !item) {
    return <div className="flex items-center justify-center min-h-[400px]"><Loader2 className="w-8 h-8 animate-spin" /></div>
  }

  // Calculate runing balance
  let runningBalance = 0
  const movementsWithBalance = [...movements].reverse().map(m => {
    if (m.type === 'IN') runningBalance += m.quantity
    else runningBalance -= m.quantity
    return { ...m, balance: runningBalance }
  }).reverse()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/stock">
          <Button variant="outline" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Bin Card / Ledger</h1>
          <p className="text-zinc-500 dark:text-zinc-400">Transaction history for {item?.name}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="md:col-span-1 border-zinc-200 dark:border-zinc-800">
           <CardHeader className="pb-2">
             <CardTitle className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Item Details</CardTitle>
           </CardHeader>
           <CardContent className="space-y-4">
              <div>
                <Label className="text-zinc-400 text-[10px] uppercase">Name</Label>
                <div className="font-bold text-lg">{item?.name}</div>
              </div>
              <div>
                <Label className="text-zinc-400 text-[10px] uppercase">Unit</Label>
                <div>{item?.unit}</div>
              </div>
              <div>
                <Label className="text-zinc-400 text-[10px] uppercase">Min Stock Level</Label>
                <Badge variant="outline" className="ml-2">{item?.minimum_stock}</Badge>
              </div>
           </CardContent>
        </Card>

        <Card className="md:col-span-3 border-zinc-200 dark:border-zinc-800 overflow-hidden">
           <CardHeader className="bg-zinc-50/50 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800">
             <CardTitle className="text-lg flex items-center">
               <History className="w-5 h-5 mr-2" />
               Transaction History
             </CardTitle>
           </CardHeader>
           <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Qty In</TableHead>
                    <TableHead className="text-right">Qty Out</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {movementsWithBalance.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center text-zinc-500 italic">
                        No transactions recorded for this item.
                      </TableCell>
                    </TableRow>
                  ) : movementsWithBalance.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell className="text-zinc-500">
                        {format(new Date(m.date), 'dd MMM yyyy HH:mm')}
                      </TableCell>
                      <TableCell className="font-mono text-xs">{m.reference}</TableCell>
                      <TableCell>
                        {m.type === 'IN' ? (
                          <Badge variant="secondary" className="bg-green-50 text-green-700 dark:bg-green-950/30 border-green-100">
                            <ArrowDownLeft className="w-3 h-3 mr-1" />
                            RECEIPT
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-red-50 text-red-700 dark:bg-red-950/30 border-red-100">
                            <ArrowUpRight className="w-3 h-3 mr-1" />
                            ISSUE
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-medium text-green-600">
                        {m.type === 'IN' ? `+${m.quantity}` : '-'}
                      </TableCell>
                      <TableCell className="text-right font-medium text-red-600">
                        {m.type === 'OUT' ? `-${m.quantity}` : '-'}
                      </TableCell>
                      <TableCell className="text-right font-bold">
                        {m.balance}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
           </CardContent>
        </Card>
      </div>
    </div>
  )
}

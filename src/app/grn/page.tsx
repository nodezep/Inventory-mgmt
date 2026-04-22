'use client'

import React, { useEffect, useState } from 'react'
import { Plus, Search, FileText, Loader2, Calendar } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { GRN } from '@/types/database'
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
import { format } from 'date-fns'
import Link from 'next/link'

export default function GRNPage() {
  const [grns, setGrns] = useState<GRN[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchGrns()
  }, [])

  const fetchGrns = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('grn')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (data) setGrns(data)
    setLoading(false)
  }

  const filteredGrns = grns.filter(grn => 
    grn.grn_number.toLowerCase().includes(search.toLowerCase()) ||
    grn.supplier.toLowerCase().includes(search.toLowerCase()) ||
    grn.invoice_no?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Goods Received (GRN)</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">Track incoming stock from suppliers.</p>
        </div>
        <Link href="/grn/new">
          <Button className="shrink-0">
            <Plus className="w-4 h-4 mr-2" />
            New GRN
          </Button>
        </Link>
      </div>

      <Card className="border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
        <CardHeader className="bg-zinc-50/50 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <Input 
              placeholder="Search GRNs..." 
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>GRN No.</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Invoice No.</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                 <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto text-zinc-400" />
                    </TableCell>
                 </TableRow>
              ) : filteredGrns.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-zinc-500 italic">
                    No GRNs found.
                  </TableCell>
                </TableRow>
              ) : filteredGrns.map((grn) => (
                <TableRow key={grn.id}>
                  <TableCell className="font-bold text-zinc-900 dark:text-zinc-100">
                    <div className="flex items-center">
                      <FileText className="w-4 h-4 mr-2 text-zinc-400" />
                      {grn.grn_number}
                    </div>
                  </TableCell>
                  <TableCell className="text-zinc-500 dark:text-zinc-400">
                    <div className="flex items-center">
                      <Calendar className="w-3 h-3 mr-1.5 opacity-50" />
                      {format(new Date(grn.date), 'dd MMM yyyy')}
                    </div>
                  </TableCell>
                  <TableCell>{grn.supplier}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-mono">
                      {grn.invoice_no || 'N/A'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" asChild>
                       <Link href={`/grn/${grn.id}`}>View Details</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

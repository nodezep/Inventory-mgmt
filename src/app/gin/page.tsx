'use client'

import React, { useEffect, useState } from 'react'
import { Plus, Search, FileUp, Loader2, Calendar, User } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { GIN } from '@/types/database'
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
import { format } from 'date-fns'
import Link from 'next/link'

export default function GINPage() {
  const [gins, setGins] = useState<GIN[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchGins()
  }, [])

  const fetchGins = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('gin')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (data) setGins(data)
    setLoading(false)
  }

  const filteredGins = gins.filter(gin => 
    gin.gin_number.toLowerCase().includes(search.toLowerCase()) ||
    gin.issued_to.toLowerCase().includes(search.toLowerCase()) ||
    gin.driver_name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Goods Issue (GIN)</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">Manage stock issuance and distribution.</p>
        </div>
        <Link href="/gin/new">
          <Button className="shrink-0 bg-red-600 hover:bg-red-700 text-white dark:bg-red-700 dark:hover:bg-red-800">
            <Plus className="w-4 h-4 mr-2" />
            Issue Stock
          </Button>
        </Link>
      </div>

      <Card className="border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
        <CardHeader className="bg-zinc-50/50 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <Input 
              placeholder="Search GINs..." 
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
                <TableHead>GIN No.</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Issued To</TableHead>
                <TableHead>Driver / Vehicle</TableHead>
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
              ) : filteredGins.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-zinc-500 italic">
                    No GINs found.
                  </TableCell>
                </TableRow>
              ) : filteredGins.map((gin) => (
                <TableRow key={gin.id}>
                  <TableCell className="font-bold text-zinc-900 dark:text-zinc-100">
                    <div className="flex items-center">
                      <FileUp className="w-4 h-4 mr-2 text-red-400" />
                      {gin.gin_number}
                    </div>
                  </TableCell>
                  <TableCell className="text-zinc-500 dark:text-zinc-400">
                    <div className="flex items-center">
                      <Calendar className="w-3 h-3 mr-1.5 opacity-50" />
                      {format(new Date(gin.date), 'dd MMM yyyy')}
                    </div>
                  </TableCell>
                  <TableCell>{gin.issued_to}</TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div className="flex items-center">
                        <User className="w-3 h-3 mr-1 text-zinc-400" />
                        {gin.driver_name || 'N/A'}
                      </div>
                      <div className="text-xs text-zinc-400 ml-4">
                        {gin.vehicle_no || '-'}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" asChild>
                       <Link href={`/gin/${gin.id}`}>View Details</Link>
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

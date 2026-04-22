'use client'

import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { ArrowLeft, Download, Printer, Loader2, FileUp, Calendar, Truck, User, MapPin } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { GIN, GINItem, Item } from '@/types/database'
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
import { format } from 'date-fns'
import Link from 'next/link'
import jsPDF from 'jspdf'
import 'jspdf-autotable'

export default function GINDetailsPage() {
  const { id } = useParams()
  const [gin, setGin] = useState<GIN | null>(null)
  const [items, setItems] = useState<(GINItem & { items: Item })[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const { data: ginData } = await supabase.from('gin').select('*').eq('id', id).single()
      if (ginData) setGin(ginData)

      const { data: itemsData } = await supabase
        .from('gin_items')
        .select('*, items(*)')
        .eq('gin_id', id)
      
      if (itemsData) setItems(itemsData as any)
      setLoading(false)
    }
    fetchData()
  }, [id])

  const exportPDF = () => {
    if (!gin) return
    const doc = new jsPDF()
    
    // Header
    doc.setFontSize(22)
    doc.setTextColor(220, 38, 38) // Red-600
    doc.text('GOODS ISSUE NOTE', 105, 20, { align: 'center' })
    
    doc.setFontSize(10)
    doc.setTextColor(0)
    doc.text(`GIN Number: ${gin.gin_number}`, 20, 40)
    doc.text(`Date: ${format(new Date(gin.date), 'dd MMM yyyy')}`, 20, 45)
    doc.text(`Issued To: ${gin.issued_to}`, 20, 50)
    doc.text(`Driver Name: ${gin.driver_name || 'N/A'}`, 20, 55)
    doc.text(`Vehicle No: ${gin.vehicle_no || 'N/A'}`, 20, 60)

    // Table
    const tableData = items.map(item => [
      item.items.name,
      item.items.unit,
      item.qty_issued
    ])

    doc.autoTable({
      startY: 70,
      head: [['Item Name', 'Unit', 'Qty Issued']],
      body: tableData,
      headStyles: { fillColor: [220, 38, 38] }
    })

    doc.save(`${gin.gin_number}.pdf`)
  }

  if (loading) return <div className="flex items-center justify-center min-h-[400px]"><Loader2 className="w-8 h-8 animate-spin" /></div>
  if (!gin) return <div>GIN not found</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/gin">
            <Button variant="outline" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{gin.gin_number}</h1>
            <p className="text-zinc-500">GIN Details & Issue Summary</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
          <Button className="bg-red-600 hover:bg-red-700 text-white" onClick={exportPDF}>
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-zinc-200 dark:border-zinc-800">
          <CardHeader>
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Issuance Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-500 flex items-center"><Calendar className="w-3 h-3 mr-1" /> Date</span>
              <span className="font-medium">{format(new Date(gin.date), 'dd MMM yyyy')}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-500 flex items-center"><MapPin className="w-3 h-3 mr-1" /> Destination</span>
              <span className="font-medium">{gin.issued_to}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-500 flex items-center"><User className="w-3 h-3 mr-1" /> Driver</span>
              <span className="font-medium">{gin.driver_name || 'N/A'}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-500 flex items-center"><Truck className="w-3 h-3 mr-1" /> Vehicle</span>
              <span className="font-medium">{gin.vehicle_no || 'N/A'}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 border-zinc-200 dark:border-zinc-800 overflow-hidden">
           <CardHeader>
             <CardTitle className="text-lg text-red-600">Issued Items</CardTitle>
           </CardHeader>
           <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item Name</TableHead>
                    <TableHead className="text-center">Unit</TableHead>
                    <TableHead className="text-right">Qty Issued</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.items.name}</TableCell>
                      <TableCell className="text-center text-zinc-500">{item.items.unit}</TableCell>
                      <TableCell className="text-right font-bold text-red-600">{item.qty_issued}</TableCell>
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

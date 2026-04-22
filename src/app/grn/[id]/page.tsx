'use client'

import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { ArrowLeft, Download, Printer, Loader2, FileText, Calendar, Truck, User } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { GRN, GRNItem, Item } from '@/types/database'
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

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF
  }
}

export default function GRNDetailsPage() {
  const { id } = useParams()
  const [grn, setGrn] = useState<GRN | null>(null)
  const [items, setItems] = useState<(GRNItem & { items: Item })[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const { data: grnData } = await supabase.from('grn').select('*').eq('id', id).single()
      if (grnData) setGrn(grnData)

      const { data: itemsData } = await supabase
        .from('grn_items')
        .select('*, items(*)')
        .eq('grn_id', id)
      
      if (itemsData) setItems(itemsData as any)
      setLoading(false)
    }
    fetchData()
  }, [id])

  const exportPDF = () => {
    if (!grn) return
    const doc = new jsPDF()
    
    // Header
    doc.setFontSize(20)
    doc.text('GOODS RECEIVED NOTE', 105, 20, { align: 'center' })
    doc.setFontSize(10)
    doc.text(`GRN Number: ${grn.grn_number}`, 20, 40)
    doc.text(`Date: ${format(new Date(grn.date), 'dd MMM yyyy')}`, 20, 45)
    doc.text(`Supplier: ${grn.supplier}`, 20, 50)
    doc.text(`Invoice No: ${grn.invoice_no || 'N/A'}`, 20, 55)
    doc.text(`Transport: ${grn.transport_details || 'N/A'}`, 20, 60)

    // Table
    const tableData = items.map(item => [
      item.items.name,
      item.items.unit,
      item.qty_received,
      item.qty_damaged,
      item.comments || '-'
    ])

    doc.autoTable({
      startY: 70,
      head: [['Item Name', 'Unit', 'Qty Received', 'Qty Damaged', 'Comments']],
      body: tableData,
    })

    doc.save(`${grn.grn_number}.pdf`)
  }

  if (loading) return <div className="flex items-center justify-center min-h-[400px]"><Loader2 className="w-8 h-8 animate-spin" /></div>
  if (!grn) return <div>GRN not found</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/grn">
            <Button variant="outline" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{grn.grn_number}</h1>
            <p className="text-zinc-500">GRN Details & Item Summary</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
          <Button onClick={exportPDF}>
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-zinc-200 dark:border-zinc-800">
          <CardHeader>
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-500 flex items-center"><Calendar className="w-3 h-3 mr-1" /> Date</span>
              <span className="font-medium">{format(new Date(grn.date), 'dd MMM yyyy')}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-500 flex items-center"><User className="w-3 h-3 mr-1" /> Supplier</span>
              <span className="font-medium">{grn.supplier}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-500 flex items-center"><FileText className="w-3 h-3 mr-1" /> Invoice</span>
              <span className="font-medium font-mono">{grn.invoice_no || 'N/A'}</span>
            </div>
            <div className="flex justify-between items-start text-sm">
              <span className="text-zinc-500 flex items-center pt-0.5"><Truck className="w-3 h-3 mr-1" /> Transport</span>
              <span className="font-medium text-right max-w-[150px]">{grn.transport_details || 'N/A'}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 border-zinc-200 dark:border-zinc-800 overflow-hidden">
           <CardHeader>
             <CardTitle className="text-lg">Received items</CardTitle>
           </CardHeader>
           <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item Name</TableHead>
                    <TableHead className="text-center">Unit</TableHead>
                    <TableHead className="text-right">Qty Received</TableHead>
                    <TableHead className="text-right">Qty Damaged</TableHead>
                    <TableHead>Comments</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.items.name}</TableCell>
                      <TableCell className="text-center text-zinc-500">{item.items.unit}</TableCell>
                      <TableCell className="text-right font-bold">{item.qty_received}</TableCell>
                      <TableCell className="text-right text-red-500">{item.qty_damaged}</TableCell>
                      <TableCell className="text-sm text-zinc-500">{item.comments || '-'}</TableCell>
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

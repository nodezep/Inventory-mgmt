'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Save, 
  Loader2, 
  AlertCircle,
  Package
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Item, StockLevel } from '@/types/database'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface GINLine {
  item_id: string
  qty_issued: number
  available_stock?: number
}

export default function NewGINPage() {
  const router = useRouter()
  const [stockLevels, setStockLevels] = useState<StockLevel[]>([])
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    gin_number: `GIN-${Date.now().toString().slice(-6)}`,
    issued_to: '',
    vehicle_no: '',
    driver_name: '',
    date: new Date().toISOString().split('T')[0]
  })
  const [lines, setLines] = useState<GINLine[]>([
    { item_id: '', qty_issued: 0 }
  ])

  useEffect(() => {
    async function fetchStock() {
      const { data } = await supabase.from('stock_levels').select('*')
      if (data) setStockLevels(data)
    }
    fetchStock()
  }, [])

  const addLine = () => {
    setLines([...lines, { item_id: '', qty_issued: 0 }])
  }

  const removeLine = (index: number) => {
    if (lines.length > 1) {
      setLines(lines.filter((_, i) => i !== index))
    }
  }

  const updateLine = (index: number, field: keyof GINLine, value: any) => {
    const newLines = [...lines]
    if (field === 'item_id') {
       const stock = stockLevels.find(s => s.item_id === value)
       newLines[index] = { ...newLines[index], [field]: value, available_stock: stock?.balance || 0 }
    } else {
       newLines[index] = { ...newLines[index], [field]: value }
    }
    setLines(newLines)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    for (const line of lines) {
      if (!line.item_id || line.qty_issued <= 0) {
        alert('Please select items and ensure quantities are positive.')
        return
      }
      const stock = stockLevels.find(s => s.item_id === line.item_id)
      if (!stock || stock.balance < line.qty_issued) {
        alert(`Insufficient stock for ${stock?.name || 'Selected Item'}. Available: ${stock?.balance || 0}`)
        return
      }
    }

    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      alert('You must be logged in to create a GIN')
      setLoading(false)
      return
    }

    // 1. Create GIN
    const { data: gin, error: ginError } = await supabase
      .from('gin')
      .insert([{
        ...formData,
        created_by: user.id
      }])
      .select()
      .single()

    if (ginError) {
      alert('Error creating GIN: ' + ginError.message)
      setLoading(false)
      return
    }

    // 2. Create GIN Items
    const ginItems = lines.map(line => ({
      gin_id: gin.id,
      item_id: line.item_id,
      qty_issued: line.qty_issued
    }))

    const { error: itemsError } = await supabase.from('gin_items').insert(ginItems)

    if (itemsError) {
      alert('Error saving items: ' + itemsError.message)
      setLoading(false)
      return
    }

    // 3. Update Stock Movements
    const movements = lines.map(line => ({
      item_id: line.item_id,
      type: 'OUT',
      quantity: line.qty_issued,
      reference: gin.gin_number
    }))

    const { error: movementError } = await supabase.from('stock_movements').insert(movements)

    if (movementError) {
      alert('Error updating stock: ' + movementError.message)
      setLoading(false)
      return
    }

    router.push('/gin')
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center gap-4">
        <Link href="/gin">
          <Button variant="outline" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Issue Goods (GIN)</h1>
          <p className="text-zinc-500 dark:text-zinc-400">Record stock issuance with real-time availability check.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-zinc-200 dark:border-zinc-800">
            <CardHeader>
              <CardTitle className="text-lg text-red-600 dark:text-red-400">Items to Issue</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {lines.map((line, index) => (
                <div key={index} className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-900/30 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2 space-y-2">
                       <Label>Item</Label>
                       <select 
                         className="flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:border-zinc-800 dark:bg-zinc-950"
                         value={line.item_id}
                         onChange={(e) => updateLine(index, 'item_id', e.target.value)}
                         required
                       >
                         <option value="">Select an item...</option>
                         {stockLevels.map(stock => (
                           <option key={stock.item_id} value={stock.item_id}>
                             {stock.name} (Avail: {stock.balance} {stock.unit})
                           </option>
                         ))}
                       </select>
                    </div>
                    <div className="space-y-2">
                       <Label>Qty to Issue</Label>
                       <Input 
                         type="number" 
                         value={line.qty_issued} 
                         onChange={(e) => updateLine(index, 'qty_issued', parseInt(e.target.value))}
                         min="1"
                         max={line.available_stock}
                         required
                       />
                       {line.available_stock !== undefined && (
                         <p className={cn("text-[10px] font-medium uppercase tracking-wider", line.qty_issued > line.available_stock ? "text-red-500" : "text-zinc-500")}>
                           Stock Available: {line.available_stock}
                         </p>
                       )}
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <Button 
                      type="button" 
                      variant="ghost" 
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                      onClick={() => removeLine(index)}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Remove Line
                    </Button>
                  </div>
                </div>
              ))}
              
              <Button type="button" variant="outline" className="w-full border-dashed" onClick={addLine}>
                <Plus className="w-4 h-4 mr-2" />
                Add Another Item
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-zinc-200 dark:border-zinc-800 sticky top-8">
            <CardHeader>
              <CardTitle className="text-lg">Issuance Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>GIN Number</Label>
                <Input value={formData.gin_number} readOnly className="bg-zinc-100 dark:bg-zinc-800 font-mono" />
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input 
                  type="date" 
                  value={formData.date} 
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Issued To (Dept/Project)</Label>
                <Input 
                  value={formData.issued_to} 
                  onChange={(e) => setFormData({...formData, issued_to: e.target.value})}
                  placeholder="e.g. Project Alpha"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Driver Name</Label>
                <Input 
                  value={formData.driver_name} 
                  onChange={(e) => setFormData({...formData, driver_name: e.target.value})}
                  placeholder="e.g. Michael Smith"
                />
              </div>
              <div className="space-y-2">
                <Label>Vehicle Number</Label>
                <Input 
                  value={formData.vehicle_no} 
                  onChange={(e) => setFormData({...formData, vehicle_no: e.target.value})}
                  placeholder="e.g. KCB 001Z"
                />
              </div>
              <div className="pt-4">
                <Button type="submit" className="w-full text-lg h-12 bg-red-600 hover:bg-red-700 text-white" disabled={loading}>
                  {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
                  Confirm Issue
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  )
}

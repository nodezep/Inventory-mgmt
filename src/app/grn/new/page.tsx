'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Save, 
  Loader2, 
  Package,
  History
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Item } from '@/types/database'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import Link from 'next/link'

interface GRNLine {
  item_id: string
  qty_received: number
  qty_damaged: number
  comments: string
}

export default function NewGRNPage() {
  const router = useRouter()
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    grn_number: `GRN-${Date.now().toString().slice(-6)}`,
    supplier: '',
    invoice_no: '',
    transport_details: '',
    date: new Date().toISOString().split('T')[0]
  })
  const [lines, setLines] = useState<GRNLine[]>([
    { item_id: '', qty_received: 0, qty_damaged: 0, comments: '' }
  ])

  useEffect(() => {
    async function fetchItems() {
      const { data } = await supabase.from('items').select('*').order('name')
      if (data) setItems(data)
    }
    fetchItems()
  }, [])

  const addLine = () => {
    setLines([...lines, { item_id: '', qty_received: 0, qty_damaged: 0, comments: '' }])
  }

  const removeLine = (index: number) => {
    if (lines.length > 1) {
      setLines(lines.filter((_, i) => i !== index))
    }
  }

  const updateLine = (index: number, field: keyof GRNLine, value: any) => {
    const newLines = [...lines]
    newLines[index] = { ...newLines[index], [field]: value }
    setLines(newLines)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (lines.some(l => !l.item_id || l.qty_received <= 0)) {
       alert('Please ensure all items are selected and quantities are positive.')
       return
    }

    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      alert('You must be logged in to create a GRN')
      setLoading(false)
      return
    }

    // 1. Create GRN
    const { data: grn, error: grnError } = await supabase
      .from('grn')
      .insert([{
        ...formData,
        created_by: user.id
      }])
      .select()
      .single()

    if (grnError) {
      alert('Error creating GRN: ' + grnError.message)
      setLoading(false)
      return
    }

    // 2. Create GRN Items
    const grnItems = lines.map(line => ({
      grn_id: grn.id,
      item_id: line.item_id,
      qty_received: line.qty_received,
      qty_damaged: line.qty_damaged,
      comments: line.comments
    }))

    const { error: itemsError } = await supabase.from('grn_items').insert(grnItems)

    if (itemsError) {
      alert('Error saving items: ' + itemsError.message)
      setLoading(false)
      return
    }

    // 3. Update Stock Movements
    const movements = lines.map(line => ({
      item_id: line.item_id,
      type: 'IN',
      quantity: line.qty_received,
      reference: grn.grn_number
    }))

    const { error: movementError } = await supabase.from('stock_movements').insert(movements)

    if (movementError) {
      alert('Error updating stock: ' + movementError.message)
      setLoading(false)
      return
    }

    router.push('/grn')
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center gap-4">
        <Link href="/grn">
          <Button variant="outline" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Create New GRN</h1>
          <p className="text-zinc-500 dark:text-zinc-400">Record incoming goods and update stock levels.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-zinc-200 dark:border-zinc-800">
            <CardHeader>
              <CardTitle className="text-lg">Received Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {lines.map((line, index) => (
                <div key={index} className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-900/30 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="md:col-span-2 space-y-2">
                       <Label>Item</Label>
                       <select 
                         className="flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:border-zinc-800 dark:bg-zinc-950"
                         value={line.item_id}
                         onChange={(e) => updateLine(index, 'item_id', e.target.value)}
                         required
                       >
                         <option value="">Select an item...</option>
                         {items.map(item => (
                           <option key={item.id} value={item.id}>{item.name} ({item.unit})</option>
                         ))}
                       </select>
                    </div>
                    <div className="space-y-2">
                       <Label>Qty Received</Label>
                       <Input 
                         type="number" 
                         value={line.qty_received} 
                         onChange={(e) => updateLine(index, 'qty_received', parseInt(e.target.value))}
                         min="1"
                         required
                       />
                    </div>
                    <div className="space-y-2">
                       <Label>Qty Damaged</Label>
                       <Input 
                         type="number" 
                         value={line.qty_damaged} 
                         onChange={(e) => updateLine(index, 'qty_damaged', parseInt(e.target.value))}
                         min="0"
                       />
                    </div>
                  </div>
                  <div className="flex gap-4 items-end">
                    <div className="flex-1 space-y-2">
                       <Label>Comments (Optional)</Label>
                       <Input 
                         value={line.comments} 
                         onChange={(e) => updateLine(index, 'comments', e.target.value)}
                         placeholder="e.g. Broken seal"
                       />
                    </div>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                      onClick={() => removeLine(index)}
                    >
                      <Trash2 className="w-4 h-4" />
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
              <CardTitle className="text-lg">Header Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>GRN Number</Label>
                <Input value={formData.grn_number} readOnly className="bg-zinc-100 dark:bg-zinc-800 font-mono" />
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
                <Label>Supplier Name</Label>
                <Input 
                  value={formData.supplier} 
                  onChange={(e) => setFormData({...formData, supplier: e.target.value})}
                  placeholder="e.g. Global Supplies Ltd"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Invoice / Delivery Note No.</Label>
                <Input 
                  value={formData.invoice_no} 
                  onChange={(e) => setFormData({...formData, invoice_no: e.target.value})}
                  placeholder="e.g. INV-12345"
                />
              </div>
              <div className="space-y-2">
                <Label>Transport Details</Label>
                <Input 
                  value={formData.transport_details} 
                  onChange={(e) => setFormData({...formData, transport_details: e.target.value})}
                  placeholder="e.g. Truck No. KAA 123X"
                />
              </div>
              <div className="pt-4">
                <Button type="submit" className="w-full text-lg h-12" disabled={loading}>
                  {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
                  Save GRN
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  )
}

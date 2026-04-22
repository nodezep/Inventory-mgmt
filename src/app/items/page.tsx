'use client'

import React, { useEffect, useState } from 'react'
import { Plus, Search, Edit2, Trash2, Loader2, Package } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Item } from '@/types/database'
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
import { Modal } from '@/components/ui/modal'
import { Label } from '@/components/ui/label'

export default function ItemsPage() {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentItem, setCurrentItem] = useState<Partial<Item> | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchItems()
  }, [])

  const fetchItems = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .order('name', { ascending: true })
    
    if (data) setItems(data)
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    
    const itemData = {
      name: currentItem?.name,
      description: currentItem?.description,
      unit: currentItem?.unit,
      minimum_stock: Number(currentItem?.minimum_stock) || 0,
    }

    if (currentItem?.id) {
      await supabase.from('items').update(itemData).eq('id', currentItem.id)
    } else {
      await supabase.from('items').insert([itemData])
    }

    setIsModalOpen(false)
    setCurrentItem(null)
    fetchItems()
    setSubmitting(false)
  }

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    item.description?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Item Management</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">Register and organize your inventory items.</p>
        </div>
        <Button onClick={() => { setCurrentItem({}); setIsModalOpen(true); }} className="shrink-0">
          <Plus className="w-4 h-4 mr-2" />
          Add New Item
        </Button>
      </div>

      <Card className="border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
        <CardHeader className="bg-zinc-50/50 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <Input 
              placeholder="Search items..." 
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
                <TableHead>Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Min. Stock</TableHead>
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
              ) : filteredItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-zinc-500 italic">
                    No items found.
                  </TableCell>
                </TableRow>
              ) : filteredItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium text-zinc-900 dark:text-zinc-100">{item.name}</TableCell>
                  <TableCell className="text-zinc-500 dark:text-zinc-400">{item.description || '-'}</TableCell>
                  <TableCell>{item.unit}</TableCell>
                  <TableCell>{item.minimum_stock}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                       <Button 
                         variant="ghost" 
                         size="sm" 
                         onClick={() => { setCurrentItem(item); setIsModalOpen(true); }}
                       >
                         <Edit2 className="w-4 h-4" />
                       </Button>
                       <Button 
                         variant="ghost" 
                         size="sm" 
                         className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                         onClick={async () => {
                           if(confirm('Are you sure you want to delete this item?')) {
                             await supabase.from('items').delete().eq('id', item.id)
                             fetchItems()
                           }
                         }}
                       >
                         <Trash2 className="w-4 h-4" />
                       </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={currentItem?.id ? 'Edit Item' : 'Add New Item'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Item Name</Label>
            <Input 
              id="name" 
              required 
              value={currentItem?.name || ''} 
              onChange={e => setCurrentItem({...currentItem, name: e.target.value})}
              placeholder="e.g. Printer Paper A4"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Input 
              id="description" 
              value={currentItem?.description || ''} 
              onChange={e => setCurrentItem({...currentItem, description: e.target.value})}
              placeholder="e.g. 80gsm, 500 sheets per ream"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="unit">Unit of Measure</Label>
              <Input 
                id="unit" 
                required 
                value={currentItem?.unit || ''} 
                onChange={e => setCurrentItem({...currentItem, unit: e.target.value})}
                placeholder="e.g. Pcs, Box, Kg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="min_stock">Minimum Stock</Label>
              <Input 
                id="min_stock" 
                type="number" 
                required 
                value={currentItem?.minimum_stock || 0} 
                onChange={e => setCurrentItem({...currentItem, minimum_stock: parseInt(e.target.value)})}
              />
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={submitting}>
              {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {currentItem?.id ? 'Update Item' : 'Create Item'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export type Profile = {
  id: string
  full_name: string | null
  role: 'Admin' | 'Store Keeper'
  created_at: string
}

export type Item = {
  id: string
  name: string
  description: string | null
  unit: string
  minimum_stock: number
  created_at: string
}

export type GRN = {
  id: string
  grn_number: string
  supplier: string
  invoice_no: string | null
  transport_details: string | null
  date: string
  created_by: string
  created_at: string
}

export type GRNItem = {
  id: string
  grn_id: string
  item_id: string
  qty_received: number
  qty_damaged: number
  comments: string | null
}

export type GIN = {
  id: string
  gin_number: string
  issued_to: string
  vehicle_no: string | null
  driver_name: string | null
  date: string
  created_by: string
  created_at: string
}

export type GINItem = {
  id: string
  gin_id: string
  item_id: string
  qty_issued: number
}

export type StockMovement = {
  id: string
  item_id: string
  date: string
  type: 'IN' | 'OUT'
  quantity: number
  reference: string
}

export type StockLevel = {
  item_id: string
  name: string
  unit: string
  minimum_stock: number
  total_in: number
  total_out: number
  balance: number
}

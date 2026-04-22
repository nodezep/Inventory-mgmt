-- 1. Profiles Table (for Role-based Auth)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  role TEXT CHECK (role IN ('Admin', 'Store Keeper')) DEFAULT 'Store Keeper',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Items Table
CREATE TABLE items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  unit TEXT NOT NULL, -- e.g., 'pcs', 'kg', 'liters'
  minimum_stock INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. GRN (Goods Received Note)
CREATE TABLE grn (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  grn_number TEXT UNIQUE NOT NULL,
  supplier TEXT NOT NULL,
  invoice_no TEXT,
  transport_details TEXT,
  date DATE DEFAULT CURRENT_DATE NOT NULL,
  created_by UUID REFERENCES auth.users NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. GRN Items
CREATE TABLE grn_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  grn_id UUID REFERENCES grn ON DELETE CASCADE NOT NULL,
  item_id UUID REFERENCES items NOT NULL,
  qty_received INTEGER NOT NULL CHECK (qty_received > 0),
  qty_damaged INTEGER DEFAULT 0 CHECK (qty_damaged >= 0),
  comments TEXT
);

-- 5. GIN (Goods Issue Note)
CREATE TABLE gin (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  gin_number TEXT UNIQUE NOT NULL,
  issued_to TEXT NOT NULL,
  vehicle_no TEXT,
  driver_name TEXT,
  date DATE DEFAULT CURRENT_DATE NOT NULL,
  created_by UUID REFERENCES auth.users NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 6. GIN Items
CREATE TABLE gin_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  gin_id UUID REFERENCES gin ON DELETE CASCADE NOT NULL,
  item_id UUID REFERENCES items NOT NULL,
  qty_issued INTEGER NOT NULL CHECK (qty_issued > 0)
);

-- 7. Stock Movements
CREATE TABLE stock_movements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  item_id UUID REFERENCES items ON DELETE CASCADE NOT NULL,
  date TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  type TEXT CHECK (type IN ('IN', 'OUT')) NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  reference TEXT NOT NULL -- e.g., 'GRN-001' or 'GIN-001'
);

-- Views for dynamic stock calculation
CREATE VIEW stock_levels AS
SELECT 
    i.id as item_id,
    i.name,
    i.unit,
    i.minimum_stock,
    COALESCE(SUM(CASE WHEN sm.type = 'IN' THEN sm.quantity ELSE 0 END), 0) as total_in,
    COALESCE(SUM(CASE WHEN sm.type = 'OUT' THEN sm.quantity ELSE 0 END), 0) as total_out,
    (COALESCE(SUM(CASE WHEN sm.type = 'IN' THEN sm.quantity ELSE 0 END), 0) - 
     COALESCE(SUM(CASE WHEN sm.type = 'OUT' THEN sm.quantity ELSE 0 END), 0)) as balance
FROM items i
LEFT JOIN stock_movements sm ON i.id = sm.item_id
GROUP BY i.id, i.name, i.unit, i.minimum_stock;

-- RLS (Row Level Security) - Basic setup
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE grn ENABLE ROW LEVEL SECURITY;
ALTER TABLE grn_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE gin ENABLE ROW LEVEL SECURITY;
ALTER TABLE gin_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;

-- Policies (Allow all authenticated users for simplicity in prototype, or restrict by role)
CREATE POLICY "Public profiles are viewable by everyone." ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile." ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Authenticated users can manage items" ON items FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can manage GRNs" ON grn FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can manage GRN items" ON grn_items FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can manage GINs" ON gin FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can manage GIN items" ON gin_items FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can manage stock movements" ON stock_movements FOR ALL USING (auth.role() = 'authenticated');

-- Trigger to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', 'Store Keeper');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ====================================================================
-- ZTOZ MULTI-VENDOR MARKETPLACE - PRODUCTION SUPABASE / POSTGRESQL SCHEMA
-- Fully relational architecture with Row Level Security (RLS) Policies
-- ====================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. ENUMS
CREATE TYPE user_role AS ENUM ('customer', 'seller', 'admin');
CREATE TYPE store_status AS ENUM ('pending', 'approved', 'rejected', 'suspended');
CREATE TYPE product_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE payment_method AS ENUM ('cod', 'easypaisa', 'jazzcash', 'bank_transfer');
CREATE TYPE payment_status AS ENUM ('Pending', 'Awaiting Proof', 'Verified', 'Paid');
CREATE TYPE order_status AS ENUM ('Received', 'Confirmed', 'Processing', 'Dispatched', 'Out for Delivery', 'Delivered', 'Cancelled');
CREATE TYPE fulfillment_status AS ENUM ('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled');
CREATE TYPE payout_status AS ENUM ('pending', 'paid', 'rejected');

-- 3. USERS TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(50),
  role user_role DEFAULT 'customer',
  avatar_url TEXT,
  is_email_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. STORES TABLE (Multi-Vendor Independent Stores)
CREATE TABLE IF NOT EXISTS public.stores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  store_name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  tagline VARCHAR(255),
  description TEXT,
  logo_url TEXT,
  banner_url TEXT,
  phone VARCHAR(50) NOT NULL,
  whatsapp VARCHAR(50) NOT NULL,
  email VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  address TEXT NOT NULL,
  departments TEXT[] DEFAULT '{}',
  return_policy TEXT,
  shipping_policy TEXT,
  business_registration VARCHAR(100),
  tax_id VARCHAR(100),
  status store_status DEFAULT 'pending',
  commission_rate NUMERIC(5,2) DEFAULT 8.00,
  rating NUMERIC(3,2) DEFAULT 5.00,
  review_count INT DEFAULT 0,
  total_sales NUMERIC(12,2) DEFAULT 0,
  total_earnings NUMERIC(12,2) DEFAULT 0,
  payouts_pending NUMERIC(12,2) DEFAULT 0,
  bank_title VARCHAR(255),
  bank_account_number VARCHAR(100),
  bank_name VARCHAR(255),
  easypaisa_number VARCHAR(50),
  jazzcash_number VARCHAR(50),
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(150) NOT NULL UNIQUE,
  slug VARCHAR(150) NOT NULL UNIQUE,
  icon_name VARCHAR(100),
  description TEXT,
  image_url TEXT,
  subcategories TEXT[] DEFAULT '{}',
  display_order INT DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. PRODUCTS TABLE (Store-Owned Items)
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  brand VARCHAR(100) NOT NULL,
  model VARCHAR(100) NOT NULL,
  category VARCHAR(100) NOT NULL,
  sub_category VARCHAR(100),
  generation VARCHAR(50),
  processor VARCHAR(150),
  processor_gen VARCHAR(50),
  ram VARCHAR(50),
  ram_type VARCHAR(50),
  storage VARCHAR(50),
  storage_type VARCHAR(50),
  display_size VARCHAR(50),
  resolution VARCHAR(50),
  graphics VARCHAR(150),
  os VARCHAR(100),
  keyboard VARCHAR(100),
  battery_health VARCHAR(50),
  battery_backup VARCHAR(50),
  condition VARCHAR(50) DEFAULT 'Brand New',
  warranty VARCHAR(100) DEFAULT '7 Days Replacement',
  sku VARCHAR(100) UNIQUE NOT NULL,
  stock INT NOT NULL DEFAULT 1,
  price NUMERIC(12,2) NOT NULL,
  market_price NUMERIC(12,2),
  is_featured BOOLEAN DEFAULT FALSE,
  is_wholesale_available BOOLEAN DEFAULT FALSE,
  wholesale_min_qty INT,
  wholesale_price NUMERIC(12,2),
  description TEXT,
  includes TEXT[] DEFAULT '{}',
  ports TEXT,
  weight VARCHAR(50),
  color VARCHAR(50) DEFAULT 'Black',
  images TEXT[] DEFAULT '{}',
  custom_specs JSONB DEFAULT '[]',
  rating NUMERIC(3,2) DEFAULT 5.00,
  review_count INT DEFAULT 0,
  badge VARCHAR(50),
  approval_status product_status DEFAULT 'approved',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. ORDERS TABLE (Master Orders)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id VARCHAR(50) UNIQUE NOT NULL,
  customer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  customer_name VARCHAR(255) NOT NULL,
  customer_mobile VARCHAR(50) NOT NULL,
  customer_whatsapp VARCHAR(50) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  customer_address TEXT NOT NULL,
  customer_city VARCHAR(100) NOT NULL,
  customer_province VARCHAR(100) NOT NULL,
  customer_postal_code VARCHAR(50),
  customer_notes TEXT,
  subtotal NUMERIC(12,2) NOT NULL,
  shipping_fee NUMERIC(12,2) DEFAULT 0,
  discount NUMERIC(12,2) DEFAULT 0,
  grand_total NUMERIC(12,2) NOT NULL,
  payment_method payment_method DEFAULT 'cod',
  payment_status payment_status DEFAULT 'Pending',
  payment_proof TEXT,
  order_status order_status DEFAULT 'Received',
  courier_name VARCHAR(100),
  tracking_number VARCHAR(100),
  tracking_logs JSONB DEFAULT '[]',
  store_ids UUID[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. ORDER ITEMS TABLE (Vendor-Specific Item Line)
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_name VARCHAR(255) NOT NULL,
  price NUMERIC(12,2) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  image TEXT,
  specs TEXT,
  category VARCHAR(100),
  fulfillment_status fulfillment_status DEFAULT 'Pending',
  courier_name VARCHAR(100),
  tracking_number VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. SELLER PAYOUTS
CREATE TABLE IF NOT EXISTS public.seller_payouts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount NUMERIC(12,2) NOT NULL,
  status payout_status DEFAULT 'pending',
  payout_method VARCHAR(50) NOT NULL,
  account_details TEXT NOT NULL,
  reference VARCHAR(150),
  notes TEXT,
  requested_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

-- 10. REVIEWS & RATINGS
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  user_name VARCHAR(255) NOT NULL,
  user_city VARCHAR(100),
  rating INT CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  verified_purchase BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. EMAIL DISPATCH & OUTBOX LOGS
CREATE TABLE IF NOT EXISTS public.email_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipient VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  email_type VARCHAR(100) DEFAULT 'General',
  status VARCHAR(50) DEFAULT 'Sent',
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. TELEMETRY & VISITOR ACTIVITY
CREATE TABLE IF NOT EXISTS public.telemetry_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type VARCHAR(100) NOT NULL,
  data JSONB DEFAULT '{}',
  user_city VARCHAR(100) DEFAULT 'Pakistan',
  device VARCHAR(100) DEFAULT 'Desktop',
  url TEXT,
  referrer TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seller_payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.telemetry_events ENABLE ROW LEVEL SECURITY;

-- Helper functions to check role
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Profiles: Users can view all public profiles, update ONLY their own
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update only their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Stores: Anyone can view approved stores. Sellers can manage ONLY their own store. Admins manage all.
CREATE POLICY "Approved stores are viewable by everyone" ON public.stores
  FOR SELECT USING (status = 'approved' OR seller_id = auth.uid() OR public.is_admin());

CREATE POLICY "Sellers can insert their own store" ON public.stores
  FOR INSERT WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update only their own store" ON public.stores
  FOR UPDATE USING (auth.uid() = seller_id OR public.is_admin());

-- Products: Approved products viewable by everyone. Sellers can CRUD only their own products.
CREATE POLICY "Approved products viewable by everyone" ON public.products
  FOR SELECT USING (approval_status = 'approved' OR seller_id = auth.uid() OR public.is_admin());

CREATE POLICY "Sellers can create products for their store" ON public.products
  FOR INSERT WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update their own products" ON public.products
  FOR UPDATE USING (auth.uid() = seller_id OR public.is_admin());

CREATE POLICY "Sellers can delete their own products" ON public.products
  FOR DELETE USING (auth.uid() = seller_id OR public.is_admin());

-- Orders: Customer can view their own orders. Admins can view all orders.
CREATE POLICY "Customers can view their own orders" ON public.orders
  FOR SELECT USING (customer_id = auth.uid() OR public.is_admin());

CREATE POLICY "Anyone can create orders" ON public.orders
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can update orders" ON public.orders
  FOR UPDATE USING (public.is_admin());

-- Order Items: Sellers can view and update fulfillment status for their own store items only!
CREATE POLICY "Sellers can view items for their store" ON public.order_items
  FOR SELECT USING (seller_id = auth.uid() OR public.is_admin());

CREATE POLICY "Sellers can update fulfillment for their store items" ON public.order_items
  FOR UPDATE USING (seller_id = auth.uid() OR public.is_admin());

-- Payouts: Sellers can view & request their own payouts
CREATE POLICY "Sellers can view own payouts" ON public.seller_payouts
  FOR SELECT USING (seller_id = auth.uid() OR public.is_admin());

CREATE POLICY "Sellers can create payout requests" ON public.seller_payouts
  FOR INSERT WITH CHECK (seller_id = auth.uid());

CREATE POLICY "Admins can manage payouts" ON public.seller_payouts
  FOR UPDATE USING (public.is_admin());

-- Reviews: Viewable by all, insertable by authenticated customers
CREATE POLICY "Reviews viewable by everyone" ON public.reviews
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create reviews" ON public.reviews
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Telemetry & Email Logs: Admins only for select, open insert for system tracking
CREATE POLICY "Public insert telemetry" ON public.telemetry_events
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admin view telemetry" ON public.telemetry_events
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admin view email logs" ON public.email_logs
  FOR SELECT USING (public.is_admin());

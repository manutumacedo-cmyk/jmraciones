-- ============================================================================
-- Fase 4: Auth + User Addresses + Payment Methods
-- ============================================================================

-- ALTER TABLE users — Agregar campos para usuario
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS phone VARCHAR(20);
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS ci VARCHAR(20);
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS banco VARCHAR(100);
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS numero_cuenta VARCHAR(50);
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();

-- CREATE TABLE user_addresses — Direcciones del usuario
CREATE TABLE IF NOT EXISTS user_addresses (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  label VARCHAR(50) NOT NULL, -- "Casa", "Trabajo", etc.
  address VARCHAR(200) NOT NULL,
  city VARCHAR(50) NOT NULL,
  postal_code VARCHAR(20) NOT NULL,
  phone VARCHAR(20),
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, label)
);

-- Índices para user_addresses
CREATE INDEX IF NOT EXISTS idx_user_addresses_user_id ON user_addresses(user_id);
CREATE INDEX IF NOT EXISTS idx_user_addresses_default ON user_addresses(user_id, is_default);

-- ============================================================================
-- RLS Policies — user_addresses
-- ============================================================================

ALTER TABLE user_addresses ENABLE ROW LEVEL SECURITY;

-- Los usuarios solo ven sus propias direcciones
CREATE POLICY "Users see own addresses" ON user_addresses
  FOR SELECT
  USING (auth.uid() = user_id);

-- Los usuarios pueden crear direcciones
CREATE POLICY "Users insert own addresses" ON user_addresses
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Los usuarios pueden actualizar sus propias direcciones
CREATE POLICY "Users update own addresses" ON user_addresses
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Los usuarios pueden eliminar sus propias direcciones
CREATE POLICY "Users delete own addresses" ON user_addresses
  FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- Actualizar órdenes con dirección de envío
-- ============================================================================

-- Si la tabla 'orders' no tiene shipping_address_id, agregar
ALTER TABLE IF EXISTS orders ADD COLUMN IF NOT EXISTS shipping_address_id BIGINT REFERENCES user_addresses(id) ON DELETE SET NULL;

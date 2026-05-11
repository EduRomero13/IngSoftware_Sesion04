-- Agregar columna recibo_id a citas para relacion bidireccional
ALTER TABLE citas ADD COLUMN IF NOT EXISTS recibo_id INTEGER REFERENCES recibos(id) ON DELETE SET NULL;

-- Índice para búsquedas rápidas
CREATE INDEX IF NOT EXISTS idx_citas_recibo ON citas(recibo_id);

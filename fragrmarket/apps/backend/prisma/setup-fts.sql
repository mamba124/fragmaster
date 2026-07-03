-- Enable extensions for full-text search and trigram (fuzzy) search.
-- Idempotent — safe to run repeatedly.

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Trigram index for fuzzy fragrance search (catches typos)
CREATE INDEX IF NOT EXISTS idx_fragrances_name_trgm
  ON fragrances USING gin (name gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_fragrances_brand_trgm
  ON fragrances USING gin (brand gin_trgm_ops);

-- Full-text search index on a computed expression (Russian + English)
CREATE INDEX IF NOT EXISTS idx_fragrances_fts
  ON fragrances USING gin (
    (
      to_tsvector('simple', coalesce(name, '') || ' ' || coalesce(brand, '') || ' ' || coalesce(description, ''))
    )
  );

-- Trigram index for listing descriptions
CREATE INDEX IF NOT EXISTS idx_listings_description_trgm
  ON listings USING gin (description gin_trgm_ops);

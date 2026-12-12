CREATE TABLE IF NOT EXISTS products (
    id integer PRIMARY KEY CHECK (id >= 0),
    name text NOT NULL,
    brand text NOT NULL,
    colour text NOT NULL,
    material text NOT NULL,
    style text NOT NULL,
    category text NOT NULL,
    rating numeric(3,2) NOT NULL CHECK (rating BETWEEN 0 AND 5),
    quality smallint NOT NULL CHECK (quality BETWEEN 0 AND 100)
);

CREATE TABLE IF NOT EXISTS retailers (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS listings (
    id text PRIMARY KEY,
    product_id integer NOT NULL REFERENCES products(id),
    retailer_id bigint NOT NULL REFERENCES retailers(id),
    seller text NOT NULL,
    url text NOT NULL CHECK (url LIKE 'https://%'),
    delivery_days integer NOT NULL CHECK (delivery_days >= 0),
    return_days integer NOT NULL CHECK (return_days >= 0)
);

-- Each row is one complete inventory snapshot. An empty array means sold out.
CREATE TABLE IF NOT EXISTS observations (
    listing_id text NOT NULL REFERENCES listings(id),
    observed_at timestamptz NOT NULL,
    price_inr integer NOT NULL CHECK (price_inr > 0),
    sizes text[] NOT NULL CHECK (
        sizes <@ ARRAY['XS','S','M','L','XL']::text[]
        AND array_position(sizes, NULL) IS NULL
    ),
    PRIMARY KEY (listing_id, observed_at)
);

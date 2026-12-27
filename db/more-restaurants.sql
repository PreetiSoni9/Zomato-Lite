-- Made-up sample restaurants. Only the ones not already in the table are added,
-- so this is safe to run again.
INSERT INTO restaurants (name, cuisine, area)
SELECT sample.name, sample.cuisine, sample.area
FROM (VALUES
  (1, 'Samosa Stop',    'Snacks',       'Sector 17'),
  (2, 'Paneer Point',   'North Indian', 'Sector 22'),
  (3, 'Seekh & Smoke',  'Kebabs',       'Sector 35'),
  (4, 'Taco Tadka',     'Mexican',      'Sector 8'),
  (5, 'The Wrap Shack', 'Wraps',        'Sector 26')
) AS sample (position, name, cuisine, area)
WHERE NOT EXISTS (
  SELECT 1 FROM restaurants WHERE restaurants.name = sample.name
)
ORDER BY sample.position;

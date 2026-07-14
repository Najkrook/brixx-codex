insert into public.reference_projects (id, slug, title, location, description, status, featured_position, published_at)
overriding system value values
  (1, 'lighthouse-by-uni3-geely', 'Lighthouse by Uni3 Geely', 'Göteborg', 'Bahama 4,5 × 4,5 m · ClickitUp · Integrerad värme och belysning', 'published', 1, '2026-07-06T08:00:00Z'),
  (2, 'smygehus-havsbad', 'Smygehus havsbad', 'Trelleborg', 'Bahama Jumbrella XL 7 × 7 m · ClickitUp · Magic Light och kvartsvärme', 'published', 2, '2026-07-05T08:00:00Z'),
  (3, 'kavlinge-golfklubb', 'Kävlinge Golfklubb', 'Kävlinge', 'Bahama Jumbrella 4 × 4 m · Hängrännor och måttanpassad lösning', 'published', 3, '2026-07-04T08:00:00Z'),
  (4, 'escama', 'Escama', 'Malmö', 'ClickitUp höj- och sänkbart vindskydd för en flexibel uteservering mitt i staden', 'published', null, '2026-07-03T08:00:00Z'),
  (5, 'bryggan-kallbadhus', 'Bryggan Kallbadhus', 'Skanör', 'Bahama-parasoller med integrerad värme och ClickitUp mot den öppna kusten', 'published', null, '2026-07-02T08:00:00Z'),
  (6, 'hotel-flora', 'Hotel Flora', 'Göteborg', 'Ett fristående Bahama-parasoll som skapar ett tydligt och välkomnande uterum', 'published', null, '2026-07-01T08:00:00Z')
on conflict (id) do nothing;

select setval(pg_get_serial_sequence('public.reference_projects', 'id'), greatest((select max(id) from public.reference_projects), 1));

insert into public.reference_images (project_id, storage_path, public_url, alt_text, sort_order, is_cover) values
  (1, 'seed/project-lighthouse.webp', '/images/project-lighthouse.webp', 'Lighthouse by Uni3 Geely i Göteborg', 0, true),
  (2, 'seed/project-smygehus.webp', '/images/project-smygehus.webp', 'Smygehus havsbad i Trelleborg', 0, true),
  (3, 'seed/project-kavlinge.webp', '/images/project-kavlinge.webp', 'Kävlinge Golfklubb i Kävlinge', 0, true),
  (4, 'seed/page-escama.webp', '/images/page-escama.webp', 'Escama i Malmö', 0, true),
  (5, 'seed/page-kallbadhus.webp', '/images/page-kallbadhus.webp', 'Bryggan Kallbadhus i Skanör', 0, true),
  (6, 'seed/page-hotel-flora.webp', '/images/page-hotel-flora.webp', 'Hotel Flora i Göteborg', 0, true)
on conflict (storage_path) do nothing;

insert into public.reference_project_products (project_id, product_slug) values
  (1, 'parasoller'), (1, 'vindskydd'), (1, 'varme'),
  (2, 'parasoller'), (2, 'vindskydd'), (2, 'varme'),
  (3, 'parasoller'), (4, 'vindskydd'),
  (5, 'parasoller'), (5, 'vindskydd'), (5, 'varme'),
  (6, 'parasoller')
on conflict do nothing;

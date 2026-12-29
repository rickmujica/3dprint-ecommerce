-- Dos modelos multicolor más (cupcake y hongo kawaii, diseño propio) para mostrar la edición de colores por parte.
-- Los GLB y miniaturas están en public/demo (se sirven con el sitio). Pegar en el SQL Editor de Supabase.
-- Regenerar los GLB y las STL por color: npm run demo-multicolor-extra
insert into public.models
  (slug, title, description, category, tags, license, glb_url, thumbnail_url, size_x_mm, size_y_mm, size_z_mm, base_price, featured, published, color_zones)
values
  ('cupcake-chispas', 'Cupcake con chispas', 'Cupcake decorativo multicolor en 4 partes: pirotín, crema, cereza y chispas. Elegí los colores originales o armá tu combinación.', 'Figuras', '{cupcake,multicolor,figura,regalo}', 'own', '/demo/cupcake-chispas.glb', '/demo/cupcake-chispas.webp', 47, 47, 64, 30000, true, true,
   '[{"name": "Pirotín", "color": "magenta", "material": "Pirotín"}, {"name": "Crema", "color": "blanco", "material": "Crema"}, {"name": "Cereza", "color": "rojo", "material": "Cereza"}, {"name": "Chispas", "color": "amarillo", "material": "Chispas"}]'::jsonb),
  ('hongo-kawaii', 'Hongo kawaii', 'Hongo con carita en 4 partes: sombrero, lunares, tallo y carita. Probá cambiar el color de cada parte antes de pedirlo.', 'Figuras', '{hongo,multicolor,figura,kawaii}', 'own', '/demo/hongo-kawaii.glb', '/demo/hongo-kawaii.webp', 51, 51, 50, 30000, true, true,
   '[{"name": "Sombrero", "color": "rojo", "material": "Sombrero"}, {"name": "Lunares", "color": "blanco", "material": "Lunares"}, {"name": "Tallo", "color": "piel", "material": "Tallo"}, {"name": "Carita", "color": "negro", "material": "Carita"}]'::jsonb)
on conflict (slug) do nothing;

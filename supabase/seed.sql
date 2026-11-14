-- ==============================================================================
-- RAC SHARED RESOURCE RESERVATION SYSTEM
-- SEED DATA: 10 Bilik Mesyuarat & Peralatan IT (PRD Seksyen 5)
-- ==============================================================================

-- 1. 10 Bilik Mesyuarat
insert into public.resources (id, name, type, capacity, location, facilities, total_quantity, status)
values
  ('11111111-1111-1111-1111-000000000001', 'Bilik Mesyuarat 1', 'meeting_room', 6, 'Aras 1', 'Whiteboard, TV Display', 1, 'active'),
  ('11111111-1111-1111-1111-000000000002', 'Bilik Mesyuarat 2', 'meeting_room', 8, 'Aras 1', 'Whiteboard, TV Display', 1, 'active'),
  ('11111111-1111-1111-1111-000000000003', 'Bilik Mesyuarat 3', 'meeting_room', 8, 'Aras 1', 'Whiteboard, Smart TV', 1, 'active'),
  ('11111111-1111-1111-1111-000000000004', 'Bilik Mesyuarat 4', 'meeting_room', 10, 'Aras 2', 'Whiteboard, TV Display, Audio Conference', 1, 'active'),
  ('11111111-1111-1111-1111-000000000005', 'Bilik Mesyuarat 5', 'meeting_room', 10, 'Aras 2', 'Whiteboard, TV Display, Video Conference', 1, 'active'),
  ('11111111-1111-1111-1111-000000000006', 'Bilik Mesyuarat 6', 'meeting_room', 12, 'Aras 2', 'Whiteboard, TV Display, Polycom', 1, 'active'),
  ('11111111-1111-1111-1111-000000000007', 'Bilik Mesyuarat 7', 'meeting_room', 12, 'Aras 3', 'Whiteboard, TV Display, Video Conference', 1, 'active'),
  ('11111111-1111-1111-1111-000000000008', 'Bilik Mesyuarat 8', 'meeting_room', 20, 'Aras 3', 'Projector Built-in, Sound System, Whiteboard', 1, 'active'),
  ('11111111-1111-1111-1111-000000000009', 'Bilik Mesyuarat 9', 'meeting_room', 30, 'Aras 4', 'Dual Projector, PA System, Wireless Mic', 1, 'active'),
  ('11111111-1111-1111-1111-000000000010', 'Bilik Mesyuarat 10 / Dewan', 'meeting_room', 50, 'Aras 4', 'Stage, Full PA System, Dual Screen, Rostrum', 1, 'active')
on conflict (id) do nothing;

-- 2. Peralatan IT
insert into public.resources (id, name, type, capacity, location, facilities, total_quantity, status)
values
  ('22222222-2222-2222-2222-000000000001', 'Projector', 'equipment', null, 'Kaunter IT Aras 1', 'HDMI, VGA, Remote', 5, 'active'),
  ('22222222-2222-2222-2222-000000000002', 'Laptop', 'equipment', null, 'Kaunter IT Aras 1', 'Intel i7, 16GB RAM, Windows 11 Pro', 8, 'active'),
  ('22222222-2222-2222-2222-000000000003', 'Kamera', 'equipment', null, 'Bilik IT Media Aras 2', '4K Video, Tripod, 2x Battery', 3, 'active'),
  ('22222222-2222-2222-2222-000000000004', 'Green Screen', 'equipment', null, 'Bilik IT Media Aras 2', 'Portable collapsible frame 2x2m', 2, 'active'),
  ('22222222-2222-2222-2222-000000000005', 'Lampu / Lighting Kit', 'equipment', null, 'Bilik IT Media Aras 2', '2x Softbox LED Kit dengan stand', 4, 'active')
on conflict (id) do nothing;

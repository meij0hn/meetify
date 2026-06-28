-- Dihasilkan otomatis oleh scripts/gen-seed.ts — JANGAN diedit manual.
DELETE FROM bookings;
DELETE FROM users;
DELETE FROM rooms;
DELETE FROM sqlite_sequence WHERE name IN ('rooms','users','bookings');

INSERT INTO rooms (id, name, location, capacity, facilities, color, is_active) VALUES (1, 'Ruang Garuda', 'Lantai 3 — Sayap Timur', 12, '["Proyektor","TV 55\"","Whiteboard","VC"]', '#4f46e5', 1);
INSERT INTO rooms (id, name, location, capacity, facilities, color, is_active) VALUES (2, 'Ruang Elang', 'Lantai 3 — Sayap Barat', 6, '["TV 43\"","Whiteboard"]', '#0891b2', 1);
INSERT INTO rooms (id, name, location, capacity, facilities, color, is_active) VALUES (3, 'Ruang Rajawali', 'Lantai 5 — Pusat', 20, '["Proyektor","Sound System","VC","Podium"]', '#16a34a', 1);
INSERT INTO rooms (id, name, location, capacity, facilities, color, is_active) VALUES (4, 'Ruang Merpati', 'Lantai 2 — Dekat Lobby', 4, '["TV 43\""]', '#d97706', 1);

INSERT INTO users (id, name, username, email, department, password, role) VALUES (1, 'Meijohn', 'tmj', 'tmj@yopmail.com', 'Admin IT', 'pbkdf2$100000$d4b66da583a74109679542ad119f72b8$49a51a01fa5308969d4707ffa84623a33c33091bf250669d27a2fac07b20ef17', 'admin');
INSERT INTO users (id, name, username, email, department, password, role) VALUES (2, 'Admin Grafindo 1', 'admingrafindo1', 'asniahramadani@gmail.com', 'Customer Service', 'pbkdf2$100000$b1ec4f55440488c2f7ccf056af61e83c$3df115329ac05216576e1395aea0a75841c3eaebaea202048fab459ed1953399', 'admin');
INSERT INTO users (id, name, username, email, department, password, role) VALUES (3, 'Admin Grafindo 2', 'admingrafindo2', 'admin@gmail.com', 'Customer Service', 'pbkdf2$100000$de7cdbe07b8281c24581bb079f328137$bf4a95000dc636ef6416c23af7695ab69b5991bcbcac23b0ba65b2699aef599c', 'admin');
INSERT INTO users (id, name, username, email, department, password, role) VALUES (4, 'Booker', 'booker', 'bookergrafindo@gmail.com', 'Booker Grafindo', 'pbkdf2$100000$053ced02313309834335c19c7216cc7d$741af544e4490a4ad7015e888fdd22097226ae68cabf7ffe800aa4dfba9d934f', 'booker');

INSERT INTO bookings (room_id, user_id, title, description, start_time, end_time, status) VALUES (1, 1, 'Sprint Planning Q3', 'Perencanaan sprint tim produk', '2026-06-28T02:00:00.000Z', '2026-06-28T03:30:00.000Z', 'confirmed');
INSERT INTO bookings (room_id, user_id, title, description, start_time, end_time, status) VALUES (1, 2, 'Tech Review', '', '2026-06-28T06:00:00.000Z', '2026-06-28T07:00:00.000Z', 'confirmed');
INSERT INTO bookings (room_id, user_id, title, description, start_time, end_time, status) VALUES (3, 3, 'Town Hall Bulanan', 'All-hands meeting', '2026-06-28T08:00:00.000Z', '2026-06-28T09:30:00.000Z', 'confirmed');
INSERT INTO bookings (room_id, user_id, title, description, start_time, end_time, status) VALUES (2, 4, 'Interview Kandidat', '', '2026-06-28T04:00:00.000Z', '2026-06-28T05:00:00.000Z', 'confirmed');

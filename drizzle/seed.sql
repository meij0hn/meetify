-- Dihasilkan otomatis oleh scripts/gen-seed.ts — JANGAN diedit manual.
DELETE FROM bookings;
DELETE FROM users;
DELETE FROM rooms;
DELETE FROM sqlite_sequence WHERE name IN ('rooms','users','bookings');

INSERT INTO rooms (id, name, location, capacity, facilities, color, is_active) VALUES (1, 'Ruang Garuda', 'Lantai 3 — Sayap Timur', 12, '["Proyektor","TV 55\"","Whiteboard","VC"]', '#4f46e5', 1);
INSERT INTO rooms (id, name, location, capacity, facilities, color, is_active) VALUES (2, 'Ruang Elang', 'Lantai 3 — Sayap Barat', 6, '["TV 43\"","Whiteboard"]', '#0891b2', 1);
INSERT INTO rooms (id, name, location, capacity, facilities, color, is_active) VALUES (3, 'Ruang Rajawali', 'Lantai 5 — Pusat', 20, '["Proyektor","Sound System","VC","Podium"]', '#16a34a', 1);
INSERT INTO rooms (id, name, location, capacity, facilities, color, is_active) VALUES (4, 'Ruang Merpati', 'Lantai 2 — Dekat Lobby', 4, '["TV 43\""]', '#d97706', 1);

INSERT INTO users (id, name, username, email, department, password, role) VALUES (1, 'Meijohn', 'tmj', 'tmj@yopmail.com', 'Admin IT', 'pbkdf2$100000$258b1bffb0b3e4bae4adffa69f370359$f06d6bc58e4313efbb20319a3dea33f27e44f75b5fd6a3a0ad8d9b04fe61cdee', 'admin');
INSERT INTO users (id, name, username, email, department, password, role) VALUES (2, 'Admin Grafindo 1', 'admingrafindo1', 'asniahramadani@gmail.com', 'Customer Service', 'pbkdf2$100000$bd79e0c6e773cb76d25a736f5febba7d$f0061e1e89e646c2ae2223766f5b3d22b862f23cb4c63500cc7334db270e3366', 'admin');
INSERT INTO users (id, name, username, email, department, password, role) VALUES (3, 'Admin Grafindo 2', 'admingrafindo2', 'admin@gmail.com', 'Customer Service', 'pbkdf2$100000$85646d0b737c35939f7775675afe3593$c12d01673a7b6c49a9c0c0e2de3611234ee02b4a9e38ec9b29999bd8d5a33676', 'admin');
INSERT INTO users (id, name, username, email, department, password, role) VALUES (4, 'Booker', 'booker', 'bookergrafindo@gmail.com', 'Booker Grafindo', 'pbkdf2$100000$1b8fb83c434556751ec396adf7a934e2$7bc166d7f7cbfd1c77e281a5bd584b61931aaf1a95f18a54704137bc54fba2d7', 'booker');

INSERT INTO bookings (room_id, user_id, title, description, start_time, end_time, status) VALUES (1, 1, 'Sprint Planning Q3', 'Perencanaan sprint tim produk', '2026-06-28T02:00:00.000Z', '2026-06-28T03:30:00.000Z', 'confirmed');
INSERT INTO bookings (room_id, user_id, title, description, start_time, end_time, status) VALUES (1, 2, 'Tech Review', '', '2026-06-28T06:00:00.000Z', '2026-06-28T07:00:00.000Z', 'confirmed');
INSERT INTO bookings (room_id, user_id, title, description, start_time, end_time, status) VALUES (3, 3, 'Town Hall Bulanan', 'All-hands meeting', '2026-06-28T08:00:00.000Z', '2026-06-28T09:30:00.000Z', 'confirmed');
INSERT INTO bookings (room_id, user_id, title, description, start_time, end_time, status) VALUES (2, 4, 'Interview Kandidat', '', '2026-06-28T04:00:00.000Z', '2026-06-28T05:00:00.000Z', 'confirmed');

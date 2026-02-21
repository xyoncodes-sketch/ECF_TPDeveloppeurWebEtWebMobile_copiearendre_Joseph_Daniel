-- Données initiales (Fixtures)

-- 1. Création de l'Administrateur (Mot de passe: admin123)
-- Note: Le hash doit être généré via SHA-256
INSERT INTO users (lastname, firstname, email, password_hash, role, is_active) 
VALUES ('Gourmand', 'José', 'jose@viteetgourmand.com', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', 'admin', 1);

-- 2. Avis Clients
INSERT INTO reviews (author, content, rating, is_validated) VALUES 
('Jean Dupont', 'Un repas de Noël inoubliable, merci Julie et José !', 5, 1),
('Marie Curie', 'Service impeccable et plats délicieux.', 5, 1),
('Anonyme', 'Je n''ai pas aimé.', 2, 0);

-- 3. Plats
INSERT INTO dishes (name, type, allergens) VALUES 
('Foie Gras', 'Entrée', 'Gluten'),
('Dinde aux marrons', 'Plat', 'Aucun'),
('Bûche Glacée', 'Dessert', 'Lactose'),
('Salade Printanière', 'Entrée', 'Aucun'),
('Steak de Soja', 'Plat', 'Soja'),
('Sorbet Citron', 'Dessert', 'Aucun');

-- 4. Menus
INSERT INTO menus (title, description, theme, min_people, price, conditions, diet, stock, images) VALUES 
('Noël Tradition', 'Un repas féerique.', 'Noël', 4, 120, 'Commander 48h avant', 'Classique', 10, '["https://placehold.co/400x300?text=Noel+1", "https://placehold.co/400x300?text=Noel+2", "https://placehold.co/400x300?text=Noel+3"]'),
('Pâques Végé', 'Célébrez le printemps.', 'Pâques', 2, 50, 'A conserver au frais', 'Végétarien', 5, '["https://placehold.co/400x300?text=Paques"]'),
('Gala Vegan', 'Une soirée d''exception.', 'Évènement', 10, 350, 'Acompte 30% requis', 'Vegan', 3, '["https://placehold.co/400x300?text=Gala"]'),
('Déjeuner Léger', 'Idéal pour le midi.', 'Classique', 5, 25, 'Pas de condition', 'Sans Gluten', 20, '["https://placehold.co/400x300?text=GlutenFree"]');

-- 5. Liaison Menus-Plats
-- Menu 1 (Noël)
INSERT INTO menu_dishes (menu_id, dish_id) VALUES (1, 1), (1, 2), (1, 3);
-- Menu 2 (Pâques)
INSERT INTO menu_dishes (menu_id, dish_id) VALUES (2, 4), (2, 5), (2, 6);
-- Menu 3 (Gala - Partage des plats du menu 2)
INSERT INTO menu_dishes (menu_id, dish_id) VALUES (3, 4), (3, 5), (3, 6);
-- Menu 4 (Déjeuner - Partage)
INSERT INTO menu_dishes (menu_id, dish_id) VALUES (4, 4), (4, 6);
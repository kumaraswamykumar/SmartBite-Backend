-- Seed Users (Password is 'password')
INSERT INTO users (id, name, email, password, role) VALUES 
(1, 'John Customer', 'customer@smartbite.com', '$2a$10$vKBd.m2Q/u7jB9oYm7iI7e4v99vUvH/H9vP4tZ8P6bE49o.n9xW/.', 'customer'),
(2, 'Alice Owner', 'owner@smartbite.com', '$2a$10$vKBd.m2Q/u7jB9oYm7iI7e4v99vUvH/H9vP4tZ8P6bE49o.n9xW/.', 'owner'),
(3, 'Bob Delivery', 'delivery@smartbite.com', '$2a$10$vKBd.m2Q/u7jB9oYm7iI7e4v99vUvH/H9vP4tZ8P6bE49o.n9xW/.', 'delivery'),
(4, 'Charlie Admin', 'admin@smartbite.com', '$2a$10$vKBd.m2Q/u7jB9oYm7iI7e4v99vUvH/H9vP4tZ8P6bE49o.n9xW/.', 'admin');

-- Seed Restaurants
INSERT INTO restaurants (id, name, address, cuisine_type, owner_id, rating, image_url) VALUES
(1, 'Pizza Hut', '123 Main St, New York', 'Pizza & Italian', 2, 4.5, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop'),
(2, 'Burger King', '456 Broadway, New York', 'Burgers & Fast Food', 2, 4.2, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop'),
(3, 'Sushi Palace', '789 Elm St, Boston', 'Japanese & Sushi', 2, 4.8, 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500&auto=format&fit=crop');

-- Seed Menu Items
INSERT INTO menu_items (id, restaurant_id, name, description, price, category, rating, image_url, is_available) VALUES
(1, 1, 'Pepperoni Pizza', 'Classic Pepperoni Pizza with mozzarella cheese and tomato sauce', 12.99, 'non-veg', 4.6, 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&auto=format&fit=crop', 1),
(2, 1, 'Margherita Pizza', 'Simple Margherita with basil and fresh mozzarella', 10.99, 'veg', 4.4, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&auto=format&fit=crop', 1),
(3, 1, 'Garlic Breadsticks', 'Warm breadsticks brushed with garlic butter and parsley', 5.99, 'veg', 4.2, 'https://images.unsplash.com/photo-1544982503-9f984c14501a?w=400&auto=format&fit=crop', 1),
(4, 2, 'Whopper Burger', 'Flame-grilled beef patty, tomatoes, lettuce, mayo, ketchup, pickles, and onions', 6.49, 'non-veg', 4.5, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop', 1),
(5, 2, 'Spicy Veggie Burger', 'Crispy veggie patty with spicy mayo and lettuce', 5.99, 'veg', 4.1, 'https://images.unsplash.com/photo-1525059696034-4967a8e1dca2?w=400&auto=format&fit=crop', 1),
(6, 2, 'Golden French Fries', 'Crispy, salted golden french fries', 2.99, 'veg', 4.3, 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&auto=format&fit=crop', 1),
(7, 3, 'California Roll', 'Crab, avocado, and cucumber inside out roll', 8.99, 'non-veg', 4.7, 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&auto=format&fit=crop', 1),
(8, 3, 'Avocado Sushi', 'Fresh avocado wrapped in sushi rice and seaweed', 5.99, 'veg', 4.5, 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=400&auto=format&fit=crop', 1);

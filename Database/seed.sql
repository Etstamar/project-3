USE vacations;

INSERT INTO users (firstName, lastName, email, password, role) VALUES
('Admin', 'User', 'admin@vacations.com', '$2b$10$4.R/cYLeDc9ThtpNZ2oMaOUqLYMfVV99cq57NCmClGFULx9Xp9t2O', 'admin'),
('Dana', 'Levi', 'user@vacations.com', '$2b$10$4kENWRF7IiJHtv2wZ53.5.NwJQZsiteYllgJnpEoPBQGdZeaRmMMi', 'user'),
('Noam', 'Cohen', 'noam@vacations.com', '$2b$10$4kENWRF7IiJHtv2wZ53.5.NwJQZsiteYllgJnpEoPBQGdZeaRmMMi', 'user');

INSERT INTO vacations (destination, description, startDate, endDate, price, imageFileName) VALUES
('Rome, Italy', 'Walk the Colosseum, Vatican museums, and Trastevere streets on a classic Italian city break.', '2026-11-02', '2026-11-09', 1890.00, 'rome.jpg'),
('Paris, France', 'See the Louvre, Seine evening cruise, and neighborhood cafes during a winter stay in Paris.', '2026-12-10', '2026-12-24', 2450.00, 'paris.jpg'),
('Santorini, Greece', 'Cliffside villages, caldera sunsets, and Aegean swimming around Oia and Fira.', '2026-12-14', '2026-12-21', 2780.00, 'santorini.jpg'),
('London, England', 'Museums, West End shows, and day trips from a central London holiday.', '2026-12-20', '2026-12-28', 2320.00, 'london.jpg'),
('Barcelona, Spain', 'Gaudi architecture, Gothic Quarter walks, and Mediterranean beaches.', '2027-01-08', '2027-01-15', 1980.00, 'barcelona.jpg'),
('Lisbon, Portugal', 'Tram rides, miradouros, and Atlantic seafood in Portugal''s hillside capital.', '2027-02-04', '2027-02-11', 1760.00, 'lisbon.jpg'),
('Amsterdam, Netherlands', 'Canal cruises, museum days, and cycling routes through the Dutch capital.', '2027-03-12', '2027-03-18', 1840.00, 'amsterdam.jpg'),
('Prague, Czech Republic', 'Castle views, Charles Bridge evenings, and old-town squares in Bohemia.', '2027-04-03', '2027-04-09', 1490.00, 'prague.jpg'),
('Reykjavik, Iceland', 'Northern lights season, geothermal spas, and South Coast waterfalls.', '2027-01-20', '2027-01-27', 3120.00, 'reykjavik.jpg'),
('Tokyo, Japan', 'Shibuya crossings, temple mornings, and day trips toward Mount Fuji.', '2027-03-22', '2027-03-31', 3650.00, 'tokyo.jpg'),
('New York, USA', 'Broadway nights, Central Park walks, and skyline views from Manhattan.', '2027-05-06', '2027-05-13', 2890.00, 'newyork.jpg'),
('Bangkok, Thailand', 'Street food markets, river temples, and a short island add-on from Bangkok.', '2027-02-18', '2027-02-27', 2140.00, 'bangkok.jpg'),
('Bali, Indonesia', 'Rice terraces, temple visits, and beach time between Ubud and the coast.', '2027-06-10', '2027-06-20', 2560.00, 'bali.jpg'),
('Dubai, UAE', 'Desert safari, marina evenings, and modern architecture along the Gulf.', '2027-04-16', '2027-04-22', 3010.00, 'dubai.jpg');

INSERT INTO likes (userId, vacationId) VALUES
(2, 1), (2, 2), (2, 4), (2, 8),
(3, 2), (3, 3), (3, 4), (3, 5), (3, 10);

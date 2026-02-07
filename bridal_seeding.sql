-- Clear existing packages (optional, if you want to start fresh)
-- delete from packages;

-- Insert Bridal Packages
insert into packages (name, price, description, duration, image_url) values
(
  'Classic Bridal Glow', 
  15000, 
  'Complete bridal makeup (HD), hair styling, and saree draping. Includes basic jewelry rental.', 
  '3 Hours', 
  'https://images.unsplash.com/photo-1595959183082-7bce70848dd8?auto=format&fit=crop&q=80&w=800'
),
(
  'Golden Bride Premium', 
  25000, 
  'Airbrush makeup, premium hair styling with fresh flowers, saree draping, and antique jewelry set rental. Includes one trial session.', 
  '4 Hours', 
  'https://images.unsplash.com/photo-1606216484377-62f928a3617b?auto=format&fit=crop&q=80&w=800'
),
(
  'Royal Wedding Experience', 
  40000, 
  'MAC/Bobbi Brown High-End Makeup, intricate hair styling, luxury jewelry rental, pre-wedding facial, and trial session.', 
  '5 Hours', 
  'https://images.unsplash.com/photo-1546195861-59154a43b2f2?auto=format&fit=crop&q=80&w=800'
),
(
  'Bridesmaid Glam', 
  8000, 
  'Party makeup and hair styling for bridesmaids or family members.', 
  '2 Hours', 
  'https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&q=80&w=800'
),
(
  'Reception Makeover', 
  18000, 
  'Glamorous evening look with bold eyes and glossy finish. Includes hair styling and accessory setting.', 
  '3.5 Hours', 
  'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&q=80&w=800'
);

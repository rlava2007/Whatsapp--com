-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PACKAGES TABLE
create table packages (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  price numeric not null,
  description text,
  duration text,
  image_url text,
  created_at timestamp with time zone default now()
);

-- BOOKINGS TABLE
create table bookings (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  phone text not null,
  email text,
  package_id uuid references packages(id),
  package_name text, -- Snapshot in case package changes
  event_date date not null,
  event_time text not null,
  location text not null,
  notes text,
  status text check (status in ('pending', 'approved', 'rejected')) default 'pending',
  approved_at timestamp with time zone,
  rejected_at timestamp with time zone,
  created_at timestamp with time zone default now()
);

-- ROW LEVEL SECURITY
alter table packages enable row level security;
alter table bookings enable row level security;

-- Policies for Packages (Public Read, Admin Write)
create policy "Public packages are viewable by everyone" 
  on packages for select using (true);

create policy "Admins can insert packages" 
  on packages for insert with check (auth.role() = 'authenticated');

create policy "Admins can update packages" 
  on packages for update using (auth.role() = 'authenticated');

-- Policies for Bookings (Public Insert, Admin View/Update)
create policy "Anyone can create a booking" 
  on bookings for insert with check (true);

create policy "Admins can view all bookings" 
  on bookings for select using (auth.role() = 'authenticated');

create policy "Admins can update bookings" 
  on bookings for update using (auth.role() = 'authenticated');

-- SEED DATA (Optional)
insert into packages (name, price, description, duration, image_url) values
('Gold Package', 5000, 'Full service including photography and videography.', '4 Hours', 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=800'),
('Platinum Package', 8000, 'Premium service with drone coverage and album.', '8 Hours', 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=800'),
('Silver Package', 3000, 'Basic photography coverage.', '2 Hours', 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=800');

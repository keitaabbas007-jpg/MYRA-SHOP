-- Mariam Kouma : à coller dans Supabase > SQL Editor > Run
create extension if not exists pgcrypto;
create table admins (user_id uuid primary key references auth.users(id) on delete cascade);
create function is_admin() returns boolean language sql security definer set search_path=public stable
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
create table products (id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100), price integer not null check (price >= 0),
  cat text default 'Divers' check (char_length(cat) <= 30), description text check (char_length(description) <= 300),
  kind text not null default 'produit' check (kind in ('produit','service')), image_url text,
  active boolean not null default true, created_at timestamptz default now());
create table requests (id uuid primary key default gen_random_uuid(),
  number text unique not null check (number ~ '^(CMD|RES)-[A-Z0-9]{8}$'),
  mode text not null check (mode in ('Commande','Réservation')),
  product_id uuid references products(id) on delete set null, product_name text, unit_price integer,
  qty integer not null default 1 check (qty between 1 and 100), total integer,
  first_name text not null check (char_length(first_name) between 2 and 60),
  last_name text not null check (char_length(last_name) between 2 and 60),
  phone text not null check (phone ~ '^\+?[0-9 ]{8,16}$'), desired_date date,
  notes text check (char_length(notes) <= 500),
  status text not null default 'en_attente' check (status in ('en_attente','confirmee','livree','annulee','acceptee','refusee')),
  created_at timestamptz default now());
-- Le prix et le statut sont fixés par le serveur : le client ne peut pas les falsifier.
create function fill_request() returns trigger language plpgsql security definer set search_path=public as $$
declare p products; begin
  select * into p from products where id = new.product_id and active;
  if not found then raise exception 'Produit indisponible'; end if;
  new.product_name := p.name; new.unit_price := p.price; new.total := p.price * new.qty; new.status := 'en_attente';
  return new; end $$;
create trigger t_fill before insert on requests for each row execute function fill_request();
alter table admins enable row level security; alter table products enable row level security; alter table requests enable row level security;
create policy "admin se lit" on admins for select using (user_id = auth.uid());
create policy "public voit produits actifs" on products for select using (active or is_admin());
create policy "admin gere produits" on products for all using (is_admin()) with check (is_admin());
create policy "tout le monde peut envoyer une demande" on requests for insert to anon, authenticated with check (true);
create policy "admin lit et gere demandes" on requests for all using (is_admin()) with check (is_admin());
insert into storage.buckets (id, name, public) values ('products','products',true) on conflict do nothing;
create policy "admin envoie photos" on storage.objects for insert with check (bucket_id='products' and is_admin());
create policy "admin modifie photos" on storage.objects for update using (bucket_id='products' and is_admin());
create policy "admin supprime photos" on storage.objects for delete using (bucket_id='products' and is_admin());
-- APRÈS avoir créé votre compte (Authentication > Users > Add user), exécutez :
-- insert into admins (user_id) select id from auth.users where email = 'VOTRE_EMAIL';

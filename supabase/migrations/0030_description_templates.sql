-- Reusable text snippets for the description of a termin ("Vorlagen"), shared
-- between all admins so nobody has to retype the same text.
create table public.description_templates (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 1 and 60),
  body text not null check (length(trim(body)) between 1 and 2000),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.description_templates enable row level security;

create policy description_templates_select on public.description_templates for select using (public.is_admin());
create policy description_templates_insert on public.description_templates for insert with check (public.is_admin());
create policy description_templates_update on public.description_templates for update using (public.is_admin()) with check (public.is_admin());
create policy description_templates_delete on public.description_templates for delete using (public.is_admin());

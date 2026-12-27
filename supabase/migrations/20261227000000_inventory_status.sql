alter table public.inventory
    add column status text not null default 'AVAILABLE'
    constraint inventory_status_check check (status in ('AVAILABLE', 'COMING_SOON', 'ARCHIVED'));

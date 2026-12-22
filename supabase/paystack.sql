-- Paystack payments. Run once in the Supabase SQL Editor (safe to run again).
create table if not exists public.paystack_customers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  customer_code text not null
);
create table if not exists public.paystack_payments (
  reference text primary key,
  user_id uuid references auth.users(id) on delete set null,
  plan text not null, amount numeric(12,2) not null, currency text not null,
  created_at timestamptz not null default now()
);
alter table public.paystack_customers enable row level security;
alter table public.paystack_payments enable row level security;

create or replace function public.apply_paystack_payment(p_reference text, p_user_id uuid, p_plan text, p_amount numeric, p_currency text, p_customer text)
returns text language plpgsql security definer set search_path = public as $$
declare step interval := case p_plan when 'yearly' then interval '1 year' else interval '1 month' end;
begin
  insert into public.paystack_payments (reference, user_id, plan, amount, currency)
  values (p_reference, p_user_id, p_plan, p_amount, p_currency) on conflict do nothing;
  if not found then return 'already_applied'; end if;
  insert into public.paystack_customers values (p_user_id, p_customer)
  on conflict (user_id) do update set customer_code = excluded.customer_code;
  -- includes 2 days of grace so a renewal charge has time to arrive
  update public.profiles set plan = p_plan,
    plan_expires_at = greatest(plan_expires_at - interval '2 days', now()) + step + interval '2 days'
   where id = p_user_id;
  if not found then raise exception 'no_profile'; end if;
  update public.subscription_cancellations set status = 'resumed' where user_id = p_user_id and status = 'scheduled';
  return 'applied';
end $$;
revoke all on function public.apply_paystack_payment(text, uuid, text, numeric, text, text) from public, anon, authenticated;
grant execute on function public.apply_paystack_payment(text, uuid, text, numeric, text, text) to service_role;

-- let partner commissions come from Paystack
alter table public.partner_commissions drop constraint if exists partner_commissions_provider_check;
alter table public.partner_commissions add constraint partner_commissions_provider_check
  check (provider in ('paystack','creem','binance','manual'));

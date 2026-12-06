-- STONE FAMILY: Supabase schema + Row Level Security
-- Выполнить целиком в Supabase -> SQL Editor -> New query -> Run.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  game_static text not null unique,
  role text not null default 'member' check (role in ('admin','deputy','member')),
  rank integer not null default 1 check (rank between 0 and 10),
  doprank text not null default '',
  status text not null default 'Активен' check (status in ('Активен','Отпуск','Твинк','ЧС')),
  created_at timestamptz not null default now()
);

create table if not exists public.app_state (
  id integer primary key check (id = 1),
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  game_static text not null,
  display_name text not null,
  direction text not null check (direction in ('goods','metallurgy','atelier')),
  action text not null check (action in ('activate','loaded','deliver','close')),
  comment text not null default '',
  proof_path text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  review_note text not null default '',
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists reports_user_created_idx on public.reports(user_id, created_at desc);
create index if not exists reports_status_created_idx on public.reports(status, created_at desc);

create or replace function public.current_app_role()
returns text language sql stable security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer
set search_path = public
as $$
  select coalesce(public.current_app_role() in ('admin','deputy'), false)
$$;

alter table public.profiles enable row level security;
alter table public.app_state enable row level security;
alter table public.reports enable row level security;

drop policy if exists "profile read self or staff" on public.profiles;
create policy "profile read self or staff" on public.profiles for select to authenticated
using (id = auth.uid() or public.is_staff());

drop policy if exists "profile insert self as member" on public.profiles;
create policy "profile insert self as member" on public.profiles for insert to authenticated
with check (id = auth.uid() and role = 'member');

drop policy if exists "profile update self safe fields" on public.profiles;
drop policy if exists "profile update admin only" on public.profiles;
create policy "profile update admin only" on public.profiles for update to authenticated
using (public.current_app_role() = 'admin')
with check (public.current_app_role() = 'admin');

-- Create a member profile automatically when Supabase Auth creates an account.
create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.profiles(id, display_name, game_static, role, rank, status)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name','Новый участник'),
    coalesce(new.raw_user_meta_data->>'game_static','pending-' || replace(new.id::text,'-','')),
    'member', 1, 'Активен'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_stone_family on auth.users;
create trigger on_auth_user_created_stone_family
after insert on auth.users
for each row execute procedure public.handle_new_auth_user();

drop policy if exists "app state read staff" on public.app_state;
create policy "app state read staff" on public.app_state for select to authenticated
using (public.is_staff());

drop policy if exists "reports read owner or staff" on public.reports;
create policy "reports read owner or staff" on public.reports for select to authenticated
using (user_id = auth.uid() or public.is_staff());

drop policy if exists "reports insert own pending" on public.reports;
create policy "reports insert own pending" on public.reports for insert to authenticated
with check (user_id = auth.uid() and status = 'pending' and reviewed_by is null);

-- Storage bucket for private screenshots.
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('report-proofs','report-proofs',false,10485760,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists "proof upload own folder" on storage.objects;
create policy "proof upload own folder" on storage.objects for insert to authenticated
with check (bucket_id = 'report-proofs' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "proof read owner or staff" on storage.objects;
create policy "proof read owner or staff" on storage.objects for select to authenticated
using (
  bucket_id = 'report-proofs' and (
    (storage.foldername(name))[1] = auth.uid()::text or public.is_staff()
  )
);

-- Admin/deputy review. The approved report remains in reports and becomes visible in the calculator's approved-report journal.
create or replace function public.review_report(p_report_id uuid, p_status text, p_note text default '')
returns void language plpgsql security definer
set search_path = public
as $$
begin
  if not public.is_staff() then raise exception 'Недостаточно прав'; end if;
  if p_status not in ('approved','rejected') then raise exception 'Недопустимый статус'; end if;
  update public.reports
     set status = p_status,
         review_note = coalesce(p_note,''),
         reviewed_by = auth.uid(),
         reviewed_at = now()
   where id = p_report_id and status = 'pending';
  if not found then raise exception 'Отчёт уже обработан или не найден'; end if;
end;
$$;

-- Calculator state: admin can save all fields. Deputy can edit operational data,
-- but settings (start date, shares, coefficients) are preserved from the stored state.
create or replace function public.save_calculator_state(p_state jsonb)
returns void language plpgsql security definer
set search_path = public
as $$
declare old_state jsonb;
declare next_state jsonb;
begin
  if public.current_app_role() not in ('admin','deputy') then raise exception 'Недостаточно прав'; end if;
  select state into old_state from public.app_state where id = 1 for update;
  if public.current_app_role() = 'deputy' and old_state is not null then
    next_state := p_state || jsonb_build_object('settings', old_state->'settings');
  else
    next_state := p_state;
  end if;
  insert into public.app_state(id,state,updated_by,updated_at)
  values(1,next_state,auth.uid(),now())
  on conflict(id) do update set state=excluded.state,updated_by=excluded.updated_by,updated_at=now();
end;
$$;

-- First administrator:
-- 1) Register normally through the site and confirm email.
-- 2) Find the account's UUID in Authentication -> Users.
-- 3) Run:
-- update public.profiles set role='admin', is_super_admin=true where id='YOUR-AUTH-USER-UUID';
-- Do not put this UUID or any secret key into frontend files.

grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;
revoke update on public.profiles from authenticated;
drop policy if exists "profile update admin only" on public.profiles;
grant select on public.app_state to authenticated;
grant select, insert on public.reports to authenticated;
grant execute on function public.review_report(uuid,text,text) to authenticated;
grant execute on function public.save_calculator_state(jsonb) to authenticated;


-- =========================================================
-- CONTRACT RUNS V2: единый жизненный цикл контрактов
-- =========================================================
create table if not exists public.contract_runs (
  id uuid primary key default gen_random_uuid(),
  direction text not null check(direction in ('goods','metallurgy','atelier')),
  metal_type text,
  norm integer not null check(norm > 0),
  progress integer not null default 0 check(progress >= 0),
  status text not null default 'pending_activation'
    check(status in ('pending_activation','active','closed','cancelled')),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  closed_at timestamptz
);

create unique index if not exists one_open_contract_per_direction
on public.contract_runs(direction)
where status in ('pending_activation','active');

alter table public.reports add column if not exists run_id uuid references public.contract_runs(id);
alter table public.reports add column if not exists quantity integer not null default 0 check(quantity >= 0);
alter table public.reports add column if not exists metal_type text;
alter table public.reports add column if not exists helper_statics jsonb not null default '[]'::jsonb;

create index if not exists reports_run_id_idx on public.reports(run_id);
create unique index if not exists one_goods_loading_report_per_run
on public.reports(run_id)
where action = 'loaded' and status <> 'rejected';

alter table public.contract_runs enable row level security;
drop policy if exists "contract runs read authenticated" on public.contract_runs;
create policy "contract runs read authenticated" on public.contract_runs
for select to authenticated using (true);

-- Members need only the family roster fields to select loading helpers.
drop policy if exists "profile read family roster" on public.profiles;
create policy "profile read family roster" on public.profiles for select to authenticated using (true);

create or replace function public.create_contract_report(
  p_direction text,
  p_action text,
  p_proof_path text,
  p_quantity integer default 0,
  p_metal_type text default null,
  p_helper_statics jsonb default '[]'::jsonb
) returns uuid
language plpgsql security definer
set search_path = public
as $$
declare
  v_profile public.profiles%rowtype;
  v_run public.contract_runs%rowtype;
  v_norm integer;
  v_part integer;
  v_id uuid;
  v_pending integer;
  v_quantity integer := 0;
  v_limit integer;
  v_count integer;
begin
  select * into v_profile from public.profiles where id=auth.uid();
  if not found then raise exception 'Профиль не найден'; end if;
  if p_direction not in ('goods','metallurgy','atelier') then raise exception 'Неизвестный контракт'; end if;
  if p_action not in ('activate','loaded','deliver','close') then raise exception 'Неизвестное действие'; end if;
  if p_proof_path is null or length(p_proof_path)=0 then raise exception 'Не приложен скриншот'; end if;

  if p_action='activate' then
    if p_direction='goods' then v_norm:=160;
    elsif p_direction='atelier' then v_norm:=105;
    else
      if p_metal_type='Олово' then v_norm:=65;
      elsif p_metal_type='Золото' then v_norm:=25;
      elsif p_metal_type='Железо' then v_norm:=580;
      elsif p_metal_type='Медь' then v_norm:=170;
      elsif p_metal_type='Серебро' then v_norm:=350;
      else raise exception 'Выберите тип металла'; end if;
    end if;
    insert into public.contract_runs(direction,metal_type,norm,created_by)
    values(p_direction,case when p_direction='metallurgy' then p_metal_type else null end,v_norm,auth.uid())
    returning * into v_run;
  else
    select * into v_run from public.contract_runs
    where direction=p_direction and status='active'
    for update;
    if not found then raise exception 'Нет активного контракта этого типа. Дождитесь одобрения активации.'; end if;
    if p_action='loaded' and p_direction<>'goods' then raise exception 'Погрузка доступна только для товаров'; end if;
    if p_action='deliver' then
      if p_direction='goods' then v_part:=32;
      elsif p_direction='metallurgy' then
        v_part:=case v_run.metal_type when 'Олово' then 13 when 'Золото' then 5 when 'Железо' then 116 when 'Медь' then 34 when 'Серебро' then 70 end;
      else
        if coalesce(p_quantity,0)<1 then raise exception 'Укажите количество комплектов'; end if;
        v_part:=p_quantity;
      end if;
      v_quantity:=v_part;
      if p_direction in ('goods','metallurgy') and exists(
        select 1 from public.reports where run_id=v_run.id and user_id=auth.uid()
          and action='deliver' and status<>'rejected'
      ) then raise exception 'Для этого контракта каждый участник может сдать только одну долю'; end if;
      select coalesce(sum(quantity),0),count(*)::integer into v_pending,v_count from public.reports
       where run_id=v_run.id and action='deliver' and status in ('pending','approved');
      if p_direction in ('goods','metallurgy') then
        if v_count>=5 then raise exception 'В контракте уже набрано пять долей участников'; end if;
        v_limit:=ceil(v_run.norm::numeric/v_part)*v_part;
      else
        v_limit:=v_run.norm;
      end if;
      if v_pending+v_part>v_limit then raise exception 'Количество превышает допустимую норму контракта'; end if;
    end if;
    if p_action='close' and v_run.progress<v_run.norm then
      raise exception 'Нельзя закрыть контракт: выполнено % из %',v_run.progress,v_run.norm;
    end if;
    if p_action='loaded' then
      if exists(select 1 from public.reports where run_id=v_run.id and action='loaded' and status<>'rejected') then
        raise exception 'Погрузка по этому контракту уже заявлена';
      end if;
      if jsonb_typeof(coalesce(p_helper_statics,'[]'::jsonb))<>'array' then raise exception 'Некорректный список помощников'; end if;
      if exists (
        select 1 from jsonb_array_elements_text(coalesce(p_helper_statics,'[]'::jsonb)) h
        where not exists(select 1 from public.profiles p where p.game_static=h.value and p.status<>'ЧС')
      ) then raise exception 'Один из помощников не найден в составе семьи'; end if;
    end if;
  end if;

  insert into public.reports(id,user_id,game_static,display_name,direction,action,comment,proof_path,status,
    run_id,quantity,metal_type,helper_statics)
  values(gen_random_uuid(),auth.uid(),v_profile.game_static,v_profile.display_name,p_direction,p_action,'',p_proof_path,'pending',
    v_run.id,v_quantity,case when p_direction='metallurgy' then coalesce(v_run.metal_type,p_metal_type) else null end,
    coalesce(p_helper_statics,'[]'::jsonb))
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.review_report(p_report_id uuid, p_status text, p_note text default '')
returns void language plpgsql security definer
set search_path = public
as $$
declare
  v_report public.reports%rowtype;
  v_run public.contract_runs%rowtype;
  v_state jsonb;
  v_share numeric;
  v_pay numeric;
  v_norm integer;
  v_metal text;
  v_completion jsonb;
  v_contributions jsonb;
  v_participant_count integer := 0;
  v_closed boolean := false;
begin
  if not public.is_staff() then raise exception 'Недостаточно прав'; end if;
  if p_status not in ('approved','rejected') then raise exception 'Недопустимый статус'; end if;
  if p_status='rejected' and length(trim(coalesce(p_note,'')))=0 then raise exception 'Укажите причину отклонения'; end if;

  select * into v_report from public.reports where id=p_report_id for update;
  if not found or v_report.status<>'pending' then raise exception 'Отчёт уже обработан или не найден'; end if;

  update public.reports set status=p_status,review_note=coalesce(p_note,''),reviewed_by=auth.uid(),reviewed_at=now()
  where id=p_report_id;

  -- Legacy reports from the previous form have no run_id; allow staff to close their review only.
  if v_report.run_id is null then return; end if;

  select * into v_run from public.contract_runs where id=v_report.run_id for update;
  if not found then raise exception 'Контракт не найден'; end if;

  if p_status='rejected' then
    if v_report.action='activate' then update public.contract_runs set status='cancelled' where id=v_run.id; end if;
    return;
  end if;

  if v_report.action='activate' then
    if v_run.status<>'pending_activation' then raise exception 'Активация уже обработана'; end if;
    update public.contract_runs set status='active' where id=v_run.id;
    return;
  end if;

  if v_report.action='deliver' then
    update public.contract_runs set progress=progress+v_report.quantity where id=v_run.id returning * into v_run;
  end if;

  if v_report.action='close' then
    if v_run.progress<v_run.norm then raise exception 'Контракт ещё не набрал необходимое количество'; end if;
    v_closed:=true;
  elsif v_run.direction='atelier' and v_run.progress>=v_run.norm then
    v_closed:=true;
  end if;

  if not v_closed then return; end if;

  if v_run.direction='goods' then v_pay:=213000;
  elsif v_run.direction='atelier' then v_pay:=196000;
  else
    v_pay:=case v_run.metal_type when 'Олово' then 237200 when 'Золото' then 265000 when 'Железо' then 158000 when 'Медь' then 217500 when 'Серебро' then 197700 end;
  end if;
  v_norm:=v_run.norm; v_metal:=v_run.metal_type;
  select state into v_state from public.app_state where id=1 for update;
  v_share:=coalesce((v_state->'settings'->'shares'->>case v_run.direction when 'goods' then 'Товары' when 'atelier' then 'Ателье' else 'Металлургия' end)::numeric,0.8);

  with delivered as (
    select game_static,display_name,sum(quantity)::numeric as amount
    from public.reports
    where run_id=v_run.id and status='approved' and action='deliver'
    group by game_static,display_name
  ), loading_people as (
    select distinct ids.static,coalesce(p.display_name,ids.static) as display_name
    from public.reports r
    cross join lateral (
      select r.game_static as static
      union
      select jsonb_array_elements_text(r.helper_statics) as static
    ) ids
    left join public.profiles p on p.game_static=ids.static
    where r.run_id=v_run.id and r.status='approved' and r.action='loaded'
  ), loading_count as (
    select count(*)::numeric as n from loading_people
  ), merged as (
    select d.game_static as static,d.display_name,d.amount,0::numeric as load_bonus from delivered d
    union all
    select l.static,l.display_name,0::numeric,case when v_run.direction='goods' then 40000/nullif((select n from loading_count),0) else 0 end
    from loading_people l
  )
  select coalesce(jsonb_agg(jsonb_build_object('static',x.static,'name',x.display_name,'amount',x.amount,'loadBonus',x.load_bonus)), '[]'::jsonb)
  into v_contributions
  from (
    select static,display_name,sum(amount) amount,sum(load_bonus) load_bonus
    from merged group by static,display_name
  ) x;

  select count(distinct user_id)::integer into v_participant_count
  from public.reports where run_id=v_run.id and status='approved' and action='deliver';
  v_completion:=jsonb_build_object(
    'id',v_run.id,'direction',v_run.direction,'metalType',v_metal,'norm',v_norm,
    'pay',v_pay,'share',v_share,'equalSplit',v_run.direction in ('goods','metallurgy'),
    'participantCount',v_participant_count,'closed_at',now(),'contributions',v_contributions
  );
  insert into public.app_state as current_state(id,state,updated_by,updated_at)
  values(1,jsonb_build_object('contractCompletions',jsonb_build_array(v_completion)),auth.uid(),now())
  on conflict(id) do update set
    state=jsonb_set(coalesce(current_state.state,'{}'::jsonb),'{contractCompletions}',
      coalesce(current_state.state->'contractCompletions','[]'::jsonb)||jsonb_build_array(v_completion),true),
    updated_by=auth.uid(),updated_at=now();

  update public.contract_runs set status='closed',closed_at=now(),progress=norm where id=v_run.id;
end;
$$;

grant select on public.contract_runs to authenticated;
grant execute on function public.create_contract_report(text,text,text,integer,text,jsonb) to authenticated;
grant execute on function public.review_report(uuid,text,text) to authenticated;


-- Secure member-facing payout summary: members never receive the shared calculator JSON.


-- Preserve server-computed contract completions when staff saves other calculator settings.
create or replace function public.save_calculator_state(p_state jsonb)
returns void language plpgsql security definer
set search_path = public
as $$
declare old_state jsonb;
declare next_state jsonb;
declare archived_completions jsonb;
begin
  if public.current_app_role() not in ('admin','deputy') then raise exception 'Недостаточно прав'; end if;
  select state into old_state from public.app_state where id=1 for update;
  if old_state is not null then
    archived_completions := coalesce(
      p_state->'history'->(jsonb_array_length(coalesce(p_state->'history','[]'::jsonb))-1)->'contractCompletions',
      '[]'::jsonb
    );
    if coalesce(p_state->'contractCompletions','[]'::jsonb)='[]'::jsonb
       and (p_state->'settings'->>'startDate') is distinct from (old_state->'settings'->>'startDate') then
      next_state:=p_state;
    elsif coalesce(p_state->'contractCompletions','[]'::jsonb)='[]'::jsonb
       and archived_completions=coalesce(old_state->'contractCompletions','[]'::jsonb)
       and jsonb_array_length(archived_completions)>0 then
      next_state:=p_state;
    else
      next_state:=p_state||jsonb_build_object('contractCompletions',coalesce(old_state->'contractCompletions','[]'::jsonb));
    end if;
    if public.current_app_role()='deputy' then
      next_state:=next_state||jsonb_build_object('settings',old_state->'settings');
    end if;
  else
    next_state:=p_state;
  end if;
  insert into public.app_state(id,state,updated_by,updated_at)
  values(1,next_state,auth.uid(),now())
  on conflict(id) do update set state=excluded.state,updated_by=excluded.updated_by,updated_at=now();
  update public.profiles p
  set display_name=coalesce(nullif(x.value->>'name',''),p.display_name),
      rank=case when coalesce(x.value->>'rank','') ~ '^[0-9]+$' then greatest(0,least(10,(x.value->>'rank')::integer)) else p.rank end,
      status=case when x.value->>'status' in ('Активен','Отпуск','Твинк','ЧС') then x.value->>'status' else p.status end,
      doprank=coalesce(x.value->>'doprank',p.doprank)
  from jsonb_array_elements(coalesce(next_state->'participants','[]'::jsonb)) x(value)
  where p.game_static=x.value->>'static' and coalesce(p.game_static,'')<>'';
end;
$$;


-- Admin and deputies may adjust the main rank; only admin can change account roles.
create or replace function public.set_member_rank(p_static text,p_rank integer)
returns void language plpgsql security definer
set search_path = public
as $$
declare v_state jsonb;
declare v_people jsonb;
declare v_item jsonb;
begin
  if not public.is_staff() then raise exception 'Недостаточно прав'; end if;
  if p_rank<1 or p_rank>10 then raise exception 'Ранг должен быть от 1 до 10'; end if;
  update public.profiles set rank=p_rank where game_static=p_static;
  if not found then raise exception 'Участник не найден'; end if;
  select state into v_state from public.app_state where id=1 for update;
  if v_state is not null then
    select coalesce(jsonb_agg(case when value->>'static'=p_static then jsonb_set(value,'{rank}',to_jsonb(p_rank),true) else value end),'[]'::jsonb)
      into v_people from jsonb_array_elements(coalesce(v_state->'participants','[]'::jsonb));
    update public.app_state set state=jsonb_set(v_state,'{participants}',v_people,true),updated_by=auth.uid(),updated_at=now() where id=1;
  end if;
end;
$$;
grant execute on function public.set_member_rank(text,integer) to authenticated;

create or replace function public.set_member_doprank(p_static text,p_doprank text)
returns void language plpgsql security definer
set search_path = public
as $$
begin
  if not public.is_staff() then raise exception 'Недостаточно прав'; end if;
  update public.profiles set doprank=coalesce(p_doprank,'') where game_static=p_static;
  if not found then raise exception 'Участник не найден'; end if;
end;
$$;
grant execute on function public.set_member_doprank(text,text) to authenticated;


-- One fixed delivery share per participant for Goods / Metallurgy (Atelier remains quantity-based).
create unique index if not exists one_fixed_delivery_per_member_per_run
on public.reports(run_id,user_id)
where action='deliver' and direction in ('goods','metallurgy') and status<>'rejected';

create or replace function public.edit_contract_completion(p_completion jsonb)
returns void language plpgsql security definer
set search_path = public
as $$
declare v_state jsonb;
declare v_updated jsonb;
declare v_id text;
begin
  if not public.is_staff() then raise exception 'Недостаточно прав'; end if;
  if coalesce(jsonb_typeof(p_completion),'')<>'object'
     or coalesce(p_completion->>'direction','') not in ('goods','metallurgy','atelier')
     or coalesce(jsonb_typeof(p_completion->'contributions'),'')<>'array'
     or coalesce((p_completion->>'norm')::numeric,0)<=0
     or coalesce((p_completion->>'pay')::numeric,-1)<0
     or coalesce((p_completion->>'share')::numeric,-1)<0
     or coalesce((p_completion->>'share')::numeric,2)>1
     or (coalesce((p_completion->>'equalSplit')::boolean,false) and coalesce((p_completion->>'participantCount')::integer,0)<1) then
    raise exception 'Некорректная запись контракта';
  end if;
  if exists(select 1 from jsonb_array_elements(p_completion->'contributions') c(value)
       where coalesce((c.value->>'amount')::numeric,0)<0
          or coalesce((c.value->>'loadBonus')::numeric,0)<0
          or coalesce(c.value->>'static','')='') then
    raise exception 'В записи есть отрицательные или неполные данные участника';
  end if;
  v_id:=p_completion->>'id';
  select state into v_state from public.app_state where id=1 for update;
  if not found then raise exception 'Калькулятор ещё не инициализирован'; end if;
  if not exists(select 1 from jsonb_array_elements(coalesce(v_state->'contractCompletions','[]'::jsonb)) x where x->>'id'=v_id) then
    raise exception 'Закрытый контракт не найден';
  end if;
  select jsonb_agg(case when x->>'id'=v_id then p_completion else x end)
  into v_updated
  from jsonb_array_elements(coalesce(v_state->'contractCompletions','[]'::jsonb)) x;
  update public.app_state set state=jsonb_set(v_state,'{contractCompletions}',coalesce(v_updated,'[]'::jsonb),true),
    updated_by=auth.uid(),updated_at=now() where id=1;
end;
$$;
grant execute on function public.edit_contract_completion(jsonb) to authenticated;

revoke all on function public.create_contract_report(text,text,text,integer,text,jsonb) from public, anon;
revoke all on function public.review_report(uuid,text,text) from public, anon;
revoke all on function public.my_contract_payout_summary() from public, anon;
revoke all on function public.set_member_rank(text,integer) from public, anon;
revoke all on function public.set_member_doprank(text,text) from public, anon;
revoke all on function public.edit_contract_completion(jsonb) from public, anon;
grant execute on function public.create_contract_report(text,text,text,integer,text,jsonb) to authenticated;
grant execute on function public.review_report(uuid,text,text) to authenticated;
grant execute on function public.my_contract_payout_summary() to authenticated;
grant execute on function public.set_member_rank(text,integer) to authenticated;
grant execute on function public.set_member_doprank(text,text) to authenticated;
grant execute on function public.edit_contract_completion(jsonb) to authenticated;


-- Calculator-compatible payout function used only by the authenticated member summary.
create or replace function public.calculate_member_state_payout(
  p_state jsonb,p_static text,p_name text,p_rank integer
) returns numeric language plpgsql stable security definer
set search_path = public
as $$
declare
  v_dir jsonb;
  v_day jsonb;
  v_entry jsonb;
  v_contract jsonb;
  v_contrib jsonb;
  v_type text;
  v_day_id text;
  v_metal text;
  v_norm numeric;
  v_pay numeric;
  v_share numeric;
  v_total numeric;
  v_mine numeric;
  v_flight_count numeric;
  v_mine_flight boolean;
  v_earnings numeric:=0;
  v_extra_flight numeric:=0;
  v_extra_return numeric:=0;
  v_bonus numeric:=0;
  v_rank integer:=greatest(1,least(10,coalesce(p_rank,1)));
  v_coeff numeric;
begin
  if p_state is null then return 0; end if;
  select coalesce((x.value->>'bonus')::numeric,0) into v_bonus
  from jsonb_array_elements(coalesce(p_state->'participants','[]'::jsonb)) x(value)
  where x.value->>'static'=p_static limit 1;
  v_bonus:=coalesce(v_bonus,0);
  v_coeff:=coalesce((p_state->'settings'->'coeffs'->>v_rank::text)::numeric,
    case v_rank when 1 then 0 when 2 then 0.5 when 3 then 0.75 else 1 end);

  for v_dir in select value from jsonb_array_elements(coalesce(p_state->'directions','[]'::jsonb))
  loop
    v_type:=v_dir->>'type';
    for v_day in select value from jsonb_array_elements(coalesce(v_dir->'days','[]'::jsonb))
    loop
      -- Auto-generated contract days are paid from contractCompletions only.
      -- Skipping them here prevents double-counting the same closed contract.
      if coalesce(v_day->>'autoContractRunId','')<>'' then continue; end if;
      v_day_id:=v_day->>'id';
      v_total:=0;v_mine:=0;v_flight_count:=0;v_mine_flight:=false;
      for v_entry in select value from jsonb_array_elements(coalesce(v_dir->'participants','[]'::jsonb))
      loop
        if v_entry->>'dayId'=v_day_id then
          v_total:=v_total+coalesce((v_entry->>'amount')::numeric,0);
          if v_entry->>'name'=p_name then v_mine:=v_mine+coalesce((v_entry->>'amount')::numeric,0); end if;
          if coalesce((v_entry->>'flight')::boolean,false) then
            v_flight_count:=v_flight_count+1;
            if v_entry->>'name'=p_name then v_mine_flight:=true; end if;
          end if;
        end if;
      end loop;
      if v_day->>'responsible'=p_name then v_extra_return:=v_extra_return+coalesce((v_day->>'costs')::numeric,0); end if;
      v_norm:=0;v_pay:=0;
      if v_type='Товары' then v_norm:=160;v_pay:=213000;
      elsif v_type='Ателье' then v_norm:=105;v_pay:=196000;
      elsif v_type='Металлургия' then
        v_metal:=coalesce(v_day->>'metalType','Олово');
        v_norm:=case v_metal when 'Олово' then 65 when 'Золото' then 25 when 'Железо' then 580 when 'Медь' then 170 when 'Серебро' then 350 else 65 end;
        v_pay:=case v_metal when 'Олово' then 237200 when 'Золото' then 265000 when 'Железо' then 158000 when 'Медь' then 217500 when 'Серебро' then 197700 else 237200 end;
      end if;
      if v_norm>0 and v_total>=v_norm and v_total>0 and v_mine>0 then
        v_share:=coalesce((p_state->'settings'->'shares'->>v_type)::numeric,0.8);
        v_earnings:=v_earnings+v_pay*v_share*(v_mine/v_total);
      end if;
      if v_type='Товары' and v_mine_flight and v_flight_count>0 then
        v_extra_flight:=v_extra_flight+40000/v_flight_count;
      end if;
    end loop;
  end loop;

  for v_contract in select value from jsonb_array_elements(coalesce(p_state->'contractCompletions','[]'::jsonb))
  loop
    for v_contrib in select value from jsonb_array_elements(coalesce(v_contract->'contributions','[]'::jsonb))
    loop
      if v_contrib->>'static'=p_static then
        if coalesce((v_contrib->>'amount')::numeric,0)>0 then
          if coalesce((v_contract->>'equalSplit')::boolean,false) then
            v_earnings:=v_earnings+coalesce((v_contract->>'pay')::numeric,0)*coalesce((v_contract->>'share')::numeric,0.8)
              /greatest(1,coalesce((v_contract->>'participantCount')::numeric,jsonb_array_length(coalesce(v_contract->'contributions','[]'::jsonb))));
          else
            v_earnings:=v_earnings+coalesce((v_contract->>'pay')::numeric,0)*coalesce((v_contract->>'share')::numeric,0.8)
              *(coalesce((v_contrib->>'amount')::numeric,0)/greatest(1,coalesce((v_contract->>'norm')::numeric,1)));
          end if;
        end if;
        v_extra_flight:=v_extra_flight+coalesce((v_contrib->>'loadBonus')::numeric,0);
      end if;
    end loop;
  end loop;
  return round(v_earnings*v_coeff+v_bonus+v_extra_flight+v_extra_return,2);
end;
$$;
revoke all on function public.calculate_member_state_payout(jsonb,text,text,integer) from public, anon;

create or replace function public.my_contract_payout_summary()
returns jsonb language plpgsql stable security definer
set search_path = public
as $$
declare
  v_state jsonb;
  v_profile public.profiles%rowtype;
  v_week numeric:=0;
  v_lifetime numeric:=0;
  v_history jsonb;
  v_person jsonb;
  v_rank integer;
  v_name text;
begin
  select * into v_profile from public.profiles where id=auth.uid();
  if not found then raise exception 'Профиль не найден'; end if;
  select state into v_state from public.app_state where id=1;
  if v_state is null then return jsonb_build_object('week',0,'lifetime',0); end if;
  v_week:=public.calculate_member_state_payout(v_state,v_profile.game_static,v_profile.display_name,v_profile.rank);
  v_lifetime:=v_week;

  for v_history in select value from jsonb_array_elements(coalesce(v_state->'history','[]'::jsonb))
  loop
    v_person:=null;
    select value into v_person from jsonb_array_elements(coalesce(v_history->'participants','[]'::jsonb))
    where value->>'static'=v_profile.game_static limit 1;
    v_rank:=coalesce((v_person->>'rank')::integer,v_profile.rank);
    v_name:=coalesce(v_person->>'name',v_profile.display_name);
    v_lifetime:=v_lifetime+public.calculate_member_state_payout(v_history,v_profile.game_static,v_name,v_rank);
  end loop;
  return jsonb_build_object('week',round(v_week,2),'lifetime',round(v_lifetime,2));
end;
$$;
revoke all on function public.my_contract_payout_summary() from public, anon;
grant execute on function public.my_contract_payout_summary() to authenticated;


-- Enable live report notifications when the Supabase Realtime publication is available.
do $$
begin
  if exists(select 1 from pg_publication where pubname='supabase_realtime') then
    begin
      execute 'alter publication supabase_realtime add table public.reports';
    exception when duplicate_object then
      null;
    end;
  end if;
end $$;

-- Keep newly registered accounts in the shared calculator roster automatically.
create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer
set search_path = public
as $$
declare v_static text;
declare v_name text;
declare v_roster jsonb;
begin
  v_static:=coalesce(new.raw_user_meta_data->>'game_static','pending-'||replace(new.id::text,'-',''));
  v_name:=coalesce(new.raw_user_meta_data->>'display_name','Новый участник');
  insert into public.profiles(id,display_name,game_static,role,rank,status)
  values(new.id,v_name,v_static,'member',1,'Активен')
  on conflict(id) do nothing;

  select p.value into v_roster
  from public.app_state a
  cross join lateral jsonb_array_elements(coalesce(a.state->'participants','[]'::jsonb)) p(value)
  where a.id=1 and p.value->>'static'=v_static
  limit 1;

  if v_roster is not null then
    update public.profiles
    set rank=greatest(0,least(10,coalesce((v_roster->>'rank')::integer,1))),
        status=case when v_roster->>'status' in ('Активен','Отпуск','Твинк','ЧС') then v_roster->>'status' else 'Активен' end,
        doprank=coalesce(v_roster->>'doprank','')
    where id=new.id;
  else
    update public.app_state a
    set state=jsonb_set(coalesce(a.state,'{}'::jsonb),'{participants}',
      coalesce(a.state->'participants','[]'::jsonb)||jsonb_build_array(jsonb_build_object(
        'name',v_name,'static',v_static,'rank',1,'status','Активен','doprank','','bonus',0,'reason',''
      )),true),
      updated_at=now()
    where a.id=1;
  end if;
  return new;
end;
$$;

-- Report creation must go through the validated transactional RPC; no direct client inserts.
revoke insert on public.reports from authenticated;
grant select on public.reports to authenticated;
drop policy if exists "reports insert own pending" on public.reports;


-- =========================================================
-- STONE FAMILY V3 PATCH: role sync, report deletion/editing,
-- account deletion and automatic closure for every contract.
-- Run this block after the original schema when upgrading.
-- =========================================================

create or replace function public.set_member_role(p_user_id uuid,p_role text)
returns void language plpgsql security definer set search_path=public as $$
begin
  if public.current_app_role()<>'admin' then raise exception 'Только администратор может менять роль аккаунта'; end if;
  if p_role not in ('admin','deputy','member') then raise exception 'Недопустимая роль аккаунта'; end if;
  update public.profiles set role=p_role where id=p_user_id;
  if not found then raise exception 'Аккаунт не найден'; end if;
end; $$;

create or replace function public.set_member_doprank(p_static text,p_doprank text)
returns void language plpgsql security definer set search_path=public as $$
declare v_state jsonb; declare v_people jsonb;
begin
  if not public.is_staff() then raise exception 'Недостаточно прав'; end if;
  update public.profiles set doprank=coalesce(p_doprank,'') where game_static=p_static;
  if not found then raise exception 'Участник не найден'; end if;
  select state into v_state from public.app_state where id=1 for update;
  if v_state is not null then
    select coalesce(jsonb_agg(case when value->>'static'=p_static then jsonb_set(value,'{doprank}',to_jsonb(coalesce(p_doprank,'')),true) else value end),'[]'::jsonb)
      into v_people from jsonb_array_elements(coalesce(v_state->'participants','[]'::jsonb));
    update public.app_state set state=jsonb_set(v_state,'{participants}',v_people,true),updated_by=auth.uid(),updated_at=now() where id=1;
  end if;
end; $$;

create or replace function public.set_member_rank(p_static text,p_rank integer)
returns void language plpgsql security definer set search_path=public as $$
declare v_state jsonb; declare v_people jsonb;
begin
  if not public.is_staff() then raise exception 'Недостаточно прав'; end if;
  if p_rank<1 or p_rank>10 then raise exception 'Ранг должен быть от 1 до 10'; end if;
  update public.profiles set rank=p_rank where game_static=p_static;
  if not found then raise exception 'Участник не найден'; end if;
  select state into v_state from public.app_state where id=1 for update;
  if v_state is not null then
    select coalesce(jsonb_agg(case when value->>'static'=p_static then jsonb_set(value,'{rank}',to_jsonb(p_rank),true) else value end),'[]'::jsonb)
      into v_people from jsonb_array_elements(coalesce(v_state->'participants','[]'::jsonb));
    update public.app_state set state=jsonb_set(v_state,'{participants}',v_people,true),updated_by=auth.uid(),updated_at=now() where id=1;
  end if;
end; $$;

-- Allow removing accounts that created contracts or reviewed reports without blocking deletion.
alter table public.contract_runs alter column created_by drop not null;
alter table public.contract_runs drop constraint if exists contract_runs_created_by_fkey;
alter table public.contract_runs add constraint contract_runs_created_by_fkey foreign key(created_by) references auth.users(id) on delete set null;
alter table public.reports drop constraint if exists reports_reviewed_by_fkey;
alter table public.reports add constraint reports_reviewed_by_fkey foreign key(reviewed_by) references auth.users(id) on delete set null;
alter table public.app_state drop constraint if exists app_state_updated_by_fkey;
alter table public.app_state add constraint app_state_updated_by_fkey foreign key(updated_by) references auth.users(id) on delete set null;

create or replace function public.admin_delete_member(p_user_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare v_static text; declare v_target_role text; declare v_run_id uuid; declare v_run_ids uuid[];
begin
  if not public.is_staff() then raise exception 'Недостаточно прав'; end if;
  if p_user_id=auth.uid() then raise exception 'Нельзя удалить собственный аккаунт'; end if;
  select game_static,role into v_static,v_target_role from public.profiles where id=p_user_id;
  if v_static is null then raise exception 'Участник не найден'; end if;
  if public.current_app_role()='deputy' and v_target_role='admin' then raise exception 'Заместитель не может удалить аккаунт администратора'; end if;
  update public.app_state a set state=jsonb_set(a.state,'{participants}',coalesce((select jsonb_agg(x.value) from jsonb_array_elements(coalesce(a.state->'participants','[]'::jsonb)) x(value) where x.value->>'static'<>v_static),'[]'::jsonb),true),updated_by=auth.uid(),updated_at=now() where a.id=1;
  select coalesce(array_agg(distinct run_id),array[]::uuid[]) into v_run_ids from public.reports where user_id=p_user_id and run_id is not null;
  delete from auth.users where id=p_user_id;
  foreach v_run_id in array v_run_ids loop
    update public.contract_runs set progress=(select coalesce(sum(quantity),0) from public.reports where run_id=v_run_id and status='approved' and action='deliver') where id=v_run_id;
    if not exists(select 1 from public.reports where run_id=v_run_id and action='activate' and status='approved') then
      update public.contract_runs set status='cancelled',closed_at=null where id=v_run_id;
      update public.app_state a set state=jsonb_set(a.state,'{contractCompletions}',coalesce((select jsonb_agg(x.value) from jsonb_array_elements(coalesce(a.state->'contractCompletions','[]'::jsonb)) x(value) where x.value->>'id'<>v_run_id::text),'[]'::jsonb),true),updated_by=auth.uid(),updated_at=now() where a.id=1;
    else
      perform public.rebuild_contract_completion(v_run_id);
    end if;
  end loop;
end; $$;

create or replace function public.rebuild_contract_completion(p_run_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare v_run public.contract_runs%rowtype; declare v_state jsonb; declare v_share numeric; declare v_pay numeric; declare v_contributions jsonb; declare v_completion jsonb; declare v_participant_count integer;
begin
  select * into v_run from public.contract_runs where id=p_run_id for update;
  if not found then raise exception 'Контракт не найден'; end if;
  if v_run.progress<v_run.norm then
    update public.contract_runs set status='active',closed_at=null where id=p_run_id;
    select state into v_state from public.app_state where id=1 for update;
    if v_state is not null then update public.app_state set state=jsonb_set(v_state,'{contractCompletions}',coalesce((select jsonb_agg(x.value) from jsonb_array_elements(coalesce(v_state->'contractCompletions','[]'::jsonb)) x(value) where x.value->>'id'<>p_run_id::text),'[]'::jsonb),true),updated_by=auth.uid(),updated_at=now() where id=1; end if;
    return;
  end if;
  if v_run.direction='goods' then v_pay:=213000;
  elsif v_run.direction='atelier' then v_pay:=196000;
  else v_pay:=case v_run.metal_type when 'Олово' then 237200 when 'Золото' then 265000 when 'Железо' then 158000 when 'Медь' then 217500 when 'Серебро' then 197700 end; end if;
  select state into v_state from public.app_state where id=1 for update;
  v_share:=coalesce((v_state->'settings'->'shares'->>case v_run.direction when 'goods' then 'Товары' when 'atelier' then 'Ателье' else 'Металлургия' end)::numeric,0.8);
  with delivered as (
    select game_static,display_name,sum(quantity)::numeric amount from public.reports where run_id=p_run_id and status='approved' and action='deliver' group by game_static,display_name
  ), loading_people as (
    select distinct ids.static,coalesce(p.display_name,ids.static) display_name
    from public.reports r cross join lateral (select r.game_static static union select jsonb_array_elements_text(r.helper_statics) static) ids
    left join public.profiles p on p.game_static=ids.static
    where r.run_id=p_run_id and r.status='approved' and r.action='loaded'
  ), loading_count as (select count(*)::numeric n from loading_people), merged as (
    select d.game_static static,d.display_name,d.amount,0::numeric load_bonus from delivered d
    union all select l.static,l.display_name,0::numeric,case when v_run.direction='goods' then 40000/nullif((select n from loading_count),0) else 0 end from loading_people l
  )
  select coalesce(jsonb_agg(jsonb_build_object('static',q.static,'name',q.display_name,'amount',q.amount,'loadBonus',q.load_bonus)),'[]'::jsonb)
  into v_contributions from (select static,display_name,sum(amount) amount,sum(load_bonus) load_bonus from merged group by static,display_name) q;
  select count(distinct user_id)::integer into v_participant_count from public.reports where run_id=p_run_id and status='approved' and action='deliver';
  v_completion:=jsonb_build_object('id',v_run.id,'direction',v_run.direction,'metalType',v_run.metal_type,'norm',v_run.norm,'pay',v_pay,'share',v_share,'equalSplit',v_run.direction in ('goods','metallurgy'),'participantCount',v_participant_count,'closed_at',coalesce(v_run.closed_at,now()),'contributions',v_contributions);
  insert into public.app_state as current_state(id,state,updated_by,updated_at) values(1,jsonb_build_object('contractCompletions',jsonb_build_array(v_completion)),auth.uid(),now())
  on conflict(id) do update set state=jsonb_set(coalesce(current_state.state,'{}'::jsonb),'{contractCompletions}',
    coalesce((select jsonb_agg(x.value) from jsonb_array_elements(coalesce(current_state.state->'contractCompletions','[]'::jsonb)) x(value) where x.value->>'id'<>p_run_id::text),'[]'::jsonb)||jsonb_build_array(v_completion),true),updated_by=auth.uid(),updated_at=now();
  update public.contract_runs set status='closed',closed_at=coalesce(closed_at,now()),progress=norm where id=p_run_id;
end; $$;

-- V5: all contract types close automatically as soon as approved delivery progress reaches the norm; no separate close report is needed.
create or replace function public.review_report(p_report_id uuid,p_status text,p_note text default '')
returns void language plpgsql security definer set search_path=public as $$
declare v_report public.reports%rowtype; declare v_run public.contract_runs%rowtype;
begin
  if not public.is_staff() then raise exception 'Недостаточно прав'; end if;
  if p_status not in ('approved','rejected') then raise exception 'Недопустимый статус'; end if;
  if p_status='rejected' and length(trim(coalesce(p_note,'')))=0 then raise exception 'Укажите причину отклонения'; end if;
  select * into v_report from public.reports where id=p_report_id for update;
  if not found or v_report.status<>'pending' then raise exception 'Отчёт уже обработан или не найден'; end if;
  update public.reports set status=p_status,review_note=coalesce(p_note,''),reviewed_by=auth.uid(),reviewed_at=now() where id=p_report_id;
  if v_report.run_id is null then return; end if;
  select * into v_run from public.contract_runs where id=v_report.run_id for update;
  if not found then raise exception 'Контракт не найден'; end if;
  if p_status='rejected' then
    if v_report.action='activate' then update public.contract_runs set status='cancelled' where id=v_run.id; end if;
    return;
  end if;
  if v_report.action='activate' then
    if v_run.status<>'pending_activation' then raise exception 'Активация уже обработана'; end if;
    update public.contract_runs set status='active' where id=v_run.id;
    return;
  end if;
  if v_report.action='deliver' then
    update public.contract_runs set progress=(select coalesce(sum(quantity),0) from public.reports where run_id=v_run.id and status='approved' and action='deliver') where id=v_run.id returning * into v_run;
  end if;
  if v_run.progress>=v_run.norm then perform public.rebuild_contract_completion(v_run.id); end if;
end; $$;

create or replace function public.edit_contract_report(p_report_id uuid,p_quantity integer)
returns void language plpgsql security definer set search_path=public as $$
declare v_report public.reports%rowtype; declare v_run public.contract_runs%rowtype;
begin
  if not public.is_staff() then raise exception 'Недостаточно прав'; end if;
  if p_quantity<0 then raise exception 'Количество не может быть отрицательным'; end if;
  select * into v_report from public.reports where id=p_report_id for update;
  if not found or v_report.status<>'approved' or v_report.action<>'deliver' then raise exception 'Можно менять только одобренные отчёты о доставке'; end if;
  update public.reports set quantity=p_quantity where id=p_report_id;
  select * into v_run from public.contract_runs where id=v_report.run_id for update;
  update public.contract_runs set progress=(select coalesce(sum(quantity),0) from public.reports where run_id=v_report.run_id and status='approved' and action='deliver') where id=v_report.run_id returning * into v_run;
  perform public.rebuild_contract_completion(v_run.id);
end; $$;

create or replace function public.delete_contract_report(p_report_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare v_report public.reports%rowtype; declare v_run public.contract_runs%rowtype;
begin
  if not public.is_staff() then raise exception 'Недостаточно прав'; end if;
  select * into v_report from public.reports where id=p_report_id for update;
  if not found then raise exception 'Отчёт не найден'; end if;
  delete from public.reports where id=p_report_id;
  if v_report.run_id is null then return; end if;
  select * into v_run from public.contract_runs where id=v_report.run_id for update;
  if not found then return; end if;
  if v_report.action='activate' then
    delete from public.reports where run_id=v_run.id;
    update public.contract_runs set status='cancelled',progress=0,closed_at=null where id=v_run.id;
    update public.app_state a set state=jsonb_set(a.state,'{contractCompletions}',coalesce((select jsonb_agg(x.value) from jsonb_array_elements(coalesce(a.state->'contractCompletions','[]'::jsonb)) x(value) where x.value->>'id'<>v_run.id::text),'[]'::jsonb),true),updated_by=auth.uid(),updated_at=now() where a.id=1;
    return;
  end if;
  update public.contract_runs set progress=(select coalesce(sum(quantity),0) from public.reports where run_id=v_run.id and status='approved' and action='deliver') where id=v_run.id returning * into v_run;
  perform public.rebuild_contract_completion(v_run.id);
end; $$;

-- Staff can remove screenshot objects when deleting a report.
drop policy if exists "proof delete staff" on storage.objects;
create policy "proof delete staff" on storage.objects for delete to authenticated using (bucket_id='report-proofs' and public.is_staff());

revoke all on function public.set_member_role(uuid,text) from public,anon;
revoke all on function public.set_member_doprank(text,text) from public,anon;
revoke all on function public.set_member_rank(text,integer) from public,anon;
revoke all on function public.admin_delete_member(uuid) from public,anon;
revoke all on function public.rebuild_contract_completion(uuid) from public,anon;
revoke all on function public.edit_contract_report(uuid,integer) from public,anon;
revoke all on function public.delete_contract_report(uuid) from public,anon;
revoke all on function public.review_report(uuid,text,text) from public,anon;
grant execute on function public.set_member_role(uuid,text) to authenticated;
grant execute on function public.set_member_doprank(text,text) to authenticated;
grant execute on function public.set_member_rank(text,integer) to authenticated;
grant execute on function public.admin_delete_member(uuid) to authenticated;
grant execute on function public.edit_contract_report(uuid,integer) to authenticated;
grant execute on function public.delete_contract_report(uuid) to authenticated;
grant execute on function public.review_report(uuid,text,text) to authenticated;


create or replace function public.edit_contract_loading(p_report_id uuid,p_helper_statics jsonb)
returns void language plpgsql security definer set search_path=public as $$
declare v_report public.reports%rowtype;
begin
  if not public.is_staff() then raise exception 'Недостаточно прав'; end if;
  if jsonb_typeof(coalesce(p_helper_statics,'[]'::jsonb))<>'array' then raise exception 'Некорректный список помощников'; end if;
  select * into v_report from public.reports where id=p_report_id for update;
  if not found or v_report.status<>'approved' or v_report.action<>'loaded' or v_report.direction<>'goods' then raise exception 'Можно менять только одобренную запись погрузки товаров'; end if;
  if exists(select 1 from jsonb_array_elements_text(coalesce(p_helper_statics,'[]'::jsonb)) h where h.value=v_report.game_static) then raise exception 'Автор отчёта уже учитывается автоматически'; end if;
  if exists(select 1 from jsonb_array_elements_text(coalesce(p_helper_statics,'[]'::jsonb)) h where not exists(select 1 from public.profiles p where p.game_static=h.value and p.status<>'ЧС')) then raise exception 'Один из помощников не найден или находится в ЧС'; end if;
  update public.reports set helper_statics=coalesce(p_helper_statics,'[]'::jsonb) where id=p_report_id;
  if exists(select 1 from public.contract_runs where id=v_report.run_id and status='closed') then perform public.rebuild_contract_completion(v_report.run_id); end if;
end; $$;

revoke all on function public.edit_contract_loading(uuid,jsonb) from public,anon;
grant execute on function public.edit_contract_loading(uuid,jsonb) to authenticated;


-- =========================================================
-- V4: separate account permissions from member roles + archives
-- =========================================================
alter table public.profiles add column if not exists is_super_admin boolean not null default false;

create or replace function public.is_super_admin()
returns boolean language sql stable security definer set search_path=public as $$
  select coalesce((select is_super_admin from public.profiles where id=auth.uid()),false)
$$;

create or replace function public.set_member_role(p_user_id uuid,p_role text)
returns void language plpgsql security definer set search_path=public as $$
begin
  if not public.is_super_admin() then raise exception 'Только главный администратор может назначать администратора и заместителей'; end if;
  if p_role not in ('admin','deputy','member') then raise exception 'Недопустимая роль аккаунта'; end if;
  if p_user_id=auth.uid() and p_role<>'admin' then raise exception 'Нельзя снять с себя полномочия главного администратора'; end if;
  update public.profiles set role=p_role where id=p_user_id;
  if not found then raise exception 'Аккаунт не найден'; end if;
end; $$;
revoke all on function public.set_member_role(uuid,text) from public,anon;
grant execute on function public.set_member_role(uuid,text) to authenticated;

create table if not exists public.report_week_archives(
  week_start date primary key,
  reports jsonb not null default '[]'::jsonb,
  archived_at timestamptz not null default now()
);
create table if not exists public.report_month_archives(
  month_start date primary key,
  weeks jsonb not null default '[]'::jsonb,
  archived_at timestamptz not null default now()
);
alter table public.report_week_archives enable row level security;
alter table public.report_month_archives enable row level security;
drop policy if exists "staff read weekly report archives" on public.report_week_archives;
create policy "staff read weekly report archives" on public.report_week_archives for select to authenticated using(public.is_staff());
drop policy if exists "staff read monthly report archives" on public.report_month_archives;
create policy "staff read monthly report archives" on public.report_month_archives for select to authenticated using(public.is_staff());

create or replace function public.archive_old_reports()
returns void language plpgsql security definer set search_path=public as $$
declare v_week_start date; declare v_month_start date; declare v_group record;
begin
  -- Function execution is restricted by GRANT to authenticated users; postgres/cron can also invoke it for scheduled archiving.
  v_week_start:=date_trunc('week',now())::date;
  for v_group in select date_trunc('week',created_at)::date as week_start,jsonb_agg(to_jsonb(r) order by created_at) as payload
    from public.reports r where created_at < v_week_start and status in ('approved','rejected')
      and (run_id is null or exists(select 1 from public.contract_runs cr where cr.id=r.run_id and cr.status in ('closed','cancelled'))) group by 1 loop
    insert into public.report_week_archives(week_start,reports) values(v_group.week_start,v_group.payload)
    on conflict(week_start) do update set reports=(select coalesce(jsonb_agg(distinct value),'[]'::jsonb) from jsonb_array_elements(public.report_week_archives.reports||excluded.reports) as e(value));
  end loop;
  delete from public.reports r where r.created_at < v_week_start and r.status in ('approved','rejected')
    and (r.run_id is null or exists(select 1 from public.contract_runs cr where cr.id=r.run_id and cr.status in ('closed','cancelled')));
  v_month_start:=date_trunc('month',now())::date;
  for v_group in select date_trunc('month',week_start)::date as month_start,
      jsonb_agg(jsonb_build_object('week_start',week_start,'reports',reports) order by week_start) as payload
    from public.report_week_archives where week_start < v_month_start group by 1 loop
    insert into public.report_month_archives(month_start,weeks) values(v_group.month_start,v_group.payload)
    on conflict(month_start) do update set weeks=(select coalesce(jsonb_agg(distinct value),'[]'::jsonb) from jsonb_array_elements(public.report_month_archives.weeks||excluded.weeks) as e(value));
  end loop;
  delete from public.report_week_archives where week_start < v_month_start;
end; $$;
revoke all on function public.archive_old_reports() from public,anon;
grant execute on function public.archive_old_reports() to authenticated;

create or replace function public.my_report_archives()
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_static text; declare v_result jsonb; declare v_monthly jsonb; declare v_weekly jsonb;
begin
  select game_static into v_static from public.profiles where id=auth.uid();
  if v_static is null then raise exception 'Профиль не найден'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('month_start',m.month_start,'weeks',
    coalesce((select jsonb_agg(jsonb_build_object('week_start',w->>'week_start','reports',
      coalesce((select jsonb_agg(r) from jsonb_array_elements(coalesce(w->'reports','[]'::jsonb)) as report_rows(r) where r->>'game_static'=v_static),'[]'::jsonb)
    )) from jsonb_array_elements(m.weeks) as week_rows(w)),'[]'::jsonb)
  ) order by m.month_start desc),'[]'::jsonb) into v_monthly from public.report_month_archives m;
  select coalesce(jsonb_agg(jsonb_build_object('week_start',a.week_start,'reports',
    coalesce((select jsonb_agg(r) from jsonb_array_elements(a.reports) as report_rows(r) where r->>'game_static'=v_static),'[]'::jsonb)
  ) order by a.week_start desc),'[]'::jsonb) into v_weekly from public.report_week_archives a;
  v_result:=jsonb_build_object('monthly',coalesce(v_monthly,'[]'::jsonb),'weekly',coalesce(v_weekly,'[]'::jsonb));
  return v_result;
end; $$;
revoke all on function public.my_report_archives() from public,anon;
grant execute on function public.my_report_archives() to authenticated;


create or replace function public.admin_delete_member(p_user_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare v_static text; declare v_target_role text; declare v_target_super boolean; declare v_run_id uuid; declare v_run_ids uuid[];
begin
  if not public.is_staff() then raise exception 'Недостаточно прав'; end if;
  if p_user_id=auth.uid() then raise exception 'Нельзя удалить собственный аккаунт'; end if;
  select game_static,role,is_super_admin into v_static,v_target_role,v_target_super from public.profiles where id=p_user_id;
  if v_static is null then raise exception 'Участник не найден'; end if;
  if v_target_super and not public.is_super_admin() then raise exception 'Только главный администратор может удалить главного администратора'; end if;
  if public.current_app_role()='deputy' and v_target_role in ('admin','deputy') then raise exception 'Заместитель не может удалить аккаунт администратора или заместителя'; end if;
  if public.current_app_role()='admin' and not public.is_super_admin() and v_target_role='admin' then raise exception 'Только главный администратор может удалить администратора'; end if;
  update public.app_state a set state=jsonb_set(a.state,'{participants}',coalesce((select jsonb_agg(x.value) from jsonb_array_elements(coalesce(a.state->'participants','[]'::jsonb)) x(value) where x.value->>'static'<>v_static),'[]'::jsonb),true),updated_by=auth.uid(),updated_at=now() where a.id=1;
  select coalesce(array_agg(distinct run_id),array[]::uuid[]) into v_run_ids from public.reports where user_id=p_user_id and run_id is not null;
  delete from auth.users where id=p_user_id;
  foreach v_run_id in array v_run_ids loop
    update public.contract_runs set progress=(select coalesce(sum(quantity),0) from public.reports where run_id=v_run_id and status='approved' and action='deliver') where id=v_run_id;
    if not exists(select 1 from public.reports where run_id=v_run_id and action='activate' and status='approved') then
      update public.contract_runs set status='cancelled',closed_at=null where id=v_run_id;
      update public.app_state a set state=jsonb_set(a.state,'{contractCompletions}',coalesce((select jsonb_agg(x.value) from jsonb_array_elements(coalesce(a.state->'contractCompletions','[]'::jsonb)) x(value) where x.value->>'id'<>v_run_id::text),'[]'::jsonb),true),updated_by=auth.uid(),updated_at=now() where a.id=1;
    else perform public.rebuild_contract_completion(v_run_id); end if;
  end loop;
end; $$;
revoke all on function public.admin_delete_member(uuid) from public,anon;
grant execute on function public.admin_delete_member(uuid) to authenticated;


-- OPTIONAL: enable pg_cron in Supabase Database -> Extensions, then run these statements
-- to archive closed reports every day even if no administrator logs in.
-- create extension if not exists pg_cron;
-- select cron.schedule('stone-family-report-archive', '15 0 * * *', 'select public.archive_old_reports();');


-- V5.3: authoritative server clock for date-driven automation and header calendar.
create or replace function public.stone_server_now()
returns timestamptz language sql stable security invoker set search_path=public as $$ select clock_timestamp() $$;
revoke all on function public.stone_server_now() from public,anon;
grant execute on function public.stone_server_now() to authenticated;

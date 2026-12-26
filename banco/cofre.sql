-- Só duas pessoas (lugar 1 e 2) entram. Todo o resto fica trancado pelo RLS.
create schema if not exists privado;
revoke all on schema privado from public;
grant usage on schema privado to authenticated;

create table public.membros(
  user_id uuid primary key references auth.users(id) on delete cascade,
  lugar smallint not null unique check (lugar in (1,2)),
  entrou timestamptz not null default now()
);
create table privado.convites(
  hash text primary key,
  lugar smallint not null check (lugar in (1,2)),
  vence timestamptz not null,
  usado timestamptz
);
create sequence public.itens_rev;
create table public.itens(
  tipo text not null check (tipo in ('mem','carta','plano','meta','segredo')),
  id text not null check (length(id) between 1 and 60),
  dono uuid not null default auth.uid() references auth.users(id) on delete cascade,
  dados jsonb not null default '{}' check (jsonb_typeof(dados)='object' and octet_length(dados::text)<60000),
  foto text check (length(foto)<200),
  apagado boolean not null default false,
  mudou timestamptz not null default now(),
  rev bigint not null default 0,
  primary key (tipo,id)
);
create index itens_rev_idx on public.itens(rev);
create index itens_dono_idx on public.itens(dono);

create function privado.membro() returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.membros where user_id=(select auth.uid())) $$;
create function privado.carimba() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if tg_op='UPDATE' then new.dono:=old.dono; end if;
  new.mudou:=now(); new.rev:=nextval('public.itens_rev'); return new;
end $$;
create trigger carimba before insert or update on public.itens for each row execute function privado.carimba();

alter table public.membros enable row level security;
alter table public.itens enable row level security;
alter table privado.convites enable row level security;
create policy "os dois se veem" on public.membros for select to authenticated using ((select privado.membro()));
create policy "ver" on public.itens for select to authenticated
  using ((select privado.membro()) and (tipo<>'segredo' or dono=(select auth.uid())));
create policy "por" on public.itens for insert to authenticated
  with check ((select privado.membro()) and dono=(select auth.uid()));
create policy "mudar" on public.itens for update to authenticated
  using ((select privado.membro()) and (tipo not in ('segredo','carta') or dono=(select auth.uid())))
  with check ((select privado.membro()) and (tipo not in ('segredo','carta') or dono=(select auth.uid())));

revoke all on public.membros, public.itens from anon, authenticated;
revoke all on sequence public.itens_rev from anon, authenticated;
grant select on public.membros to authenticated;
grant select on public.itens to authenticated;
grant insert(tipo,id,dados,foto,apagado), update(tipo,id,dados,foto,apagado) on public.itens to authenticated;
grant select,insert,update,delete on public.membros to service_role;

-- convites de uso único, guardados só como hash
create function privado.hash(c text) returns text language sql immutable set search_path='' as
$$ select encode(sha256(convert_to(regexp_replace(upper(c),'[^A-Z0-9]','','g'),'UTF8')),'hex') $$;
create function privado.novo_convite(p_lugar smallint, p_dias int) returns text language plpgsql security definer set search_path='' as $$
declare a text:='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; b bytea:=extensions.gen_random_bytes(10); c text:='';
begin
  for i in 0..9 loop c:=c||substr(a,(get_byte(b,i)%32)+1,1); end loop;
  delete from privado.convites where lugar=p_lugar or vence<now();
  insert into privado.convites values(privado.hash(c),p_lugar,now()+make_interval(days=>p_dias),null);
  return substr(c,1,5)||'-'||substr(c,6);
end $$;
create function public.criar_convite(p_lugar smallint) returns text language plpgsql security definer set search_path='' as $$
begin
  if not privado.membro() then raise exception 'nao pode' using errcode='42501'; end if;
  return privado.novo_convite(p_lugar,7);
end $$;
-- vale de novo por 10 minutos depois de usado, pra não perder o código se a internet cair no meio
create function public.usar_convite(p_codigo text) returns smallint language sql security definer set search_path='' as $$
  update privado.convites set usado=coalesce(usado,now())
  where hash=privado.hash(p_codigo) and vence>now() and (usado is null or usado>now()-interval '10 minutes') returning lugar $$;
revoke all on all functions in schema privado from public, anon, authenticated;
grant execute on function privado.membro() to authenticated;
revoke all on function public.criar_convite(smallint), public.usar_convite(text) from public, anon, authenticated;
grant execute on function public.criar_convite(smallint) to authenticated;
grant execute on function public.usar_convite(text) to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('fotos','fotos',false,6291456,array['image/jpeg','image/png','image/webp']);
create policy "fotos ver" on storage.objects for select to authenticated using (bucket_id='fotos' and (select privado.membro()));
create policy "fotos por" on storage.objects for insert to authenticated with check (bucket_id='fotos' and (select privado.membro()));
create policy "fotos tirar" on storage.objects for delete to authenticated using (bucket_id='fotos' and (select privado.membro()));

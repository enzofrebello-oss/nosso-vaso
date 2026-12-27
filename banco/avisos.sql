-- avisos no celular: aparelhos inscritos, chave do servidor e o que cada aviso diz
create table privado.aparelhos(
  endpoint text primary key check (length(endpoint)<1200 and endpoint ~ '^https://(fcm\.googleapis\.com|web\.push\.apple\.com|[a-z0-9.-]+\.push\.apple\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)/'),
  dono uuid not null references auth.users(id) on delete cascade,
  p256dh text not null check (p256dh ~ '^[A-Za-z0-9_-]{80,100}$'),
  auth text not null check (auth ~ '^[A-Za-z0-9_-]{16,40}$'),
  criado timestamptz not null default now()
);
create index aparelhos_dono_idx on privado.aparelhos(dono);
create table privado.avisos(chave text primary key, dono uuid, grupo text, em timestamptz not null default now());
create table privado.vapid(id int primary key default 1 check (id=1), pub text not null, priv text not null);
alter table privado.aparelhos enable row level security;
alter table privado.avisos enable row level security;
alter table privado.vapid enable row level security;
-- o que já existe não vira aviso
insert into privado.avisos(chave,dono,grupo) select tipo||'/'||id||case when id like 's-%' then '/'||coalesce(dados->>'n','0') else '' end,dono,'antigo' from public.itens on conflict do nothing;

create function public.guarda_aparelho(p_endpoint text,p_p256dh text,p_auth text) returns void language plpgsql security definer set search_path='' as $$
begin
  if not privado.membro() then raise exception 'nao pode' using errcode='42501'; end if;
  insert into privado.aparelhos(endpoint,dono,p256dh,auth) values(p_endpoint,auth.uid(),p_p256dh,p_auth)
  on conflict(endpoint) do update set dono=auth.uid(),p256dh=excluded.p256dh,auth=excluded.auth,criado=now();
  delete from privado.aparelhos where dono=auth.uid() and endpoint not in (select endpoint from privado.aparelhos where dono=auth.uid() order by criado desc limit 5);
end $$;
create function public.tira_aparelho(p_endpoint text) returns void language sql security definer set search_path='' as
$$ delete from privado.aparelhos where endpoint=p_endpoint and dono=(select auth.uid()) $$;
create function public.aparelho_morto(p_endpoint text) returns void language sql security definer set search_path='' as
$$ delete from privado.aparelhos where endpoint=p_endpoint $$;
create function public.chave_push(p_pub text default null,p_priv text default null) returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if p_pub is not null and p_priv is not null then insert into privado.vapid(pub,priv) values(p_pub,p_priv) on conflict do nothing; end if;
  return (select jsonb_build_object('pub',pub,'priv',priv) from privado.vapid);
end $$;

-- confere se a coisa existe e é de quem pediu, monta o texto e devolve pra quem mandar. Nunca avisa duas vezes a mesma coisa.
create function public.prepara_aviso(p_user uuid,p_tipo text,p_id text) returns jsonb language plpgsql security definer set search_path='' as $$
declare l smallint; r public.itens; n text; b text; aba text; t text; tag text; ch text; g text:=null; alvo uuid;
begin
  select lugar into l from public.membros where user_id=p_user; if l is null then return null; end if;
  if p_tipo='teste' then
    t:='Os avisos tão ligados'; b:='É assim que vai chegar no teu celular.'; aba:='hoje'; tag:='teste'; alvo:=p_user;
  else
    select * into r from public.itens where tipo=p_tipo and id=p_id and dono=p_user and not apagado; if not found then return null; end if;
    select user_id into alvo from public.membros where user_id<>p_user limit 1; if alvo is null then return null; end if;
    select left(coalesce(nullif(dados->>('n'||l),''),'Teu amor'),24) into n from public.itens where tipo='meta' and id='casal'; n:=coalesce(n,'Teu amor');
    ch:=p_tipo||'/'||p_id; tag:=ch;
    if p_tipo='carta' then aba:='cartinhas';
      if r.dados->>'tipo'='pote' then t:='Bilhete novo no potinho'; b:=n||' escreveu um pra ti. Dá pra tirar um por dia.';
      else t:='Chegou um envelope'; b:=n||' te escreveu uma carta. Vê a hora certa de abrir.'; end if;
    elsif p_tipo='mem' then aba:='memorias'; t:='Lembrança nova no quadro'; b:=n||' colou uma lembrança de vocês.';
    elsif p_tipo='plano' then aba:='nos'; t:='Plano novo'; b:=n||' pôs mais uma coisa pra vocês fazerem.';
    elsif p_tipo='sinal' and p_id like 's-%' then aba:='hoje'; ch:=ch||'/'||coalesce(r.dados->>'n','0'); tag:='saudade'; g:='s'; t:=n||' tá com saudade de ti'; b:='Toca pra mandar de volta.';
    elsif p_tipo='sinal' and p_id like 'r-%' then aba:='dia'; tag:='pergunta';
      if exists(select 1 from public.itens where tipo='resp' and dono=alvo and not apagado and left(id,10)=substr(p_id,3,10)) then t:='O aviãozinho de '||n||' chegou'; b:='Toca pra ler as duas respostas.';
      else t:=n||' respondeu a pergunta do dia'; b:='Responde a tua pra poder ler.'; end if;
    elsif p_tipo='sinal' and p_id like 'c-%' then aba:='dia'; t:=n||' comentou a tua resposta'; b:='Toca pra ver.';
    elsif p_tipo='sinal' and p_id like 'h-%' then aba:='dia'; tag:='humor'; t:=n||' contou como tá hoje'; b:='Dá uma olhada e conta como tu tá.';
    else return null; end if;
    if g='s' and exists(select 1 from privado.avisos where dono=p_user and grupo='s' and em>now()-interval '40 seconds') then
      insert into privado.avisos(chave,dono,grupo) values(ch,p_user,'junto') on conflict do nothing; return null; end if;
    insert into privado.avisos(chave,dono,grupo) values(ch,p_user,g) on conflict do nothing; if not found then return null; end if;
  end if;
  return jsonb_build_object('titulo',t,'texto',b,'aba',aba,'tag',tag,'para',coalesce((select jsonb_agg(jsonb_build_object('endpoint',endpoint,'p256dh',p256dh,'auth',auth)) from privado.aparelhos where dono=alvo),'[]'::jsonb));
end $$;
revoke all on function public.guarda_aparelho(text,text,text),public.tira_aparelho(text),public.aparelho_morto(text),public.chave_push(text,text),public.prepara_aviso(uuid,text,text) from public,anon,authenticated;
grant execute on function public.guarda_aparelho(text,text,text),public.tira_aparelho(text) to authenticated;
grant execute on function public.aparelho_morto(text),public.chave_push(text,text),public.prepara_aviso(uuid,text,text) to service_role;

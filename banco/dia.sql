-- pergunta do dia (resp) e sinais do dia (humor, saudade, "já respondi")
alter table public.itens drop constraint itens_tipo_check;
alter table public.itens add constraint itens_tipo_check check (tipo in ('mem','carta','plano','meta','segredo','sinal','resp'));
alter table public.itens add constraint itens_resp_id check (tipo<>'resp' or id ~ '^\d{4}-\d\d-\d\d-[12]$');
-- a resposta do outro só aparece pra quem já respondeu a do mesmo dia
create function privado.respondi(p_dia text) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.itens where tipo='resp' and dono=(select auth.uid()) and not apagado and left(id,10)=p_dia) $$;
revoke all on function privado.respondi(text) from public, anon;
grant execute on function privado.respondi(text) to authenticated;
alter policy "ver" on public.itens using ((select privado.membro()) and (dono=(select auth.uid()) or (tipo<>'segredo' and (tipo<>'resp' or privado.respondi(left(id,10))))));
alter policy "mudar" on public.itens
  using ((select privado.membro()) and (tipo in ('mem','plano','meta') or dono=(select auth.uid())))
  with check ((select privado.membro()) and (tipo in ('mem','plano','meta') or dono=(select auth.uid())));
-- quando alguém responde, a resposta do outro ganha número novo e desce na próxima busca
create function privado.revela() returns trigger language plpgsql security definer set search_path='' as $$
begin
  update public.itens set mudou=now() where tipo='resp' and dono<>new.dono and left(id,10)=left(new.id,10);
  return null;
end $$;
revoke all on function privado.revela() from public, anon, authenticated;
create trigger revela after insert on public.itens for each row when (new.tipo='resp') execute function privado.revela();

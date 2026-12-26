-- enfeites do mural: adesivos, fitas e recados
alter table public.itens drop constraint itens_tipo_check;
alter table public.itens add constraint itens_tipo_check check (tipo in ('mem','carta','plano','meta','segredo','sinal','resp','enf'));
alter policy "mudar" on public.itens
  using ((select privado.membro()) and (tipo in ('mem','plano','meta','enf') or dono=(select auth.uid())))
  with check ((select privado.membro()) and (tipo in ('mem','plano','meta','enf') or dono=(select auth.uid())));

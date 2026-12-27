-- resposta apagada pode ser vista pelos dois (vem vazia), senão ela nunca sairia do outro celular
alter policy "ver" on public.itens using ((select privado.membro()) and (dono=(select auth.uid()) or (tipo<>'segredo' and (tipo<>'resp' or apagado or privado.respondi(left(id,10))))));
-- começa do zero: ficam só os nomes e as datas. Guarda uma cópia trancada antes.
create table if not exists privado.copia_zera as select *, now() as copiado from public.itens where false;
alter table privado.copia_zera enable row level security;
insert into privado.copia_zera select *, now() from public.itens where tipo<>'segredo' and not apagado;
update public.itens set apagado=true, dados='{}', foto=null where not apagado and tipo<>'segredo' and not (tipo='meta' and id='casal') and not (tipo='mem' and id like 'd-%');
update public.itens set foto=null, dados=(dados-'q'-'pos')||'{"hist":""}' where tipo='mem' and id like 'd-%' and not apagado;
delete from privado.avisos where chave not like 'mem/d-%';

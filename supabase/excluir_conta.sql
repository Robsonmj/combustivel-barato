-- Exclusão da própria conta (exigência da Google Play): apaga o que pertence à conta do dono de posto.
-- Como usar: Supabase > SQL Editor > cole este arquivo inteiro > Run. Rodar depois de esquema.sql e conector.sql.
-- Pode rodar de novo sem problema. É o único arquivo que define excluir_minha_conta().

begin;

-- Chaves de conector que sobraram de contas já excluídas (a versão antiga da função não as apagava):
-- passam ao responsável aprovado mais antigo do posto; sem nenhum, são apagadas.
update conector_chaves k set user_id = o.user_id
  from (select distinct on (posto_id) posto_id, user_id from postos_dono
         where status = 'aprovado' order by posto_id, criado_em, id) o
 where k.posto_id = o.posto_id and not exists (select 1 from auth.users u where u.id = k.user_id);
delete from conector_chaves k where not exists (select 1 from auth.users u where u.id = k.user_id);

-- Regra do banco: apagar o usuário apaga junto as chaves do conector que ainda estiverem em nome dele
-- (a chave deixa de enviar preços). A função abaixo passa antes a chave a outro responsável aprovado;
-- apagando direto pelo painel do Supabase (pedido por e-mail), essa passagem não acontece.
alter table conector_chaves drop constraint if exists conector_chaves_user_id_fkey;
alter table conector_chaves add constraint conector_chaves_user_id_fkey
  foreign key (user_id) references auth.users (id) on delete cascade;

create or replace function excluir_minha_conta() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'não autenticado'; end if;
  -- promoção do posto: sai quando não sobra outro responsável aprovado (precisa vir antes de apagar os pedidos)
  delete from promocoes p
   where exists (select 1 from postos_dono d
                  where d.posto_id = p.posto_id and d.user_id = auth.uid() and d.status = 'aprovado')
     and not exists (select 1 from postos_dono o
                      where o.posto_id = p.posto_id and o.user_id <> auth.uid() and o.status = 'aprovado');
  -- conector: se o posto tem outro responsável aprovado, a chave passa ao mais antigo e o conector não para
  update conector_chaves k set user_id = o.user_id
    from (select distinct on (posto_id) posto_id, user_id from postos_dono
           where status = 'aprovado' and user_id <> auth.uid() order by posto_id, criado_em, id) o
   where k.posto_id = o.posto_id and k.user_id = auth.uid();
  delete from conector_chaves where user_id = auth.uid();
  delete from precos_posto where user_id = auth.uid();
  delete from postos_dono where user_id = auth.uid();
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function excluir_minha_conta() from public, anon;
grant execute on function excluir_minha_conta() to authenticated;

commit;

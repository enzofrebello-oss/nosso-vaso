// Troca um código de convite (uso único) por uma sessão. Só existem duas pessoas: lugar 1 e lugar 2.
import { createClient } from "npm:@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "https://enzofrebello-oss.github.io", "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
const diz = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });
const op = { auth: { persistSession: false, autoRefreshToken: false } };
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return diz({ erro: "metodo" }, 405);
  let codigo = "";
  try { codigo = String((await req.json()).codigo ?? ""); } catch { /* vazio */ }
  if (codigo.length < 10 || codigo.length > 40) return diz({ erro: "codigo" }, 400);
  try {
    const url = Deno.env.get("SUPABASE_URL")!, adm = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, op);
    const { data: lugar, error: e1 } = await adm.rpc("usar_convite", { p_codigo: codigo });
    if (e1) throw e1;
    if (lugar !== 1 && lugar !== 2) return diz({ erro: "codigo" }, 400);
    const { data: m, error: e2 } = await adm.from("membros").select("user_id").eq("lugar", lugar).maybeSingle();
    if (e2) throw e2;
    let email: string;
    if (m) {
      const { data, error } = await adm.auth.admin.getUserById(m.user_id);
      if (error) throw error;
      email = data.user.email!;
    } else {
      email = `p${lugar}-${crypto.randomUUID()}@nosso-vaso.invalid`;
      const { data, error } = await adm.auth.admin.createUser({ email, email_confirm: true });
      if (error) throw error;
      const { error: e3 } = await adm.from("membros").insert({ user_id: data.user.id, lugar });
      if (e3) { await adm.auth.admin.deleteUser(data.user.id); throw e3; }
    }
    const { data: l, error: e4 } = await adm.auth.admin.generateLink({ type: "magiclink", email });
    if (e4) throw e4;
    const { data: s, error: e5 } = await createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, op).auth.verifyOtp({ type: "email", token_hash: l.properties.hashed_token });
    if (e5 || !s.session) throw e5 ?? new Error("sem sessao");
    const { access_token, refresh_token, expires_in } = s.session;
    return diz({ access_token, refresh_token, expires_in, uid: s.session.user.id, lugar });
  } catch (e) {
    console.error("entrar", e instanceof Error ? e.message : JSON.stringify(e));
    return diz({ erro: "servidor" }, 500);
  }
});

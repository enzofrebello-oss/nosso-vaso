// Manda o aviso pro outro celular. O texto é montado no banco: o app só diz qual coisa mudou.
import { createClient } from "npm:@supabase/supabase-js@2";
import { b64, cifra, novaChave, vapid } from "./push.js";
const cors = { "Access-Control-Allow-Origin": "https://enzofrebello-oss.github.io", "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
const diz = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });
const SUB = "https://enzofrebello-oss.github.io/nosso-vaso/";
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return diz({ erro: "metodo" }, 405);
  try {
    const adm = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: u } = await adm.auth.getUser((req.headers.get("authorization") ?? "").replace(/^Bearer /i, ""));
    if (!u?.user) return diz({ erro: "sessao" }, 401);
    const corpo = await req.json().catch(() => ({})), tipo = String(corpo.tipo ?? ""), id = String(corpo.id ?? "").slice(0, 80);
    let { data: k, error: e1 } = await adm.rpc("chave_push");
    if (e1) throw e1;
    if (!k) { const n = await novaChave(); ({ data: k, error: e1 } = await adm.rpc("chave_push", { p_pub: n.pub, p_priv: n.priv })); if (e1) throw e1; }
    if (tipo === "chave") {
      const { data: m } = await adm.from("membros").select("lugar").eq("user_id", u.user.id).maybeSingle();
      return m ? diz({ pub: k.pub }) : diz({ erro: "sessao" }, 401);
    }
    const { data: a, error: e2 } = await adm.rpc("prepara_aviso", { p_user: u.user.id, p_tipo: tipo, p_id: id });
    if (e2) throw e2;
    if (!a) return diz({ enviados: 0 });
    const msg = JSON.stringify({ titulo: a.titulo, texto: a.texto, aba: a.aba, tag: a.tag });
    const topico = b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(a.tag))).slice(0, 24);
    const r = await Promise.all(a.para.map(async (d: { endpoint: string; p256dh: string; auth: string }) => {
      try {
        const x = await fetch(d.endpoint, { method: "POST", headers: { Authorization: await vapid(d.endpoint, k, SUB), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "86400", Urgency: "high", Topic: topico }, body: await cifra(msg, d.p256dh, d.auth), signal: AbortSignal.timeout(10000) });
        const t = x.ok ? "" : (await x.text()).slice(0, 200);
        console.log("push", new URL(d.endpoint).host, x.status, t);
        if (x.status === 404 || x.status === 410) await adm.rpc("aparelho_morto", { p_endpoint: d.endpoint });
        return x.ok;
      } catch (e) { console.error("push falhou", e instanceof Error ? e.message : e); return false; }
    }));
    return diz({ enviados: r.filter(Boolean).length, aparelhos: r.length });
  } catch (e) {
    console.error("avisar", e instanceof Error ? e.message : JSON.stringify(e));
    return diz({ erro: "servidor" }, 500);
  }
});

// Web Push só com a criptografia do próprio motor: assinatura VAPID (RFC 8292) e conteúdo aes128gcm (RFC 8291).
const te = new TextEncoder(), S = crypto.subtle;
export const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const un64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const junta = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const hkdf = async (sal, ikm, info, n) => new Uint8Array(await S.deriveBits({ name: "HKDF", hash: "SHA-256", salt: sal, info }, await S.importKey("raw", ikm, "HKDF", false, ["deriveBits"]), n * 8));
export async function novaChave() {
  const k = await S.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  return { pub: b64(await S.exportKey("raw", k.publicKey)), priv: (await S.exportKey("jwk", k.privateKey)).d };
}
export async function vapid(endpoint, { pub, priv }, sub, agora = Date.now()) {
  const p = un64(pub), jwk = { kty: "EC", crv: "P-256", x: b64(p.slice(1, 33)), y: b64(p.slice(33)), d: priv, ext: true };
  const k = await S.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const j = [{ typ: "JWT", alg: "ES256" }, { aud: new URL(endpoint).origin, exp: Math.floor(agora / 1000) + 12 * 3600, sub }].map((o) => b64(te.encode(JSON.stringify(o)))).join(".");
  return `vapid t=${j}.${b64(await S.sign({ name: "ECDSA", hash: "SHA-256" }, k, te.encode(j)))}, k=${pub}`;
}
export async function cifra(texto, p256dh, auth) {
  const deles = un64(p256dh), eu = await S.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]), minha = new Uint8Array(await S.exportKey("raw", eu.publicKey));
  const seg = new Uint8Array(await S.deriveBits({ name: "ECDH", public: await S.importKey("raw", deles, { name: "ECDH", namedCurve: "P-256" }, false, []) }, eu.privateKey, 256));
  const ikm = await hkdf(un64(auth), seg, junta(te.encode("WebPush: info\0"), deles, minha), 32), sal = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(sal, ikm, te.encode("Content-Encoding: aes128gcm\0"), 16), nonce = await hkdf(sal, ikm, te.encode("Content-Encoding: nonce\0"), 12);
  const c = new Uint8Array(await S.encrypt({ name: "AES-GCM", iv: nonce }, await S.importKey("raw", cek, "AES-GCM", false, ["encrypt"]), junta(te.encode(texto), new Uint8Array([2]))));
  return junta(sal, new Uint8Array([0, 0, 16, 0, minha.length]), minha, c);
}

// Stemmen op een cadeau voor LeukeKeuze (1-1-2027, GO Marius: 'go').
// Bron: scripts/stemmen/stemmen.ts in de repo. Geen sleutels in de code: de functie gebruikt de eigen service-sleutel van Supabase.
// Iemand kiest 2 of 3 cadeaus en stuurt een linkje in de groepsapp. Wie het opent, typt zijn voornaam en stemt (een keer; veranderen mag).
// De tussenstand krijgt alleen wie zelf gestemd heeft of de stemming maakte. Bewaard: voor wie, product-ids, voornamen en stemmen. Na 60 dagen weg.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const ORIGINS = ["https://leukekeuze.nl", "https://www.leukekeuze.nl", "http://localhost:8765", "http://127.0.0.1:8765"];
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const MAX_STEMMEN = 60;

function cors(origin: string): Record<string, string> {
  return { "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0], "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin" };
}
function antwoord(data: unknown, status: number, origin: string): Response {
  return new Response(JSON.stringify(data), { status, headers: { ...cors(origin), "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}
function schoon(s: unknown, max: number): string {
  return String(s ?? "").replace(/[\u0000-\u001f<>{}"`\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}
function code(n: number): string {
  const t = "abcdefghjkmnpqrstuvwxyz23456789", b = crypto.getRandomValues(new Uint8Array(n));
  let s = ""; for (const x of b) s += t[x % t.length]; return s;
}
function ids(x: unknown): string[] {
  const uit: string[] = [];
  for (const v of Array.isArray(x) ? x : []) { const s = String(v || "").toLowerCase(); if (/^[a-z0-9-]{3,40}$/.test(s) && !uit.includes(s)) uit.push(s); if (uit.length >= 3) break; }
  return uit;
}
const teller = new Map<string, number[]>();
function teVeel(sleutel: string, max: number): boolean {
  const nu = Date.now(), l = (teller.get(sleutel) || []).filter((t) => nu - t < 3600000);
  if (l.length >= max) return true;
  l.push(nu); if (teller.size > 5000) teller.clear(); teller.set(sleutel, l); return false;
}
function ip(req: Request): string {
  return (req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || (req.headers.get("x-forwarded-for") || "").split(",").pop() || "?").trim();
}
let laatsteOpruim = 0;
async function opruimen() {
  if (Date.now() - laatsteOpruim < 3600000) return;
  laatsteOpruim = Date.now();
  await db.from("lk_stem_groepen").delete().lt("gemaakt", new Date(Date.now() - 60 * 86400000).toISOString());
}
async function stand(g: string) {
  const { data, error } = await db.from("lk_stem_stemmen").select("naam,cadeau").eq("groep_id", g).order("op");
  if (error) throw error;
  return (data || []).map((x) => ({ naam: x.naam, cadeau: x.cadeau }));
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") || "";
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return antwoord({ fout: "Niet toegestaan." }, 405, origin);
  if (origin && !ORIGINS.includes(origin)) return antwoord({ fout: "Niet toegestaan." }, 403, origin);
  let inv: Record<string, unknown> = {};
  try { inv = await req.json(); } catch { return antwoord({ fout: "Er ging iets mis." }, 400, origin); }
  opruimen().catch(() => {});
  const actie = String(inv.actie || ""), g = schoon(inv.g, 20);
  try {
    if (actie === "maak") {
      if (teVeel("m" + ip(req), 20)) return antwoord({ fout: "Je hebt al heel veel stemmingen gemaakt. Probeer het later nog eens." }, 429, origin);
      const cadeaus = ids(inv.cadeaus);
      if (cadeaus.length < 2) return antwoord({ fout: "Kies minstens 2 cadeaus." }, 400, origin);
      const id = code(10), beheer = code(24);
      const { error } = await db.from("lk_stem_groepen").insert({ id, beheer, voor: schoon(inv.voor, 25), cadeaus });
      if (error) throw error;
      return antwoord({ g: id, beheer }, 200, origin);
    }
    const { data: gr } = g ? await db.from("lk_stem_groepen").select("id,beheer,voor,cadeaus").eq("id", g).maybeSingle() : { data: null };
    if (!gr) return antwoord({ fout: "Deze stemming bestaat niet (meer). Na 60 dagen gooien we alles weg." }, 404, origin);
    const baas = schoon(inv.beheer, 30) === gr.beheer, token = schoon(inv.token, 30);
    if (actie === "open") {
      let mijn: { naam: string; cadeau: string } | null = null;
      if (token.length >= 20) { const { data } = await db.from("lk_stem_stemmen").select("naam,cadeau").eq("groep_id", g).eq("token", token).maybeSingle(); mijn = data; }
      const { count } = await db.from("lk_stem_stemmen").select("token", { count: "exact", head: true }).eq("groep_id", g);
      return antwoord({ voor: gr.voor, cadeaus: gr.cadeaus, aantal: count || 0, mijn, baas, stemmen: mijn || baas ? await stand(g) : null }, 200, origin);
    }
    if (actie === "stem") {
      if (teVeel("s" + ip(req), 120)) return antwoord({ fout: "Dat zijn heel veel stemmen. Probeer het later nog eens." }, 429, origin);
      const cadeau = String(inv.cadeau || ""), naam = schoon(inv.naam, 25);
      if (!(gr.cadeaus as string[]).includes(cadeau)) return antwoord({ fout: "Kies eerst een cadeau." }, 400, origin);
      if (token.length >= 20) {
        const { data, error } = await db.from("lk_stem_stemmen").update({ cadeau }).eq("groep_id", g).eq("token", token).select("naam,cadeau");
        if (error) throw error;
        if (data && data.length) return antwoord({ token, voor: gr.voor, cadeaus: gr.cadeaus, mijn: data[0], baas, stemmen: await stand(g) }, 200, origin);
      }
      if (!naam) return antwoord({ fout: "Vul je voornaam in." }, 400, origin);
      const { count } = await db.from("lk_stem_stemmen").select("token", { count: "exact", head: true }).eq("groep_id", g);
      if ((count || 0) >= MAX_STEMMEN) return antwoord({ fout: "Er zijn al 60 stemmen. Meer kan niet." }, 400, origin);
      const nieuw = code(24);
      const { error } = await db.from("lk_stem_stemmen").insert({ groep_id: g, token: nieuw, naam, cadeau });
      if (error && error.code === "23505") return antwoord({ fout: "Er heeft al iemand met de naam " + naam + " gestemd. Zet er een letter achter, bijvoorbeeld " + naam + " B." }, 409, origin);
      if (error) throw error;
      return antwoord({ token: nieuw, voor: gr.voor, cadeaus: gr.cadeaus, mijn: { naam, cadeau }, baas, stemmen: await stand(g) }, 200, origin);
    }
    if (actie === "wis") {
      if (!baas) return antwoord({ fout: "Alleen wie de stemming maakte kan dit doen." }, 403, origin);
      const { error } = await db.from("lk_stem_groepen").delete().eq("id", g);
      if (error) throw error;
      return antwoord({ ok: true }, 200, origin);
    }
    return antwoord({ fout: "Onbekende actie." }, 400, origin);
  } catch (e) {
    console.error("stemmen fout:", String((e as Error)?.message || e).slice(0, 200));
    return antwoord({ fout: "Het lukt even niet. Probeer het over een minuutje opnieuw." }, 500, origin);
  }
});

import { useState, useEffect, useRef } from "react";

const C = {
  bg: "#080B12", surface: "#0E1221", card: "#131828",
  border: "#1E2640", borderLight: "#2A3558",
  gold: "#C4A97D", goldLight: "#E8D5A8", goldDim: "#8B6B3D",
  cream: "#F0EDE6", text: "#D8D4CC", muted: "#5A6480",
  green: "#2ECC71", orange: "#F39C12", red: "#E74C3C",
  blue: "#3498DB", purple: "#9B59B6",
};

const CTX = {
  name: "Anouck Tournebize", brand: "Sales Performance Blueprint",
  niche: "vente, coaching business, performance commerciale",
  target: "coachs et formateurs 8–30k€/mois",
  style: "directe, cash, sans filtre — chiffres et résultats concrets",
  proof: "+3M€ closés, clients passés de 15k à 60k€/mois",
  cta: "Calcule combien tu perds → audit gratuit",
  competitors: ["Yomi Denzel", "Thibault Louis", "Fabien Olicard", "Shaïna Amar", "Antoine BM"],
};

const LS = {
  get: (k, d = null) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del: (k) => { try { localStorage.removeItem(k); } catch {} },
};

async function callAI(prompt, withSearch = false) {
  try {
    const body = {
      model: "claude-sonnet-4-20250514", max_tokens: 1200,
      system: `Tu es expert YouTube agence niveau. Pour ${CTX.name} (${CTX.brand}). Niche: ${CTX.niche}. Réponds UNIQUEMENT en JSON valide sans markdown.`,
      messages: [{ role: "user", content: prompt }],
    };
    if (withSearch) body.tools = [{ type: "web_search_20250305", name: "web_search" }];
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json();
    const t = d.content?.filter(b => b.type === "text").map(b => b.text).join("") || "{}";
    return JSON.parse(t.replace(/```json|```/g, "").trim());
  } catch { return {}; }
}

async function ytGet(ep, key) {
  const r = await fetch(`https://www.googleapis.com/youtube/v3/${ep}&key=${key}`);
  return r.json();
}

// ── THUMBNAIL CANVAS ──────────────────────────────────────────────
function drawThumb(canvas, { title = "", label = "", stat = "", accent = "gold" }, photoUrl) {
  const W = 1280, H = 720;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const pal = {
    gold: { b1: "#0E1220", b2: "#1A2240", bar: "#C4A97D", t1: "#E8D5A8" },
    fire: { b1: "#120800", b2: "#2A1000", bar: "#FF6B35", t1: "#FFD4B3" },
    green: { b1: "#081208", b2: "#0A2010", bar: "#2ECC71", t1: "#B8F5C8" },
    purple: { b1: "#0D0820", b2: "#1A1035", bar: "#9B59B6", t1: "#DFC8F5" },
  }[accent] || { b1: "#0E1220", b2: "#1A2240", bar: "#C4A97D", t1: "#E8D5A8" };

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, pal.b1); bg.addColorStop(1, pal.b2);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 6000; i++) { ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.014})`; ctx.fillRect(Math.random() * W, Math.random() * H, 1, 1); }

  const paint = () => {
    const barG = ctx.createLinearGradient(0, 0, 0, H);
    barG.addColorStop(0, pal.bar); barG.addColorStop(1, pal.b1);
    ctx.fillStyle = barG; ctx.fillRect(0, 0, 8, H);

    const glow = ctx.createRadialGradient(W * 0.28, H * 0.5, 0, W * 0.28, H * 0.5, W * 0.42);
    glow.addColorStop(0, `${pal.bar}16`); glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);

    if (label) {
      ctx.font = "bold 13px Arial";
      const lw = ctx.measureText(label.toUpperCase()).width + 32;
      ctx.fillStyle = `${pal.bar}26`; ctx.beginPath(); ctx.roundRect(48, 42, lw, 32, 16); ctx.fill();
      ctx.fillStyle = pal.bar; ctx.fillText(label.toUpperCase(), 64, 63);
    }

    const words = title.split(" "); const lines = []; let line = "";
    const fs = 72; ctx.font = `bold ${fs}px Arial`;
    const mw = W * 0.49;
    for (const w of words) { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > mw && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line);
    const realFs = lines.length > 3 ? 54 : fs;
    ctx.font = `bold ${realFs}px Arial`;
    const lh = realFs * 1.2, startY = H / 2 - (lines.length * lh) / 2 + realFs * 0.8 + (label ? 18 : 0);
    lines.forEach((l, i) => {
      ctx.shadowColor = "rgba(0,0,0,0.7)"; ctx.shadowBlur = 14;
      if (i === 0) { const tg = ctx.createLinearGradient(48, 0, 48 + ctx.measureText(l).width, 0); tg.addColorStop(0, pal.t1); tg.addColorStop(1, pal.bar); ctx.fillStyle = tg; }
      else ctx.fillStyle = "#FFFFFF";
      ctx.fillText(l, 48, startY + i * lh);
    });
    ctx.shadowBlur = 0;

    const btm = ctx.createLinearGradient(0, H - 72, 0, H);
    btm.addColorStop(0, "transparent"); btm.addColorStop(1, "rgba(0,0,0,0.88)");
    ctx.fillStyle = btm; ctx.fillRect(0, H - 72, W, 72);
    ctx.font = "bold 15px Arial"; ctx.fillStyle = pal.bar; ctx.fillText("ANOUCK TOURNEBIZE", 48, H - 40);
    ctx.font = "12px Arial"; ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillText("Sales Performance Blueprint", 48, H - 20);
    if (stat) { ctx.font = "bold 15px Arial"; ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fillText(stat, W - ctx.measureText(stat).width - 48, H - 30); }
  };

  if (photoUrl) {
    const img = new Image(); img.crossOrigin = "anonymous";
    img.onload = () => {
      const ph = H * 1.06, pw = ph * (img.width / img.height);
      ctx.drawImage(img, W - pw * 0.8, -H * 0.03, pw, ph);
      const mask = ctx.createLinearGradient(W * 0.3, 0, W * 0.6, 0);
      mask.addColorStop(0, pal.b1); mask.addColorStop(1, "transparent");
      ctx.fillStyle = mask; ctx.fillRect(0, 0, W, H);
      paint();
    };
    img.onerror = paint; img.src = photoUrl;
  } else { paint(); }
}

function Thumb({ config, photo, mini }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current && config?.title) drawThumb(ref.current, config, photo); }, [config, photo]);
  const dl = () => { const a = document.createElement("a"); a.href = ref.current.toDataURL("image/png"); a.download = `miniature-${Date.now()}.png`; a.click(); };
  return (
    <div>
      <canvas ref={ref} style={{ width: "100%", borderRadius: mini ? 6 : 10, border: `1px solid ${C.border}`, display: "block" }} />
      {!mini && <button onClick={dl} style={{ marginTop: 8, width: "100%", background: `${C.gold}14`, color: C.gold, border: `1px solid ${C.gold}`, borderRadius: 8, padding: "9px 0", fontWeight: 700, cursor: "pointer", fontSize: 11, fontFamily: "monospace" }}>⬇ TÉLÉCHARGER 1280×720</button>}
    </div>
  );
}

// ── PRIMITIVES ────────────────────────────────────────────────────
const Tag = ({ l, col = C.gold }) => <span style={{ fontFamily: "monospace", fontSize: 9, color: col, background: `${col}18`, border: `1px solid ${col}40`, padding: "2px 8px", borderRadius: 10, textTransform: "uppercase", letterSpacing: 1 }}>{l}</span>;

const Badge = ({ n, size = 44 }) => {
  const col = n >= 8 ? C.green : n >= 6 ? C.orange : C.red;
  return <div style={{ width: size, height: size, borderRadius: "50%", border: `2px solid ${col}`, background: `${col}18`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    <span style={{ fontFamily: "monospace", fontSize: size * 0.34, fontWeight: 700, color: col, lineHeight: 1 }}>{n}</span>
    <span style={{ fontFamily: "monospace", fontSize: 8, color: C.muted }}>/10</span>
  </div>;
};

const Spin = ({ label }) => <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", background: `${C.gold}10`, border: `1px solid ${C.gold}30`, borderRadius: 10, marginBottom: 12 }}>
  <div style={{ width: 16, height: 16, border: `2px solid ${C.border}`, borderTop: `2px solid ${C.gold}`, borderRadius: "50%", animation: "spin 0.7s linear infinite", flexShrink: 0 }} />
  <span style={{ color: C.gold, fontSize: 11, fontFamily: "monospace" }}>{label}</span>
  <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
</div>;

const CopyBtn = ({ text }) => { const [ok, setOk] = useState(false); return <button onClick={() => { navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1500); }} style={{ background: "transparent", color: ok ? C.gold : C.muted, border: `1px solid ${ok ? C.gold : C.border}`, borderRadius: 5, padding: "2px 9px", fontSize: 10, cursor: "pointer", fontFamily: "monospace" }}>{ok ? "✓" : "copier"}</button>; };

const Block = ({ children, accent, style: s }) => <div style={{ background: C.card, border: `1px solid ${accent || C.border}`, borderRadius: 12, overflow: "hidden", ...s }}>{children}</div>;
const BHead = ({ title, right }) => <div style={{ padding: "10px 16px", background: C.surface, borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.gold, textTransform: "uppercase", letterSpacing: 2 }}>{title}</span>
  {right}
</div>;
const Pre = ({ text }) => <div style={{ position: "relative" }}><pre style={{ margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word", lineHeight: 1.85, fontFamily: "Georgia,serif", fontSize: 13, color: C.text, background: "#080B12", padding: 14, borderRadius: 8, border: `1px solid ${C.border}` }}>{text}</pre><div style={{ position: "absolute", top: 8, right: 8 }}><CopyBtn text={text} /></div></div>;

const fmtCol = f => ({ mirror: C.blue, loom: C.green, podcast: C.orange, capsule: C.purple })[f] || C.gold;
const accCol = a => ({ gold: C.gold, fire: C.orange, green: C.green, purple: C.purple })[a] || C.gold;
const fNum = n => n ? (+n).toLocaleString("fr-FR") : "–";

// ── APP ──────────────────────────────────────────────────────────
const TABS = [
  { id: "intel", icon: "⚡", label: "Intel" },
  { id: "ideas", icon: "💡", label: "Idées" },
  { id: "studio", icon: "🎬", label: "Studio" },
  { id: "calendar", icon: "📅", label: "Planning" },
  { id: "kpi", icon: "📊", label: "KPI" },
  { id: "settings", icon: "⚙️", label: "Setup" },
];

export default function App() {
  const [tab, setTab] = useState("settings");
  const [apiKey, setApiKey] = useState(() => LS.get("yt_key", ""));
  const [connected, setConnected] = useState(false);
  const [photo, setPhoto] = useState(() => LS.get("yt_photo", null));

  const [channel, setChannel] = useState(() => LS.get("yt_ch", null));
  const [videos, setVideos] = useState(() => LS.get("yt_vids", []));
  const [intel, setIntel] = useState(() => LS.get("yt_intel", null));
  const [ideas, setIdeas] = useState(() => LS.get("yt_ideas", null));
  const [calendar, setCalendar] = useState(() => LS.get("yt_cal", null));
  const [kpi, setKpi] = useState(() => LS.get("yt_kpi", null));
  const [lastRefresh, setLastRefresh] = useState(() => LS.get("yt_refresh", null));

  const [selIdea, setSelIdea] = useState(null);
  const [script, setScript] = useState(null);
  const [sTab, setSTab] = useState("titres");
  const [thumbCfg, setThumbCfg] = useState({ title: "", label: "", stat: "", accent: "gold" });

  const [loads, setLoads] = useState({});
  const L = { set: (k, v) => setLoads(p => ({ ...p, [k]: v })), is: k => !!loads[k] };

  const [err, setErr] = useState("");

  useEffect(() => {
    if (apiKey && channel) { setConnected(true); setTab("intel"); autoRun(false); }
  }, []);

  useEffect(() => { if (apiKey) LS.set("yt_key", apiKey); }, [apiKey]);

  // ── CONNECT ──
  const connect = async () => {
    if (!apiKey) { setErr("Entre ta YouTube Data API Key"); return; }
    L.set("connect", true); setErr("");
    try {
      const ch = await ytGet(`channels?part=snippet,statistics&forHandle=anouck_tbze`, apiKey);
      if (ch.error) throw new Error(ch.error.message);
      const item = ch.items?.[0]; if (!item) throw new Error("Chaîne introuvable");
      const data = { id: item.id, title: item.snippet.title, subs: item.statistics.subscriberCount, views: item.statistics.viewCount, videoCount: item.statistics.videoCount, thumb: item.snippet.thumbnails?.medium?.url };
      setChannel(data); LS.set("yt_ch", data);
      const pl = await ytGet(`search?part=snippet&channelId=${item.id}&maxResults=25&order=date&type=video`, apiKey);
      if (pl.items?.length) {
        const ids = pl.items.map(v => v.id.videoId).filter(Boolean).join(",");
        const st = await ytGet(`videos?part=statistics,contentDetails&id=${ids}`, apiKey);
        const sm = {}; st.items?.forEach(s => { sm[s.id] = { views: +s.statistics.viewCount || 0, likes: +s.statistics.likeCount || 0, comments: +s.statistics.commentCount || 0, dur: s.contentDetails.duration }; });
        const vids = pl.items.map(v => ({ id: v.id.videoId, title: v.snippet.title, date: v.snippet.publishedAt?.split("T")[0], thumb: v.snippet.thumbnails?.medium?.url, ...(sm[v.id.videoId] || {}) })).filter(v => v.id);
        setVideos(vids); LS.set("yt_vids", vids);
      }
      setConnected(true); setTab("intel");
      autoRun(true, data);
    } catch (e) { setErr("Erreur: " + e.message); }
    L.set("connect", false);
  };

  // ── AUTO-RUN ──
  const autoRun = async (force = false, ch = null) => {
    const last = LS.get("yt_refresh", 0);
    if (!force && Date.now() - last < 6 * 3600 * 1000) return;
    const vids = LS.get("yt_vids", []); const chanData = ch || LS.get("yt_ch", null);
    if (!vids.length || !chanData) return;
    await Promise.all([doIntel(vids, chanData), doIdeas(vids, chanData)]);
    await doCalendar();
    const now = Date.now(); LS.set("yt_refresh", now); setLastRefresh(now);
  };

  // ── INTEL ──
  const doIntel = async (vids = videos, ch = channel) => {
    L.set("intel", true);
    const vList = vids.slice(0, 15).map(v => `"${v.title}"|${v.views}vues|${v.likes}likes`).join("\n");
    const d = await callAI(`Fais une veille marché complète maintenant sur YouTube/LinkedIn/Google pour la niche "${CTX.niche}".
Chaîne Anouck (${ch?.subs} abonnés) vidéos récentes:\n${vList}
Concurrents: ${CTX.competitors.join(", ")}

JSON:{"tendances_chaudes":[{"sujet":"...","pourquoi":"...","urgence":"haute","source":"YouTube"},{"sujet":"...","pourquoi":"...","urgence":"haute","source":"LinkedIn"},{"sujet":"...","pourquoi":"...","urgence":"moyenne","source":"Google"},{"sujet":"...","pourquoi":"...","urgence":"moyenne","source":"YouTube"},{"sujet":"...","pourquoi":"...","urgence":"basse","source":"LinkedIn"}],"concurrents":[{"nom":"...","video_qui_cartonne":"...","vues":"...","angle_volable":"..."},{"nom":"...","video_qui_cartonne":"...","vues":"...","angle_volable":"..."},{"nom":"...","video_qui_cartonne":"...","vues":"...","angle_volable":"..."}],"analyse_chaine":{"force":"...","angle_unique":"...","gap":"...","faire_maintenant":"titre exact de la vidéo à sortir cette semaine"},"keywords":["kw1","kw2","kw3","kw4","kw5","kw6"]}`, true);
    if (d?.tendances_chaudes) { setIntel(d); LS.set("yt_intel", d); }
    L.set("intel", false);
  };

  // ── IDEAS ──
  const doIdeas = async (vids = videos, ch = channel) => {
    L.set("ideas", true);
    const vList = vids.slice(0, 12).map(v => `"${v.title}"|${v.views}vues`).join("\n");
    const d = await callAI(`Génère 5 idées vidéo PRÊTES À TOURNER pour ${CTX.name}. Style: ${CTX.style}. Preuve: ${CTX.proof}.
Données chaîne (${ch?.subs} abonnés):\n${vList}

JSON:{"idees":[{"rang":1,"titre":"titre CTR percutant","angle":"angle exact en 1 phrase","format":"mirror","duree":"10–15 min","score":9,"scores":{"ctr":9,"retention":8,"leads":9,"facilite":7},"pourquoi":"raison courte","hook":"ce qui se passe dans les 5 premières secondes","miniature":{"title":"MAX 5 MOTS","label":"MOT CHOC","stat":"chiffre","accent":"gold"},"hook_script":"30 premières secondes mot pour mot","cta":"CTA fin naturel vers audit"},{"rang":2,"titre":"...","angle":"...","format":"podcast","duree":"...","score":8,"scores":{"ctr":8,"retention":8,"leads":7,"facilite":8},"pourquoi":"...","hook":"...","miniature":{"title":"...","label":"...","stat":"...","accent":"fire"},"hook_script":"...","cta":"..."},{"rang":3,"titre":"...","angle":"...","format":"loom","duree":"...","score":8,"scores":{"ctr":7,"retention":8,"leads":8,"facilite":9},"pourquoi":"...","hook":"...","miniature":{"title":"...","label":"...","stat":"...","accent":"green"},"hook_script":"...","cta":"..."},{"rang":4,"titre":"...","angle":"...","format":"mirror","duree":"...","score":7,"scores":{"ctr":7,"retention":7,"leads":7,"facilite":8},"pourquoi":"...","hook":"...","miniature":{"title":"...","label":"...","stat":"...","accent":"purple"},"hook_script":"...","cta":"..."},{"rang":5,"titre":"...","angle":"...","format":"podcast","duree":"...","score":7,"scores":{"ctr":6,"retention":8,"leads":7,"facilite":9},"pourquoi":"...","hook":"...","miniature":{"title":"...","label":"...","stat":"...","accent":"gold"},"hook_script":"...","cta":"..."}]}`);
    if (d?.idees) { setIdeas(d); LS.set("yt_ideas", d); }
    L.set("ideas", false);
  };

  // ── SCRIPT ──
  const doScript = async (idea) => {
    setSelIdea(idea); setScript(null); setSTab("titres"); setTab("studio");
    L.set("script", true);
    const d = await callAI(`Script COMPLET avec indications de tournage pour ${CTX.name}. Voix: ${CTX.style}. CTA: ${CTX.cta}.
Vidéo: "${idea.titre}" | Format: ${idea.format} | Durée: ${idea.duree} | Angle: ${idea.angle}

JSON:{"titres":[{"titre":"option 1 meilleure","why":"raison"},{"titre":"option 2","why":"..."},{"titre":"option 3","why":"..."}],"pre_tournage":{"decor":"fond lumière ambiance","tenue":"comment s'habiller","energie":"état d'esprit"},"script":{"hook":{"texte":"30s mot pour mot","regie":"🎬 indications exactes de tournage"},"intro":{"texte":"1-2min","regie":"🎬 indications"},"p1":{"titre":"Partie 1","timing":"2:00-6:00","texte":"script détaillé","regie":"🎬 indications","broll":"images de coupe"},"p2":{"titre":"Partie 2","timing":"6:00-11:00","texte":"script détaillé","regie":"🎬 indications","broll":"images de coupe"},"p3":{"titre":"Partie 3","timing":"11:00-15:00","texte":"script détaillé","regie":"🎬 indications","broll":"images de coupe"},"outro":{"texte":"30s CTA naturel vers audit","regie":"🎬 regard caméra ton"}},"watch_time":["technique 1","technique 2","technique 3"],"description":"description YouTube SEO complète avec timestamps et CTA","short":"script exact 60s Short YouTube"}`);
    setScript(d);
    if (d?.titres && idea.miniature) setThumbCfg(idea.miniature);
    L.set("script", false);
  };

  // ── CALENDAR ──
  const doCalendar = async () => {
    L.set("cal", true);
    const idees = LS.get("yt_ideas", ideas)?.idees?.map(i => `"${i.titre}"(${i.format},score ${i.score})`).join(",") || "";
    const d = await callAI(`Plan éditorial YouTube mensuel pour ${CTX.name}. Rythme: 2 vidéos/semaine.
Idées disponibles: ${idees}

JSON:{"semaine_en_cours":{"focus":"thème","lundi":{"type":"video","titre":"...","priorite":"haute"},"mercredi":{"type":"short","titre":"...","priorite":"moyenne"},"vendredi":{"type":"video","titre":"...","priorite":"haute"},"conseil":"conseil de la semaine"},"mois":[{"s":1,"theme":"...","video":"...","format":"mirror","objectif":"...","bonus":"short LinkedIn"},{"s":2,"theme":"...","video":"...","format":"podcast","objectif":"...","bonus":"..."},{"s":3,"theme":"...","video":"...","format":"loom","objectif":"...","bonus":"..."},{"s":4,"theme":"...","video":"...","format":"mirror","objectif":"...","bonus":"..."}],"kpi":{"vues":"...","abonnes":"...","leads":"..."},"arc":"arc narratif du mois"}`);
    if (d?.mois) { setCalendar(d); LS.set("yt_cal", d); }
    L.set("cal", false);
  };

  // ── KPI ──
  const doKpi = async () => {
    if (!videos.length) return;
    L.set("kpi", true);
    const vList = videos.slice(0, 12).map(v => `"${v.title}"|${v.views}vues|${v.likes}likes|${v.comments}coms`).join("\n");
    const d = await callAI(`Note ces vidéos sur 10 pour ${CTX.name}. Audience: ${CTX.target}.\n${vList}

JSON:{"global":{"note":6,"force":"...","echec":"...","priorite":"..."},"videos":[{"titre":"...","note":7,"detail":{"ctr":7,"retention":6,"engagement":7},"forces":["f1","f2"],"axes":["a1","a2"],"titre_opt":"titre réécrit optimisé CTR"}]}`);
    if (d?.videos) { setKpi(d); LS.set("yt_kpi", d); }
    L.set("kpi", false);
  };

  const reset = () => {
    ["yt_key","yt_ch","yt_vids","yt_intel","yt_ideas","yt_cal","yt_kpi","yt_refresh","yt_photo"].forEach(k => LS.del(k));
    setConnected(false); setChannel(null); setVideos([]); setIntel(null); setIdeas(null); setCalendar(null); setKpi(null); setApiKey(""); setPhoto(null);
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "Georgia,serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet" />
      <style>{`*{box-sizing:border-box} ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:${C.border};border-radius:2px} @keyframes spin{to{transform:rotate(360deg)}} @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}} .fade{animation:fadeIn .3s ease} @keyframes fadeIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}`}</style>

      {/* HEADER */}
      <div style={{ borderBottom: `1px solid ${C.border}`, background: C.surface, display: "flex", alignItems: "stretch", justifyContent: "space-between", padding: "0 20px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 0" }}>
          <div style={{ width: 30, height: 30, borderRadius: 7, background: `linear-gradient(135deg,${C.gold},${C.goldDim})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>🎬</div>
          <div>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 14, color: C.cream, fontWeight: 700 }}>YouTube Intel Studio</div>
            <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 9, color: C.muted, textTransform: "uppercase", letterSpacing: 2 }}>Anouck Tournebize</div>
          </div>
          {connected && <div style={{ display: "flex", alignItems: "center", gap: 6, background: `${C.green}12`, border: `1px solid ${C.green}40`, borderRadius: 20, padding: "3px 10px" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: C.green, display: "inline-block", animation: "pulse 2s infinite" }} />
            <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: C.green }}>{fNum(channel?.subs)} abonnés</span>
          </div>}
        </div>

        <div style={{ display: "flex" }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ padding: "0 16px", cursor: "pointer", fontFamily: "'JetBrains Mono',monospace", fontSize: 10, textTransform: "uppercase", letterSpacing: 1, border: "none", borderBottom: `2px solid ${tab === t.id ? C.gold : "transparent"}`, background: "transparent", color: tab === t.id ? C.gold : C.muted, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, transition: "all .15s" }}>
              <span style={{ fontSize: 14 }}>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {connected && <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {lastRefresh && <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 9, color: C.muted }}>{new Date(lastRefresh).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span>}
          <button onClick={() => autoRun(true)} style={{ padding: "6px 12px", background: `${C.gold}14`, color: C.gold, border: `1px solid ${C.gold}40`, borderRadius: 7, cursor: "pointer", fontFamily: "'JetBrains Mono',monospace", fontSize: 10 }}>↻ Actualiser</button>
        </div>}
      </div>

      <div style={{ maxWidth: 1080, margin: "0 auto", padding: "22px 18px" }}>
        {err && <div style={{ color: "#ff6b6b", padding: 12, background: "rgba(255,0,0,0.06)", borderRadius: 8, marginBottom: 12, fontFamily: "monospace", fontSize: 11 }}>⚠ {err}</div>}

        {/* ═══ SETUP ═══ */}
        {tab === "settings" && <div className="fade">
          <h2 style={{ fontFamily: "'Playfair Display',serif", color: C.cream, fontSize: 22, marginBottom: 20 }}>Configuration</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
            <Block>
              <BHead title="Connexion YouTube API" />
              <div style={{ padding: 18 }}>
                <label style={{ display: "block", fontFamily: "monospace", fontSize: 10, color: C.gold, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>YouTube Data API Key</label>
                <input type="password" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="AIzaSy..."
                  style={{ width: "100%", background: "#080B12", border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 12px", color: C.text, fontSize: 13, fontFamily: "monospace", outline: "none", marginBottom: 14 }} />
                <button onClick={connect} disabled={!apiKey || L.is("connect")} style={{ width: "100%", background: apiKey ? `${C.gold}18` : C.surface, color: apiKey ? C.gold : C.muted, border: `1px solid ${apiKey ? C.gold : C.border}`, borderRadius: 9, padding: 12, fontWeight: 700, fontSize: 12, cursor: apiKey ? "pointer" : "not-allowed", fontFamily: "monospace", letterSpacing: 1 }}>
                  {L.is("connect") ? "⏳ Connexion..." : connected ? "🔄 Reconnecter" : "⚡ CONNECTER MA CHAÎNE"}
                </button>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>🔒 Clés sauvegardées localement</span>
                  {connected && <button onClick={reset} style={{ background: "transparent", color: C.red, border: "none", cursor: "pointer", fontFamily: "monospace", fontSize: 10 }}>🗑 Reset</button>}
                </div>
              </div>
            </Block>

            <Block>
              <BHead title="Ta photo — miniatures auto" />
              <div style={{ padding: 18 }}>
                <label style={{ display: "block", background: "#080B12", border: `2px dashed ${photo ? C.gold : C.border}`, borderRadius: 10, padding: 24, textAlign: "center", cursor: "pointer" }}>
                  {photo ? <div><img src={photo} alt="" style={{ maxHeight: 110, borderRadius: 8, objectFit: "contain" }} /><div style={{ marginTop: 6, fontFamily: "monospace", fontSize: 10, color: C.green }}>✓ Photo chargée — utilisée dans toutes les miniatures</div></div>
                    : <div><div style={{ fontSize: 32, marginBottom: 8 }}>📸</div><div style={{ fontFamily: "monospace", fontSize: 11, color: C.muted }}>Uploader ta photo<br /><span style={{ fontSize: 10 }}>PNG/JPG — fond uni idéal</span></div></div>}
                  <input type="file" accept="image/*" onChange={e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = ev => { setPhoto(ev.target.result); LS.set("yt_photo", ev.target.result); }; r.readAsDataURL(f); }} style={{ display: "none" }} />
                </label>
                {photo && <button onClick={() => { setPhoto(null); LS.del("yt_photo"); }} style={{ marginTop: 8, width: "100%", background: "transparent", color: C.muted, border: `1px solid ${C.border}`, borderRadius: 6, padding: 7, cursor: "pointer", fontFamily: "monospace", fontSize: 10 }}>Supprimer la photo</button>}
              </div>
            </Block>
          </div>

          {connected && channel && <Block style={{ marginTop: 16 }}>
            <BHead title="Chaîne connectée" right={<Tag l="LIVE" col={C.green} />} />
            <div style={{ padding: 16, display: "flex", alignItems: "center", gap: 14 }}>
              {channel.thumb && <img src={channel.thumb} alt="" style={{ width: 52, height: 52, borderRadius: "50%", border: `2px solid ${C.gold}` }} />}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.cream, marginBottom: 4 }}>{channel.title}</div>
                <div style={{ display: "flex", gap: 18, fontFamily: "monospace", fontSize: 11 }}>
                  <span style={{ color: C.gold }}>{fNum(channel.subs)} abonnés</span>
                  <span style={{ color: C.muted }}>{fNum(channel.views)} vues totales</span>
                  <span style={{ color: C.muted }}>{channel.videoCount} vidéos</span>
                </div>
              </div>
              <button onClick={() => setTab("intel")} style={{ padding: "8px 16px", background: `${C.gold}18`, color: C.gold, border: `1px solid ${C.gold}`, borderRadius: 8, cursor: "pointer", fontFamily: "monospace", fontSize: 11 }}>→ Voir l'intel</button>
            </div>
          </Block>}
        </div>}

        {/* ═══ INTEL ═══ */}
        {tab === "intel" && <div className="fade">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <div>
              <h2 style={{ fontFamily: "'Playfair Display',serif", color: C.cream, fontSize: 22, margin: 0 }}>⚡ Intelligence Marché</h2>
              <p style={{ color: C.muted, fontSize: 11, margin: "3px 0 0", fontFamily: "monospace" }}>Veille auto — ta chaîne + concurrents + tendances en temps réel</p>
            </div>
            <button onClick={() => doIntel()} disabled={L.is("intel")} style={{ padding: "7px 14px", background: `${C.gold}14`, color: C.gold, border: `1px solid ${C.gold}40`, borderRadius: 7, cursor: "pointer", fontFamily: "monospace", fontSize: 10 }}>
              {L.is("intel") ? "⏳ Analyse..." : "↻ Rafraîchir"}
            </button>
          </div>

          {L.is("intel") && <Spin label="Veille marché en temps réel — YouTube + LinkedIn + Google..." />}

          {!intel && !L.is("intel") && <div style={{ textAlign: "center", padding: 60, border: `2px dashed ${C.border}`, borderRadius: 16 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
            <p style={{ color: C.muted, fontFamily: "monospace", fontSize: 12, marginBottom: 16 }}>Connecte ta chaîne pour lancer la veille automatique</p>
            <button onClick={() => setTab("settings")} style={{ padding: "10px 22px", background: `${C.gold}15`, color: C.gold, border: `1px solid ${C.gold}`, borderRadius: 8, cursor: "pointer", fontFamily: "monospace", fontSize: 11 }}>→ Setup</button>
          </div>}

          {intel && <div>
            {/* Vidéo à faire maintenant */}
            {intel.analyse_chaine?.faire_maintenant && <div style={{ background: `linear-gradient(135deg,${C.gold}14,${C.gold}06)`, border: `1px solid ${C.gold}50`, borderRadius: 14, padding: 18, marginBottom: 18 }}>
              <div style={{ fontFamily: "monospace", fontSize: 10, color: C.gold, textTransform: "uppercase", letterSpacing: 2, marginBottom: 6 }}>⚡ À FAIRE CETTE SEMAINE</div>
              <div style={{ fontSize: 19, fontWeight: 700, color: C.cream, fontFamily: "'Playfair Display',serif", marginBottom: 10 }}>{intel.analyse_chaine.faire_maintenant}</div>
              <button onClick={() => doScript({ titre: intel.analyse_chaine.faire_maintenant, angle: intel.analyse_chaine.gap || "", format: "mirror", duree: "10–15 min" })}
                style={{ padding: "8px 18px", background: C.gold, color: C.bg, border: "none", borderRadius: 8, cursor: "pointer", fontFamily: "monospace", fontSize: 11, fontWeight: 700 }}>📝 Scripter maintenant</button>
            </div>}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
              <Block>
                <BHead title="Analyse ta chaîne" />
                <div style={{ padding: 14 }}>
                  {[["force", "✅ Ce qui marche", C.green], ["angle_unique", "💎 Ton angle unique", C.gold], ["gap", "🎯 Opportunité inexploitée", C.orange]].map(([k, l, col]) => intel.analyse_chaine?.[k] && (
                    <div key={k} style={{ marginBottom: 12 }}>
                      <div style={{ fontFamily: "monospace", fontSize: 9, color: col, textTransform: "uppercase", marginBottom: 4 }}>{l}</div>
                      <div style={{ fontSize: 12, color: C.text, lineHeight: 1.6, paddingLeft: 8, borderLeft: `2px solid ${col}44` }}>{intel.analyse_chaine[k]}</div>
                    </div>
                  ))}
                </div>
              </Block>

              <Block>
                <BHead title="🔥 Keywords chauds maintenant" />
                <div style={{ padding: 14 }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                    {intel.keywords?.map((kw, i) => <div key={i} style={{ background: `${C.gold}12`, border: `1px solid ${C.gold}40`, borderRadius: 7, padding: "6px 12px", fontFamily: "monospace", fontSize: 11, color: C.gold }}>{kw}</div>)}
                  </div>
                </div>
              </Block>
            </div>

            {/* Tendances */}
            <Block style={{ marginBottom: 14 }}>
              <BHead title="🔥 Tendances de ta niche — en ce moment" />
              <div style={{ padding: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {intel.tendances_chaudes?.map((t, i) => (
                  <div key={i} style={{ background: C.surface, border: `1px solid ${t.urgence === "haute" ? C.orange + "50" : C.border}`, borderRadius: 9, padding: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7 }}>
                      <Tag l={t.source} col={C.blue} />
                      <Tag l={t.urgence} col={t.urgence === "haute" ? C.orange : C.muted} />
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: C.cream, marginBottom: 5 }}>{t.sujet}</div>
                    <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.5 }}>{t.pourquoi}</div>
                  </div>
                ))}
              </div>
            </Block>

            {/* Concurrents */}
            <Block>
              <BHead title="👁 Ce qui cartonne chez tes concurrents" />
              <div style={{ padding: 14 }}>
                {intel.concurrents?.map((c, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, background: C.surface, borderRadius: 9, padding: 12, marginBottom: 8, border: `1px solid ${C.border}` }}>
                    <div style={{ minWidth: 34, height: 34, borderRadius: "50%", background: `${C.purple}20`, border: `1px solid ${C.purple}50`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "monospace", fontSize: 12, color: C.purple, fontWeight: 700, flexShrink: 0 }}>{c.nom?.[0]}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 3 }}>
                        <span style={{ fontFamily: "monospace", fontSize: 11, color: C.cream, fontWeight: 700 }}>{c.nom}</span>
                        <Tag l={c.vues} col={C.muted} />
                      </div>
                      <div style={{ fontSize: 12, color: C.text, marginBottom: 4 }}>{c.video_qui_cartonne}</div>
                      <div style={{ fontSize: 11, color: C.gold }}>→ Angle à voler : {c.angle_volable}</div>
                    </div>
                    <button onClick={() => doScript({ titre: c.angle_volable, angle: `Inspiré de ${c.nom} — adapté vente/coaching`, format: "mirror", duree: "10–15 min" })}
                      style={{ padding: "5px 10px", background: "transparent", color: C.gold, border: `1px solid ${C.border}`, borderRadius: 6, cursor: "pointer", fontFamily: "monospace", fontSize: 10, whiteSpace: "nowrap" }}>
                      Scripter →
                    </button>
                  </div>
                ))}
              </div>
            </Block>
          </div>}
        </div>}

        {/* ═══ IDEAS ═══ */}
        {tab === "ideas" && <div className="fade">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <div>
              <h2 style={{ fontFamily: "'Playfair Display',serif", color: C.cream, fontSize: 22, margin: 0 }}>💡 5 Idées Prêtes à Tourner</h2>
              <p style={{ color: C.muted, fontSize: 11, margin: "3px 0 0", fontFamily: "monospace" }}>Scorées + miniatures générées automatiquement</p>
            </div>
            <button onClick={() => doIdeas()} disabled={L.is("ideas")} style={{ padding: "7px 14px", background: `${C.gold}14`, color: C.gold, border: `1px solid ${C.gold}40`, borderRadius: 7, cursor: "pointer", fontFamily: "monospace", fontSize: 10 }}>
              {L.is("ideas") ? "⏳ Génération..." : "↻ Nouvelles idées"}
            </button>
          </div>

          {L.is("ideas") && <Spin label="Génération des meilleures idées pour ta chaîne..." />}

          {ideas?.idees?.map((idea, i) => (
            <Block key={i} accent={i === 0 ? `${C.gold}60` : C.border} style={{ marginBottom: 14 }}>
              <div style={{ padding: "12px 16px", background: i === 0 ? `${C.gold}08` : C.surface, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 12 }}>
                <Badge n={idea.score} size={46} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: C.cream, marginBottom: 3, fontFamily: "'Playfair Display',serif" }}>{idea.titre}</div>
                  <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
                    <Tag l={idea.format} col={fmtCol(idea.format)} />
                    <Tag l={idea.duree} col={C.muted} />
                    {i === 0 && <Tag l="⭐ Top pick" col={C.gold} />}
                  </div>
                </div>
                <button onClick={() => doScript(idea)} style={{ padding: "8px 16px", background: `${C.gold}18`, color: C.gold, border: `1px solid ${C.gold}`, borderRadius: 8, cursor: "pointer", fontFamily: "monospace", fontSize: 11, fontWeight: 700, whiteSpace: "nowrap" }}>
                  📝 Script complet →
                </button>
              </div>

              <div style={{ padding: 16, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
                <div>
                  <div style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, textTransform: "uppercase", marginBottom: 8 }}>Scores détail</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5, marginBottom: 10 }}>
                    {Object.entries(idea.scores || {}).map(([k, v]) => { const col = v >= 8 ? C.green : v >= 6 ? C.orange : C.red; return (
                      <div key={k} style={{ background: C.surface, borderRadius: 6, padding: "6px 8px", border: `1px solid ${col}30` }}>
                        <div style={{ fontFamily: "monospace", fontSize: 14, fontWeight: 700, color: col }}>{v}</div>
                        <div style={{ fontFamily: "monospace", fontSize: 8, color: C.muted, textTransform: "uppercase" }}>{k}</div>
                      </div>
                    ); })}
                  </div>
                  <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.5 }}>{idea.pourquoi}</div>
                </div>

                <div>
                  <div style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, textTransform: "uppercase", marginBottom: 6 }}>Angle</div>
                  <div style={{ fontSize: 12, color: C.text, lineHeight: 1.6, marginBottom: 12 }}>{idea.angle}</div>
                  <div style={{ fontFamily: "monospace", fontSize: 9, color: C.gold, textTransform: "uppercase", marginBottom: 5 }}>🎬 Hook visuel</div>
                  <div style={{ fontSize: 12, color: C.gold, lineHeight: 1.5, fontStyle: "italic" }}>{idea.hook}</div>
                </div>

                <div>
                  <div style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, textTransform: "uppercase", marginBottom: 6 }}>Miniature auto-générée</div>
                  <Thumb config={idea.miniature} photo={photo} mini />
                  <button onClick={() => { setThumbCfg(idea.miniature || {}); setSTab("miniature"); setSelIdea(idea); setTab("studio"); }}
                    style={{ marginTop: 5, width: "100%", background: "transparent", color: C.muted, border: `1px solid ${C.border}`, borderRadius: 5, padding: "4px 0", cursor: "pointer", fontFamily: "monospace", fontSize: 9 }}>Éditer miniature →</button>
                </div>
              </div>
            </Block>
          ))}
        </div>}

        {/* ═══ STUDIO ═══ */}
        {tab === "studio" && <div className="fade">
          <h2 style={{ fontFamily: "'Playfair Display',serif", color: C.cream, fontSize: 22, marginBottom: 14 }}>🎬 Studio</h2>
          {L.is("script") && <Spin label={`Script complet : "${selIdea?.titre?.substring(0, 35)}..."`} />}

          {selIdea && <div style={{ background: `${C.gold}10`, border: `1px solid ${C.gold}40`, borderRadius: 9, padding: "10px 16px", marginBottom: 14, display: "flex", gap: 10, alignItems: "center" }}>
            <Tag l="VIDÉO" />
            <span style={{ fontSize: 13, color: C.cream, fontWeight: 600 }}>{selIdea.titre}</span>
            <Tag l={selIdea.format} col={fmtCol(selIdea.format)} />
          </div>}

          <div style={{ display: "flex", gap: 5, marginBottom: 14, flexWrap: "wrap" }}>
            {["titres", "avant tournage", "hook", "script", "watch time", "description", "short", "miniature"].map((t, i) => (
              <button key={t} onClick={() => setSTab(["titres","pre","hook","script","wt","desc","short","miniature"][i])}
                style={{ padding: "5px 12px", borderRadius: 18, cursor: "pointer", fontFamily: "monospace", fontSize: 10, textTransform: "uppercase", border: `1px solid ${sTab === ["titres","pre","hook","script","wt","desc","short","miniature"][i] ? C.gold : C.border}`, background: sTab === ["titres","pre","hook","script","wt","desc","short","miniature"][i] ? `${C.gold}14` : "transparent", color: sTab === ["titres","pre","hook","script","wt","desc","short","miniature"][i] ? C.gold : C.muted }}>
                {t}
              </button>
            ))}
          </div>

          {!script && !L.is("script") && <div style={{ textAlign: "center", padding: 60, border: `2px dashed ${C.border}`, borderRadius: 14 }}>
            <p style={{ color: C.muted, fontFamily: "monospace", fontSize: 12 }}>Sélectionne une idée dans 💡 Idées pour générer le script complet</p>
          </div>}

          {script && <>
            {sTab === "titres" && <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {script.titres?.map((t, i) => <Block key={i} accent={i === 0 ? `${C.gold}60` : C.border}>
                <div style={{ padding: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}><Tag l={`Option ${i + 1}${i === 0 ? " — Recommandé" : ""}`} /><CopyBtn text={t.titre} /></div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: C.cream, marginBottom: 5, fontFamily: "'Playfair Display',serif" }}>{t.titre}</div>
                  <div style={{ fontSize: 12, color: C.muted }}>{t.why}</div>
                </div>
              </Block>)}
            </div>}

            {sTab === "pre" && script.pre_tournage && <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              {[["decor","🏠 Décor & Lumière"],["tenue","👗 Tenue"],["energie","🧠 Énergie / Mindset"]].map(([k,l]) => <Block key={k}><BHead title={l} /><div style={{ padding: 14, fontSize: 13, color: C.text, lineHeight: 1.7 }}>{script.pre_tournage[k]}</div></Block>)}
            </div>}

            {sTab === "hook" && script.script?.hook && <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <Block><BHead title="🎣 Hook — 30 premières secondes" /><div style={{ padding: 14 }}><Pre text={script.script.hook.texte} /></div></Block>
              <Block accent={`${C.gold}40`}><BHead title="🎬 Indications de tournage" /><div style={{ padding: 14, fontFamily: "monospace", fontSize: 12, color: C.gold, lineHeight: 1.8 }}>{script.script.hook.regie}</div></Block>
            </div>}

            {sTab === "script" && script.script && <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {["intro","p1","p2","p3","outro"].map(k => script.script[k] && <Block key={k}>
                <BHead title={k === "intro" ? "🎬 Intro" : k === "outro" ? "🎯 Outro CTA" : `📋 ${script.script[k].titre || k}`} right={script.script[k].timing && <Tag l={script.script[k].timing} col={C.muted} />} />
                <div style={{ padding: 14 }}>
                  <Pre text={script.script[k].texte} />
                  {script.script[k].regie && <div style={{ marginTop: 8, background: `${C.gold}08`, border: `1px solid ${C.gold}30`, borderRadius: 7, padding: 10, fontFamily: "monospace", fontSize: 11, color: C.gold, lineHeight: 1.7 }}>{script.script[k].regie}</div>}
                  {script.script[k].broll && <div style={{ marginTop: 7, background: `${C.green}08`, border: `1px solid ${C.green}30`, borderRadius: 7, padding: 10 }}><div style={{ fontFamily: "monospace", fontSize: 9, color: C.green, marginBottom: 3 }}>B-ROLL</div><div style={{ fontSize: 12, color: C.text }}>{script.script[k].broll}</div></div>}
                </div>
              </Block>)}
            </div>}

            {sTab === "wt" && <Block><BHead title="⚡ Techniques watch time" />
              <div style={{ padding: 14 }}>{script.watch_time?.map((t, i) => <div key={i} style={{ display: "flex", gap: 10, marginBottom: 12, background: C.surface, borderRadius: 7, padding: 10 }}>
                <div style={{ minWidth: 26, height: 26, borderRadius: "50%", background: `${C.gold}15`, border: `1px solid ${C.gold}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "monospace", fontSize: 11, color: C.gold, fontWeight: 700 }}>{i+1}</div>
                <div style={{ fontSize: 13, color: C.text, lineHeight: 1.6 }}>{t}</div>
              </div>)}</div>
            </Block>}

            {sTab === "desc" && <Block><BHead title="📝 Description YouTube SEO" /><div style={{ padding: 14 }}><Pre text={script.description} /></div></Block>}
            {sTab === "short" && <Block><BHead title="⚡ Short 60s" /><div style={{ padding: 14 }}><Pre text={script.short} /></div></Block>}

            {sTab === "miniature" && <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <Block>
                <BHead title="Paramètres miniature" />
                <div style={{ padding: 16 }}>
                  {[{k:"title",l:"Texte principal",p:"MAX 5 MOTS"},{k:"label",l:"Label haut",p:"MOT CHOC"},{k:"stat",l:"Stat",p:"+3M€ closés"}].map(f => <div key={f.k} style={{ marginBottom: 12 }}>
                    <label style={{ display: "block", fontFamily: "monospace", fontSize: 10, color: C.gold, textTransform: "uppercase", letterSpacing: 1, marginBottom: 5 }}>{f.l}</label>
                    <input value={thumbCfg[f.k] || ""} onChange={e => setThumbCfg(p => ({ ...p, [f.k]: e.target.value }))} placeholder={f.p}
                      style={{ width: "100%", background: "#080B12", border: `1px solid ${C.border}`, borderRadius: 7, padding: "9px 12px", color: C.text, fontSize: 13, fontFamily: "Georgia,serif", outline: "none" }} />
                  </div>)}
                  <div style={{ marginBottom: 12 }}>
                    <label style={{ display: "block", fontFamily: "monospace", fontSize: 10, color: C.gold, textTransform: "uppercase", letterSpacing: 1, marginBottom: 7 }}>Ambiance</label>
                    <div style={{ display: "flex", gap: 5 }}>
                      {[{id:"gold",l:"🌌 Gold"},{id:"fire",l:"🔥 Fire"},{id:"green",l:"✅ Succès"},{id:"purple",l:"💜 Premium"}].map(a => <button key={a.id} onClick={() => setThumbCfg(p => ({ ...p, accent: a.id }))}
                        style={{ flex: 1, padding: "7px 4px", borderRadius: 7, cursor: "pointer", border: `1px solid ${thumbCfg.accent === a.id ? accCol(a.id) : C.border}`, background: thumbCfg.accent === a.id ? `${accCol(a.id)}18` : "transparent", color: thumbCfg.accent === a.id ? accCol(a.id) : C.muted, fontFamily: "monospace", fontSize: 9 }}>{a.l}</button>)}
                    </div>
                  </div>
                  {selIdea?.miniature && <button onClick={() => setThumbCfg(selIdea.miniature)} style={{ width: "100%", background: "transparent", color: C.gold, border: `1px solid ${C.border}`, borderRadius: 7, padding: 7, cursor: "pointer", fontFamily: "monospace", fontSize: 10 }}>← Restaurer suggestion IA</button>}
                </div>
              </Block>
              <Thumb config={thumbCfg} photo={photo} />
            </div>}
          </>}
        </div>}

        {/* ═══ CALENDAR ═══ */}
        {tab === "calendar" && <div className="fade">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <div>
              <h2 style={{ fontFamily: "'Playfair Display',serif", color: C.cream, fontSize: 22, margin: 0 }}>📅 Planning éditorial</h2>
              <p style={{ color: C.muted, fontSize: 11, margin: "3px 0 0", fontFamily: "monospace" }}>Semaine en cours + plan mensuel auto-généré</p>
            </div>
            <button onClick={doCalendar} disabled={L.is("cal")} style={{ padding: "7px 14px", background: `${C.gold}14`, color: C.gold, border: `1px solid ${C.gold}40`, borderRadius: 7, cursor: "pointer", fontFamily: "monospace", fontSize: 10 }}>
              {L.is("cal") ? "⏳ Génération..." : "↻ Régénérer"}
            </button>
          </div>

          {L.is("cal") && <Spin label="Génération du plan éditorial mensuel..." />}

          {!calendar && !L.is("cal") && <div style={{ textAlign: "center", padding: 50, border: `2px dashed ${C.border}`, borderRadius: 14 }}>
            <button onClick={doCalendar} style={{ padding: "11px 26px", background: `${C.gold}15`, color: C.gold, border: `1px solid ${C.gold}`, borderRadius: 9, cursor: "pointer", fontFamily: "monospace", fontWeight: 700 }}>📅 Générer le planning</button>
          </div>}

          {calendar && <div>
            {/* Semaine en cours */}
            {calendar.semaine_en_cours && <Block accent={`${C.gold}50`} style={{ marginBottom: 16 }}>
              <BHead title={`⚡ Cette semaine — ${calendar.semaine_en_cours.focus || ""}`} right={<Tag l="EN COURS" col={C.green} />} />
              <div style={{ padding: 14 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 12 }}>
                  {["lundi","mercredi","vendredi"].map(j => calendar.semaine_en_cours[j] && <div key={j} style={{ background: C.surface, borderRadius: 9, padding: 12, border: `1px solid ${calendar.semaine_en_cours[j].priorite === "haute" ? C.gold+"50" : C.border}` }}>
                    <div style={{ fontFamily: "monospace", fontSize: 10, color: C.gold, textTransform: "uppercase", marginBottom: 5 }}>{j}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: C.cream, marginBottom: 5, lineHeight: 1.4 }}>{calendar.semaine_en_cours[j].titre}</div>
                    <div style={{ display: "flex", gap: 5 }}>
                      <Tag l={calendar.semaine_en_cours[j].type} col={C.blue} />
                      <Tag l={calendar.semaine_en_cours[j].priorite} col={calendar.semaine_en_cours[j].priorite === "haute" ? C.orange : C.muted} />
                    </div>
                  </div>)}
                </div>
                {calendar.semaine_en_cours.conseil && <div style={{ background: `${C.gold}08`, border: `1px solid ${C.gold}30`, borderRadius: 7, padding: 10, fontFamily: "monospace", fontSize: 11, color: C.gold }}>💡 {calendar.semaine_en_cours.conseil}</div>}
              </div>
            </Block>}

            {calendar.arc && <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: 12, marginBottom: 14, fontFamily: "monospace", fontSize: 11, color: C.muted }}><span style={{ color: C.gold }}>Arc du mois : </span>{calendar.arc}</div>}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
              {calendar.mois?.map((s, i) => <Block key={i}>
                <BHead title={`Semaine ${s.s} — ${s.theme}`} />
                <div style={{ padding: 12 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: C.cream, marginBottom: 5, lineHeight: 1.4 }}>{s.video}</div>
                  <div style={{ display: "flex", gap: 6, marginBottom: 6 }}><Tag l={s.format} col={fmtCol(s.format)} /></div>
                  <div style={{ fontSize: 11, color: C.muted, marginBottom: 6 }}>{s.objectif}</div>
                  {s.bonus && <div style={{ fontSize: 10, color: C.gold, fontFamily: "monospace" }}>⚡ {s.bonus}</div>}
                </div>
              </Block>)}
            </div>

            {calendar.kpi && <Block><BHead title="🎯 Objectifs du mois" />
              <div style={{ padding: 14, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                {[["vues","👁 Vues"],["abonnes","👥 Abonnés"],["leads","🎯 Leads"]].map(([k,l]) => <div key={k} style={{ background: C.surface, borderRadius: 9, padding: 12, textAlign: "center" }}>
                  <div style={{ fontFamily: "monospace", fontSize: 18, fontWeight: 700, color: C.gold }}>{calendar.kpi[k]}</div>
                  <div style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, marginTop: 3 }}>{l}</div>
                </div>)}
              </div>
            </Block>}
          </div>}
        </div>}

        {/* ═══ KPI ═══ */}
        {tab === "kpi" && <div className="fade">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <div>
              <h2 style={{ fontFamily: "'Playfair Display',serif", color: C.cream, fontSize: 22, margin: 0 }}>📊 KPI & Notes</h2>
              <p style={{ color: C.muted, fontSize: 11, margin: "3px 0 0", fontFamily: "monospace" }}>Scoring de toutes tes vidéos avec titres optimisés</p>
            </div>
            <button onClick={doKpi} disabled={L.is("kpi")} style={{ padding: "7px 14px", background: `${C.gold}14`, color: C.gold, border: `1px solid ${C.gold}40`, borderRadius: 7, cursor: "pointer", fontFamily: "monospace", fontSize: 10 }}>
              {L.is("kpi") ? "⏳ Analyse..." : "↻ Analyser"}
            </button>
          </div>

          {L.is("kpi") && <Spin label="Analyse et scoring de tes vidéos..." />}

          {!kpi && !L.is("kpi") && videos.length > 0 && <div style={{ textAlign: "center", padding: 50, border: `2px dashed ${C.border}`, borderRadius: 14 }}>
            <p style={{ color: C.muted, fontFamily: "monospace", fontSize: 12, marginBottom: 14 }}>{videos.length} vidéos prêtes à analyser</p>
            <button onClick={doKpi} style={{ padding: "11px 26px", background: `${C.gold}15`, color: C.gold, border: `1px solid ${C.gold}`, borderRadius: 9, cursor: "pointer", fontFamily: "monospace", fontWeight: 700 }}>🏆 Lancer l'analyse</button>
          </div>}

          {kpi && <div>
            {kpi.global && <div style={{ display: "grid", gridTemplateColumns: "auto 1fr 1fr", gap: 12, marginBottom: 18 }}>
              <div style={{ background: C.card, border: `1px solid ${C.gold}`, borderRadius: 12, padding: 18, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minWidth: 90 }}>
                <Badge n={kpi.global.note} size={56} />
                <div style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, marginTop: 6, textAlign: "center" }}>GLOBAL</div>
              </div>
              <Block><BHead title="✅ Pattern succès" /><div style={{ padding: 12, fontSize: 13, color: C.text, lineHeight: 1.6 }}>{kpi.global.force}</div></Block>
              <Block><BHead title="⚡ Priorité immédiate" /><div style={{ padding: 12, fontSize: 13, color: C.orange, lineHeight: 1.6 }}>{kpi.global.priorite}</div></Block>
            </div>}

            {kpi.videos?.map((v, i) => <Block key={i} style={{ marginBottom: 10 }}>
              <div style={{ padding: "11px 14px", background: C.surface, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 12 }}>
                <Badge n={v.note} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: C.cream }}>{v.titre}</div>
                </div>
              </div>
              <div style={{ padding: 12 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginBottom: 10 }}>
                  {Object.entries(v.detail || {}).map(([k,s]) => { const col = s >= 8 ? C.green : s >= 5 ? C.orange : C.red; return <div key={k} style={{ background: "#080B12", borderRadius: 6, padding: "7px 8px", textAlign: "center", border: `1px solid ${col}30` }}>
                    <div style={{ fontFamily: "monospace", fontSize: 15, fontWeight: 700, color: col }}>{s}</div>
                    <div style={{ fontFamily: "monospace", fontSize: 8, color: C.muted, textTransform: "uppercase" }}>{k}</div>
                  </div>; })}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                  <div>{v.forces?.map((f,j) => <div key={j} style={{ fontSize: 11, color: C.text, lineHeight: 1.6, marginBottom: 3 }}><span style={{ color: C.green }}>✓</span> {f}</div>)}</div>
                  <div>{v.axes?.map((a,j) => <div key={j} style={{ fontSize: 11, color: C.text, lineHeight: 1.6, marginBottom: 3 }}><span style={{ color: C.orange }}>→</span> {a}</div>)}</div>
                  <div style={{ background: "#080B12", borderRadius: 7, padding: 9, border: `1px solid ${C.gold}30` }}>
                    <div style={{ fontFamily: "monospace", fontSize: 9, color: C.gold, textTransform: "uppercase", marginBottom: 3 }}>Titre optimisé</div>
                    <div style={{ fontSize: 12, color: C.text, marginBottom: 5 }}>{v.titre_opt}</div>
                    <CopyBtn text={v.titre_opt || ""} />
                  </div>
                </div>
              </div>
            </Block>)}
          </div>}
        </div>}
      </div>
    </div>
  );
}

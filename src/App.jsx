import { useState, useRef, useEffect, useCallback } from "react";

const B = {
  cream: "#F5EDD6", gold: "#C4A97D", navy: "#1E2744",
  navyDark: "#141929", black: "#0D0D0D", surface: "#161A28",
  surface2: "#1E2435", border: "#2A3050", text: "#F0EDE8",
  muted: "#7A8099", green: "#4CAF50", orange: "#FF9800", red: "#f44336"
};

const CONTEXT = {
  name: "Anouck Tournebize", brand: "Sales Performance Blueprint",
  target: "coachs, formateurs, infopreneurs 8–30k€/mois",
  style: "directe, sincère, cash — femme qui dit ce qu'elle pense sans filtre",
  proof: "+3M€ closés sur 3 ans", cta: "Calcule combien tu perds → [AUDIT GRATUIT]",
};

// ── LocalStorage helpers ──
const LS = {
  get: (k, fallback = null) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del: (k) => { try { localStorage.removeItem(k); } catch {} },
};

async function ai(system, prompt, maxTokens = 1000) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514", max_tokens: maxTokens,
      system: `${system}\nRéponds UNIQUEMENT en JSON valide, sans markdown ni backticks.`,
      messages: [{ role: "user", content: prompt }]
    })
  });
  const d = await r.json();
  const t = d.content?.map(b => b.text || "").join("") || "{}";
  try { return JSON.parse(t.replace(/```json|```/g, "").trim()); }
  catch { return { raw: t }; }
}

async function ytFetch(endpoint, apiKey) {
  const r = await fetch(`https://www.googleapis.com/youtube/v3/${endpoint}&key=${apiKey}`);
  return r.json();
}

const Spin = ({ label = "Chargement..." }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 18px", background: "rgba(196,169,125,0.06)", border: `1px solid rgba(196,169,125,0.2)`, borderRadius: 10, marginBottom: 16 }}>
    <div style={{ width: 18, height: 18, border: `2px solid ${B.border}`, borderTop: `2px solid ${B.gold}`, borderRadius: "50%", animation: "spin 0.7s linear infinite", flexShrink: 0 }} />
    <span style={{ color: B.gold, fontSize: 12, fontFamily: "monospace", letterSpacing: 1 }}>{label}</span>
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
  </div>
);

const Copy = ({ text }) => {
  const [ok, setOk] = useState(false);
  return <button onClick={() => { navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1500); }}
    style={{ background: ok ? `rgba(196,169,125,0.2)` : "transparent", color: ok ? B.gold : B.muted, border: `1px solid ${ok ? B.gold : B.border}`, borderRadius: 6, padding: "3px 10px", fontSize: 11, cursor: "pointer", fontFamily: "monospace" }}>
    {ok ? "✓" : "Copier"}
  </button>;
};

const Box = ({ title, children, accent, badge }) => (
  <div style={{ background: B.surface, border: `1px solid ${accent || B.border}`, borderRadius: 12, overflow: "hidden", marginBottom: 14 }}>
    <div style={{ padding: "11px 18px", background: B.surface2, borderBottom: `1px solid ${B.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ fontFamily: "monospace", fontSize: 10, color: B.gold, textTransform: "uppercase", letterSpacing: 2 }}>{title}</span>
      {badge && <span style={{ fontFamily: "monospace", fontSize: 10, color: B.muted, background: B.border, padding: "2px 8px", borderRadius: 10 }}>{badge}</span>}
    </div>
    <div style={{ padding: 18 }}>{children}</div>
  </div>
);

const Txt = ({ text }) => (
  <div style={{ position: "relative" }}>
    <pre style={{ margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word", lineHeight: 1.9, fontFamily: "'Georgia',serif", fontSize: 13, color: B.text, background: "#0D1020", padding: 16, borderRadius: 8, border: `1px solid ${B.border}` }}>{text}</pre>
    <div style={{ position: "absolute", top: 8, right: 8 }}><Copy text={text} /></div>
  </div>
);

const Score = ({ n }) => {
  const color = n >= 8 ? B.green : n >= 5 ? B.orange : B.red;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: 54, height: 54, borderRadius: "50%", border: `2px solid ${color}`, background: `${color}22`, flexShrink: 0 }}>
      <span style={{ fontSize: 17, fontWeight: 700, color, fontFamily: "monospace" }}>{n}</span>
      <span style={{ fontSize: 9, color: B.muted, fontFamily: "monospace" }}>/10</span>
    </div>
  );
};

function ThumbCanvas({ title, topLabel, stat, photoUrl, bgType = "navy" }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return;
    const c = ref.current, ctx = c.getContext("2d");
    const W = 1280, H = 720; c.width = W; c.height = H;
    const bg = ctx.createLinearGradient(0, 0, W, H);
    if (bgType === "fire") { bg.addColorStop(0, "#1a0500"); bg.addColorStop(1, "#3d1200"); }
    else if (bgType === "success") { bg.addColorStop(0, "#001a0e"); bg.addColorStop(1, "#003d1f"); }
    else if (bgType === "alert") { bg.addColorStop(0, "#1a1500"); bg.addColorStop(1, "#2d2200"); }
    else { bg.addColorStop(0, "#0E1220"); bg.addColorStop(1, "#1A2240"); }
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 5000; i++) { ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.018})`; ctx.fillRect(Math.random() * W, Math.random() * H, 1, 1); }
    const gg = ctx.createLinearGradient(0, 0, 0, H);
    gg.addColorStop(0, "#C4A97D"); gg.addColorStop(1, "#8B6B3D");
    ctx.fillStyle = gg; ctx.fillRect(0, 0, 7, H);

    const drawAll = () => {
      if (topLabel) {
        ctx.fillStyle = "rgba(196,169,125,0.18)";
        const lw = ctx.measureText(topLabel.toUpperCase()).width + 40;
        ctx.beginPath(); ctx.roundRect(52, 50, lw, 34, 17); ctx.fill();
        ctx.font = "bold 14px Arial"; ctx.fillStyle = "#C4A97D";
        ctx.fillText(topLabel.toUpperCase(), 72, 73);
      }
      const words = (title || "Ton titre ici").split(" ");
      const lines = []; let line = "";
      ctx.font = "bold 82px 'Arial Black',Arial";
      const maxW = W * 0.52;
      for (const w of words) {
        const t = line ? line + " " + w : w;
        if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
      }
      if (line) lines.push(line);
      const lh = 94, tot = lines.length * lh, sy = H / 2 - tot / 2 + (topLabel ? 24 : 0);
      lines.forEach((l, i) => {
        ctx.font = "bold 76px 'Arial Black',Arial";
        if (i === 0) { const tg = ctx.createLinearGradient(0, 0, 600, 0); tg.addColorStop(0, "#E8D5A8"); tg.addColorStop(1, "#C4A97D"); ctx.fillStyle = tg; }
        else ctx.fillStyle = "#FFFFFF";
        ctx.fillText(l, 60, sy + i * lh);
      });
      ctx.fillStyle = "rgba(8,10,20,0.8)"; ctx.fillRect(0, H - 76, W, 76);
      ctx.font = "bold 17px Arial"; ctx.fillStyle = "#C4A97D"; ctx.fillText("ANOUCK TOURNEBIZE", 60, H - 44);
      ctx.font = "14px Arial"; ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.fillText("Sales Performance Blueprint", 60, H - 22);
      if (stat) { ctx.font = "bold 18px Arial"; ctx.fillStyle = "rgba(255,255,255,0.65)"; ctx.fillText(stat, W - ctx.measureText(stat).width - 60, H - 33); }
    };

    if (photoUrl) {
      const img = new Image(); img.crossOrigin = "anonymous";
      img.onload = () => {
        const ph = H, pw = ph * (img.width / img.height);
        ctx.drawImage(img, W - pw * 0.85, 0, pw, ph);
        const vg = ctx.createLinearGradient(W * 0.35, 0, W * 0.62, 0);
        vg.addColorStop(0, bgType === "fire" ? "#1a0500" : "#0E1220"); vg.addColorStop(1, "transparent");
        ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
        drawAll();
      };
      img.src = photoUrl;
    } else {
      ctx.fillStyle = "rgba(196,169,125,0.05)"; ctx.beginPath(); ctx.arc(W - 220, H / 2 - 60, 140, 0, Math.PI * 2); ctx.fill();
      drawAll();
    }
  }, [title, topLabel, stat, photoUrl, bgType]);

  return (
    <div>
      <canvas ref={ref} style={{ width: "100%", borderRadius: 8, border: `1px solid ${B.border}` }} />
      <button onClick={() => { const a = document.createElement("a"); a.href = ref.current.toDataURL("image/png"); a.download = "miniature.png"; a.click(); }}
        style={{ marginTop: 10, width: "100%", background: `rgba(196,169,125,0.12)`, color: B.gold, border: `1px solid ${B.gold}`, borderRadius: 8, padding: 10, fontWeight: 700, cursor: "pointer", fontSize: 12, fontFamily: "monospace" }}>
        ⬇ Télécharger 1280×720
      </button>
    </div>
  );
}

const TABS = [
  { id: "setup", icon: "⚙️", label: "Setup" },
  { id: "creator", icon: "🧠", label: "IA" },
  { id: "dashboard", icon: "📊", label: "Stats" },
  { id: "kpi", icon: "🏆", label: "KPI" },
  { id: "studio", icon: "🎬", label: "Studio" },
  { id: "thumbnail", icon: "🖼", label: "Thumb" },
  { id: "shorts", icon: "⚡", label: "Shorts" },
];

const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const MONTHS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"];

export default function App() {
  // ── Load saved state from localStorage ──
  const [tab, setTab] = useState("setup");
  const [keys, setKeys] = useState(() => LS.get("yt_keys", { apiKey: "", clientId: "", clientSecret: "" }));
  const [connected, setConnected] = useState(false);
  const [loadingSections, setLoadingSections] = useState({}); // per-section loading
  const [error, setError] = useState("");

  const [videos, setVideos] = useState(() => LS.get("yt_videos", []));
  const [channelStats, setChannelStats] = useState(() => LS.get("yt_channel", null));
  const [kpiData, setKpiData] = useState(() => LS.get("yt_kpi", null));
  const [stratData, setStratData] = useState(null);

  // IA Créatrice
  const [creatorData, setCreatorData] = useState(() => LS.get("yt_creator", null));
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [fullScript, setFullScript] = useState(null);
  const [calendarData, setCalendarData] = useState(() => LS.get("yt_calendar", null));
  const [creatorTab, setCreatorTab] = useState("sujets");

  // Studio
  const [topic, setTopic] = useState("");
  const [angle, setAngle] = useState("");
  const [format, setFormat] = useState("mirror");
  const [studioResult, setStudioResult] = useState(null);
  const [studioTab, setStudioTab] = useState("titres");

  // Thumbnail
  const [thumbTitle, setThumbTitle] = useState("");
  const [thumbLabel, setThumbLabel] = useState("");
  const [thumbStat, setThumbStat] = useState("");
  const [thumbBg, setThumbBg] = useState("navy");
  const [photoUrl, setPhotoUrl] = useState(null);

  // Shorts
  const [shortsInput, setShortsInput] = useState("");
  const [shortsResult, setShortsResult] = useState(null);

  // Auto-reconnect if keys + cached data exist
  useEffect(() => {
    if (keys.apiKey && channelStats) { setConnected(true); setTab("creator"); }
  }, []);

  // Save keys whenever they change
  useEffect(() => { if (keys.apiKey) LS.set("yt_keys", keys); }, [keys]);

  const setSectionLoading = (section, val) => setLoadingSections(p => ({ ...p, [section]: val }));
  const loading = Object.values(loadingSections).some(Boolean);
  const loadingLabel = Object.entries(loadingSections).find(([, v]) => v)?.[0] || "";

  const connect = async () => {
    if (!keys.apiKey) { setError("Entre ta YouTube Data API Key"); return; }
    setSectionLoading("Connexion à ta chaîne YouTube...", true); setError("");
    try {
      const ch = await ytFetch(`channels?part=snippet,statistics&forHandle=anouck_tbze`, keys.apiKey);
      if (ch.error) throw new Error(ch.error.message);
      const channel = ch.items?.[0];
      if (channel) {
        const stats = { title: channel.snippet.title, subs: channel.statistics.subscriberCount, views: channel.statistics.viewCount, videos: channel.statistics.videoCount, thumb: channel.snippet.thumbnails?.default?.url, id: channel.id };
        setChannelStats(stats); LS.set("yt_channel", stats);
      }
      // Fetch videos list + stats in parallel
      const [pl] = await Promise.all([
        ytFetch(`search?part=snippet&channelId=${channel?.id || ""}&maxResults=20&order=date&type=video`, keys.apiKey),
      ]);
      if (pl.items) {
        const vids = pl.items.map(v => ({ id: v.id.videoId, title: v.snippet.title, date: v.snippet.publishedAt?.split("T")[0], thumb: v.snippet.thumbnails?.medium?.url, description: v.snippet.description }));
        const ids = vids.map(v => v.id).filter(Boolean).join(",");
        if (ids) {
          const statsRes = await ytFetch(`videos?part=statistics,contentDetails&id=${ids}`, keys.apiKey);
          const sm = {}; statsRes.items?.forEach(s => { sm[s.id] = { views: s.statistics.viewCount, likes: s.statistics.likeCount, comments: s.statistics.commentCount, duration: s.contentDetails.duration }; });
          const enriched = vids.map(v => ({ ...v, ...(sm[v.id] || {}) }));
          setVideos(enriched); LS.set("yt_videos", enriched);
        }
      }
      setConnected(true); setTab("creator");
    } catch (e) { setError("Erreur: " + e.message); }
    setSectionLoading("Connexion à ta chaîne YouTube...", false);
  };

  // ── IA CRÉATRICE — Analyse + Sujets ──
  const runCreator = async () => {
    setSectionLoading("Analyse de ta chaîne + détection des tendances...", true);
    const videoList = videos.slice(0, 15).map(v => `"${v.title}" | ${v.views || 0} vues | ${v.likes || 0} likes`).join("\n");
    const d = await ai(
      `Tu es le meilleur directeur éditorial YouTube au monde. Tu travailles pour ${CONTEXT.name} (${CONTEXT.brand}). Audience : ${CONTEXT.target}. Style : ${CONTEXT.style}. Preuve : ${CONTEXT.proof}.`,
      `Analyse cette chaîne YouTube en profondeur et génère les meilleures opportunités de contenu.

DONNÉES RÉELLES DE LA CHAÎNE :
${videoList}
Abonnés : ${channelStats?.subs || "?"}

Concurrents principaux dans ce marché : Yomi Denzel, Thibault Garcia, FabienOlicard, Alexandre Cormont (vente)

JSON :
{
  "analyse_chaine": {
    "pattern_succes": "ce qui génère le plus de vues et engagement sur cette chaîne",
    "pattern_echec": "ce qui ne marche pas du tout",
    "angle_unique": "ce qu'Anouck fait que personne d'autre ne fait",
    "opportunite_immediate": "LA vidéo à faire cette semaine pour exploser"
  },
  "analyse_concurrents": {
    "ce_quils_font": "formats et angles qui marchent chez les concurrents",
    "ce_quils_ratent": "angles inexploités que personne ne couvre",
    "opportunites_vol": ["angle volable concurrent 1", "angle volable 2", "angle volable 3"]
  },
  "sujets": [
    {
      "rang": 1,
      "titre": "titre optimisé CTR",
      "sujet_core": "le vrai sujet en 1 phrase",
      "pourquoi_maintenant": "pourquoi cette vidéo va marcher maintenant",
      "format": "mirror/podcast/loom/capsule",
      "duree_ideale": "X–Y minutes",
      "score_potentiel": 9,
      "source": "basé sur quoi (stats chaîne / concurrent / tendance)",
      "angle": "l'angle exact à prendre",
      "hook_idea": "idée de hook visuel pour les 5 premières secondes"
    },
    {"rang":2,"titre":"...","sujet_core":"...","pourquoi_maintenant":"...","format":"...","duree_ideale":"...","score_potentiel":8,"source":"...","angle":"...","hook_idea":"..."},
    {"rang":3,"titre":"...","sujet_core":"...","pourquoi_maintenant":"...","format":"...","duree_ideale":"...","score_potentiel":8,"source":"...","angle":"...","hook_idea":"..."},
    {"rang":4,"titre":"...","sujet_core":"...","pourquoi_maintenant":"...","format":"...","duree_ideale":"...","score_potentiel":7,"source":"...","angle":"...","hook_idea":"..."},
    {"rang":5,"titre":"...","sujet_core":"...","pourquoi_maintenant":"...","format":"...","duree_ideale":"...","score_potentiel":7,"source":"...","angle":"...","hook_idea":"..."},
    {"rang":6,"titre":"...","sujet_core":"...","pourquoi_maintenant":"...","format":"...","duree_ideale":"...","score_potentiel":6,"source":"...","angle":"...","hook_idea":"..."},
    {"rang":7,"titre":"...","sujet_core":"...","pourquoi_maintenant":"...","format":"...","duree_ideale":"...","score_potentiel":6,"source":"...","angle":"...","hook_idea":"..."},
    {"rang":8,"titre":"...","sujet_core":"...","pourquoi_maintenant":"...","format":"...","duree_ideale":"...","score_potentiel":5,"source":"...","angle":"...","hook_idea":"..."}
  ]
}`,
      1000
    );
    setCreatorData(d); LS.set("yt_creator", d);
    setCreatorTab("sujets");
    setSectionLoading("Analyse de ta chaîne + détection des tendances...", false);
  };

  // ── SCRIPT COMPLET AVEC INDICATIONS DE TOURNAGE ──
  const runFullScript = async (sujet) => {
    setSelectedSubject(sujet);
    setFullScript(null);
    setSectionLoading(`Script : "${sujet.titre.substring(0, 30)}..."`, true);
    const d = await ai(
      `Tu es le meilleur ghostwriter YouTube au monde. Tu écris pour ${CONTEXT.name}. Voix : ${CONTEXT.style}. Preuve : ${CONTEXT.proof}. CTA : ${CONTEXT.cta}. Tu dois aussi donner des indications de tournage précises comme un réalisateur.`,
      `Écris le script complet de cette vidéo avec toutes les indications de tournage.

Sujet : "${sujet.titre}"
Format : ${sujet.format}
Durée cible : ${sujet.duree_ideale}
Angle : ${sujet.angle}

JSON :
{
  "titres": [
    {"titre": "option 1 — le meilleur", "why": "pourquoi ce titre clique"},
    {"titre": "option 2", "why": "pourquoi"},
    {"titre": "option 3", "why": "pourquoi"}
  ],
  "miniature": {
    "texte": "max 6 mots percutants",
    "label_haut": "mot choc",
    "stat": "chiffre ou stat",
    "ambiance": "navy/fire/success/alert",
    "direction": "ce qu'on voit sur la photo (expression, posture, accessoire)"
  },
  "pre_tournage": {
    "decor": "où filmer — fond, lumière, ambiance recommandée",
    "tenue": "comment s'habiller pour cette vidéo",
    "materiel": "ce dont tu as besoin (tableau blanc, laptop, etc.)",
    "mindset": "dans quel état d'esprit aborder cette vidéo"
  },
  "script": {
    "hook": {
      "texte": "ce que tu dis mot pour mot — 20 à 30 secondes",
      "tournage": "🎬 RÉALISATION : où regarder, ton de voix, gestuelle exacte, rythme"
    },
    "intro": {
      "texte": "ce que tu dis — 1 à 2 minutes",
      "tournage": "🎬 RÉALISATION : déplacement caméra, énergie, exemples à montrer"
    },
    "parties": [
      {
        "titre_partie": "Partie 1 — nom",
        "timing": "2:00–6:00",
        "texte": "script détaillé de cette partie",
        "tournage": "🎬 RÉALISATION : indications spécifiques pour cette partie",
        "b_roll": "images de coupe recommandées si loom ou montage"
      },
      {
        "titre_partie": "Partie 2 — nom",
        "timing": "6:00–10:00",
        "texte": "script détaillé",
        "tournage": "🎬 RÉALISATION : indications",
        "b_roll": "images de coupe"
      },
      {
        "titre_partie": "Partie 3 — nom",
        "timing": "10:00–14:00",
        "texte": "script détaillé",
        "tournage": "🎬 RÉALISATION : indications",
        "b_roll": "images de coupe"
      }
    ],
    "outro": {
      "texte": "les 30–45 dernières secondes — CTA vers audit gratuit, naturel et sincère",
      "tournage": "🎬 RÉALISATION : ton, regard caméra, geste vers le lien"
    }
  },
  "watch_time_techniques": [
    "technique 1 spécifique à intégrer dans cette vidéo",
    "technique 2",
    "technique 3"
  ],
  "description": "description YouTube complète SEO + timestamps + CTA",
  "short_extrait": "meilleur extrait 60s à transformer en Short avec script exact"
}`,
      1000
    );
    setFullScript(d); setCreatorTab("script");
    setSectionLoading(`Script : "${sujet.titre.substring(0, 30)}..."`, false);
  };

  // ── CALENDRIER ÉDITORIAL ──
  const runCalendar = async () => {
    setSectionLoading("Génération du plan éditorial 30 jours...", true);
    const sujets = creatorData?.sujets?.map(s => `"${s.titre}" (${s.format})`).join(", ") || "";
    const d = await ai(
      `Expert éditorial YouTube. Pour ${CONTEXT.name}. Cadence cible : 1 podcast/semaine + 1 vidéo/semaine.`,
      `Génère un plan éditorial complet sur 30 jours avec calendrier.
Sujets disponibles : ${sujets}

JSON :
{
  "semaines": [
    {
      "numero": 1,
      "theme": "thème de la semaine",
      "lundi": { "type": "podcast", "titre": "...", "format": "...", "duree": "...", "priorite": "haute" },
      "jeudi": { "type": "video", "titre": "...", "format": "...", "duree": "...", "priorite": "haute" },
      "bonus": "post LinkedIn ou Short recommandé cette semaine",
      "objectif_semaine": "ce que cette semaine doit accomplir pour la chaîne"
    },
    {"numero":2,"theme":"...","lundi":{...},"jeudi":{...},"bonus":"...","objectif_semaine":"..."},
    {"numero":3,"theme":"...","lundi":{...},"jeudi":{...},"bonus":"...","objectif_semaine":"..."},
    {"numero":4,"theme":"...","lundi":{...},"jeudi":{...},"bonus":"...","objectif_semaine":"..."}
  ],
  "strategie_globale": "l'arc narratif du mois — comment les vidéos se connectent entre elles",
  "kpi_cibles": { "vues_mois": "objectif réaliste", "nouveaux_abonnes": "objectif", "leads_audit": "objectif" }
}`
    );
    setCalendarData(d); LS.set("yt_calendar", d); setCreatorTab("calendrier");
    setSectionLoading("Génération du plan éditorial 30 jours...", false);
  };

  const runKpi = async () => {
    setSectionLoading("Analyse KPI de tes vidéos...", true);
    const videoList = videos.slice(0, 10).map(v => `"${v.title}" | ${v.views || 0} vues | ${v.likes || 0} likes | ${v.comments || 0} commentaires`).join("\n");
    const d = await ai(
      `Expert YouTube analytics. Pour ${CONTEXT.name}. Audience : ${CONTEXT.target}.`,
      `Note ces vidéos sur 10 avec diagnostic complet.
${videoList}

JSON :
{
  "videos": [
    {
      "titre": "titre",
      "note_globale": 7,
      "notes": {"titre_ctr": 7, "engagement": 6, "potentiel_avatar": 8, "regularite": 5},
      "points_forts": ["f1", "f2"],
      "a_ameliorer": ["a1", "a2"],
      "titre_optimise": "titre réécrit",
      "verdict": "verdict en 1 phrase directe"
    }
  ],
  "synthese": {
    "note_chaine": 6,
    "pattern_succes": "...",
    "pattern_echec": "...",
    "action_prioritaire": "..."
  }
}`
    );
    setKpiData(d); LS.set("yt_kpi", d); setTab("kpi");
    setSectionLoading("Analyse KPI de tes vidéos...", false);
  };

  const runStudio = async () => {
    if (!topic.trim()) return;
    setSectionLoading("Génération vidéo complète...", true); setStudioResult(null);
    const d = await ai(
      `Meilleur ghostwriter YouTube. Pour ${CONTEXT.name}. Voix : ${CONTEXT.style}. CTA : ${CONTEXT.cta}.`,
      `Vidéo : "${topic}". Angle : "${angle || "meilleur"}". Format : ${format}.
JSON :
{
  "titres":[{"titre":"...","score":"..."},{"titre":"...","score":"..."},{"titre":"...","score":"..."}],
  "miniature":{"title":"...","topLabel":"...","stat":"...","bg":"navy"},
  "script":{"hook":"...","intro":"...","corps":"...","watch_time":"...","outro":"..."},
  "description":"...",
  "short":{"titre":"...","script":"...","linkedin":"..."}
}`
    );
    setStudioResult(d); setStudioTab("titres");
    setSectionLoading("Génération vidéo complète...", false);
  };

  const runShorts = async () => {
    if (!shortsInput.trim()) return;
    setSectionLoading("Repurposing...", true); setShortsResult(null);
    const d = await ai(
      `Expert repurposing. Pour ${CONTEXT.name}. Voix : ${CONTEXT.style}.`,
      `Repurpose : "${shortsInput}"
JSON :
{
  "short_youtube":{"titre":"...","hook_visuel":"...","script":"..."},
  "linkedin_post":{"accroche":"...","corps":"...","cta":"..."},
  "carousel_instagram":{"slide_1":"...","slides":["s2","s3","s4","s5"],"slide_finale":"..."},
  "thread":["post1","post2","post3","post4","post5"]
}`
    );
    setShortsResult(d);
    setSectionLoading("Repurposing...", false);
  };

  const onPhoto = e => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setPhotoUrl(ev.target.result);
    reader.readAsDataURL(file);
  };

  const fNum = n => n ? parseInt(n).toLocaleString("fr-FR") : "–";
  const parseDur = d => { if (!d) return "–"; const m = d.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/); if (!m) return d; return [m[1] ? m[1] + "h" : "", m[2] ? m[2] + "m" : "", m[3] ? m[3] + "s" : ""].filter(Boolean).join(" "); };

  const formatColor = f => ({ mirror: "#4FC3F7", loom: "#81C784", podcast: "#FFB74D", capsule: "#CE93D8" })[f] || B.gold;

  return (
    <div style={{ minHeight: "100vh", background: B.black, color: B.text, fontFamily: "'Georgia',serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&display=swap" rel="stylesheet" />

      {/* HEADER */}
      <div style={{ borderBottom: `1px solid ${B.border}`, padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: connected ? B.green : B.gold, boxShadow: `0 0 8px ${connected ? B.green : B.gold}` }} />
          <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 15, color: B.cream }}>YouTube AI Studio</span>
          {connected && <span style={{ fontFamily: "monospace", fontSize: 10, color: B.green, background: "rgba(76,175,80,0.1)", padding: "3px 10px", borderRadius: 10, border: "1px solid rgba(76,175,80,0.3)" }}>● {fNum(channelStats?.subs)} abonnés</span>}
        </div>
        {connected && (
          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={runKpi} disabled={loading} style={{ padding: "6px 12px", background: "transparent", color: B.gold, border: `1px solid ${B.border}`, borderRadius: 8, cursor: "pointer", fontSize: 11, fontFamily: "monospace" }}>🏆 KPI</button>
          </div>
        )}
      </div>

      {/* NAV */}
      <div style={{ display: "flex", borderBottom: `1px solid ${B.border}` }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ flex: 1, padding: "10px 4px", cursor: "pointer", fontFamily: "monospace", fontSize: 10, textTransform: "uppercase", letterSpacing: 0.5, border: "none", borderBottom: `2px solid ${tab === t.id ? B.gold : "transparent"}`, background: "transparent", color: tab === t.id ? B.gold : B.muted, transition: "all 0.2s", display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
            <span style={{ fontSize: 16 }}>{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <div style={{ maxWidth: 980, margin: "0 auto", padding: "24px 18px" }}>
        {error && <div style={{ color: "#ff6b6b", padding: 12, background: "rgba(255,0,0,0.05)", borderRadius: 8, marginBottom: 14, fontFamily: "monospace", fontSize: 12 }}>{error}</div>}
        {loading && <Spin label={loadingLabel} />}

        {/* ═══ SETUP ═══ */}
        {tab === "setup" && (
          <div>
            <h2 style={{ fontFamily: "'Playfair Display',serif", color: B.cream, marginBottom: 6, fontSize: 22 }}>Connexion YouTube</h2>
            <p style={{ color: B.muted, fontSize: 13, marginBottom: 24 }}>Connecte ta chaîne pour activer toutes les fonctionnalités IA.</p>
            <div style={{ background: B.surface, border: `1px solid ${B.border}`, borderRadius: 12, padding: 24 }}>
              {[{ k: "apiKey", l: "YouTube Data API Key", p: "AIza..." }, { k: "clientId", l: "OAuth Client ID", p: "123456789-xxx.apps.googleusercontent.com" }, { k: "clientSecret", l: "OAuth Client Secret", p: "GOCSPX-..." }].map(f => (
                <div key={f.k} style={{ marginBottom: 16 }}>
                  <label style={{ display: "block", fontFamily: "monospace", fontSize: 10, color: B.gold, textTransform: "uppercase", letterSpacing: 2, marginBottom: 6 }}>{f.l}</label>
                  <input type="password" value={keys[f.k]} onChange={e => setKeys(p => ({ ...p, [f.k]: e.target.value }))} placeholder={f.p}
                    style={{ width: "100%", background: "#0D1020", border: `1px solid ${B.border}`, borderRadius: 8, padding: "11px 14px", color: B.text, fontSize: 13, fontFamily: "monospace", outline: "none", boxSizing: "border-box" }} />
                </div>
              ))}
              <button onClick={connect} disabled={!keys.apiKey || loading}
                style={{ width: "100%", background: `rgba(196,169,125,0.15)`, color: B.gold, border: `1px solid ${B.gold}`, borderRadius: 10, padding: 14, fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "monospace", letterSpacing: 1, textTransform: "uppercase" }}>
                {loading ? "⏳ Connexion..." : connected ? "🔄 Reconnecter" : "⚡ Connecter ma chaîne"}
              </button>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
                <p style={{ color: B.muted, fontSize: 11, fontFamily: "monospace", margin: 0 }}>🔒 Clés sauvegardées dans ton navigateur</p>
                {connected && <button onClick={() => { ["yt_keys","yt_videos","yt_channel","yt_kpi","yt_creator","yt_calendar"].forEach(k => LS.del(k)); setConnected(false); setVideos([]); setChannelStats(null); setKpiData(null); setCreatorData(null); setCalendarData(null); setKeys({ apiKey: "", clientId: "", clientSecret: "" }); }}
                  style={{ background: "transparent", color: B.red, border: `1px solid ${B.red}44`, borderRadius: 6, padding: "3px 10px", cursor: "pointer", fontSize: 10, fontFamily: "monospace" }}>
                  🗑 Vider le cache
                </button>}
              </div>
            </div>
          </div>
        )}

        {/* ═══ IA CRÉATRICE ═══ */}
        {tab === "creator" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
              <div>
                <h2 style={{ fontFamily: "'Playfair Display',serif", color: B.cream, marginBottom: 4, fontSize: 22 }}>🧠 IA Créatrice</h2>
                <p style={{ color: B.muted, fontSize: 13, margin: 0 }}>Analyse ta chaîne → génère les meilleurs sujets → script complet avec indications de tournage.</p>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={runCreator} disabled={!connected}
                  style={{ padding: "10px 18px", background: `rgba(196,169,125,0.15)`, color: B.gold, border: `1px solid ${B.gold}`, borderRadius: 10, cursor: "pointer", fontFamily: "monospace", fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}>
                  ⚡ Analyser ma chaîne
                </button>
                {creatorData && (
                  <button onClick={runCalendar}
                    style={{ padding: "10px 18px", background: "transparent", color: B.muted, border: `1px solid ${B.border}`, borderRadius: 10, cursor: "pointer", fontFamily: "monospace", fontSize: 11 }}>
                    📅 Calendrier 30j
                  </button>
                )}
              </div>
            </div>

            {!creatorData && (
              <div style={{ textAlign: "center", padding: "60px 0", border: `2px dashed ${B.border}`, borderRadius: 16 }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🧠</div>
                <p style={{ color: B.muted, fontSize: 14, marginBottom: 8 }}>L'IA va analyser tes {videos.length} vidéos</p>
                <p style={{ color: B.muted, fontSize: 12 }}>+ les concurrents + les tendances → pour trouver tes meilleures opportunités</p>
              </div>
            )}

            {creatorData && (
              <div>
                {/* Sub-tabs */}
                <div style={{ display: "flex", gap: 4, marginBottom: 18, overflowX: "auto" }}>
                  {[["sujets", "🎯 Sujets"], ["analyse", "🔍 Analyse"], ["script", "📝 Script complet"], ["calendrier", "📅 Calendrier"]].map(([id, l]) => (
                    <button key={id} onClick={() => setCreatorTab(id)}
                      style={{ padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontFamily: "monospace", fontSize: 10, textTransform: "uppercase", letterSpacing: 1, border: `1px solid ${creatorTab === id ? B.gold : B.border}`, background: creatorTab === id ? "rgba(196,169,125,0.1)" : "transparent", color: creatorTab === id ? B.gold : B.muted, whiteSpace: "nowrap" }}>
                      {l}
                    </button>
                  ))}
                </div>

                {/* SUJETS */}
                {creatorTab === "sujets" && (
                  <div>
                    <p style={{ color: B.muted, fontSize: 12, marginBottom: 16, fontFamily: "monospace" }}>Clique sur un sujet pour générer le script complet avec indications de tournage.</p>
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      {creatorData.sujets?.map((s, i) => (
                        <div key={i} style={{ background: B.surface, border: `1px solid ${i === 0 ? B.gold : B.border}`, borderRadius: 12, overflow: "hidden", transition: "border-color 0.2s" }}>
                          <div style={{ padding: "14px 18px", background: i === 0 ? "rgba(196,169,125,0.06)" : B.surface2, borderBottom: `1px solid ${B.border}`, display: "flex", alignItems: "center", gap: 14 }}>
                            <div style={{ minWidth: 32, height: 32, borderRadius: "50%", background: `rgba(196,169,125,0.15)`, border: `1px solid ${B.gold}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "monospace", fontSize: 13, color: B.gold, fontWeight: 700 }}>#{s.rang}</div>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: 15, fontWeight: 600, color: B.text, marginBottom: 3, fontFamily: "'Playfair Display',serif" }}>{s.titre}</div>
                              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                                <span style={{ fontFamily: "monospace", fontSize: 10, color: formatColor(s.format), background: `${formatColor(s.format)}18`, padding: "2px 8px", borderRadius: 10, border: `1px solid ${formatColor(s.format)}44` }}>{s.format}</span>
                                <span style={{ fontFamily: "monospace", fontSize: 10, color: B.muted }}>⏱ {s.duree_ideale}</span>
                                <span style={{ fontFamily: "monospace", fontSize: 10, color: B.muted }}>📊 {s.source}</span>
                              </div>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                              <div style={{ textAlign: "center" }}>
                                <div style={{ fontFamily: "monospace", fontSize: 18, fontWeight: 700, color: s.score_potentiel >= 8 ? B.green : s.score_potentiel >= 6 ? B.orange : B.red }}>{s.score_potentiel}</div>
                                <div style={{ fontFamily: "monospace", fontSize: 9, color: B.muted }}>potentiel</div>
                              </div>
                              <button onClick={() => runFullScript(s)}
                                style={{ padding: "8px 16px", background: `rgba(196,169,125,0.15)`, color: B.gold, border: `1px solid ${B.gold}`, borderRadius: 8, cursor: "pointer", fontSize: 11, fontFamily: "monospace", fontWeight: 700, whiteSpace: "nowrap" }}>
                                📝 Scripter →
                              </button>
                            </div>
                          </div>
                          <div style={{ padding: "12px 18px" }}>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                              <div>
                                <div style={{ fontFamily: "monospace", fontSize: 9, color: B.muted, textTransform: "uppercase", marginBottom: 4 }}>Pourquoi maintenant</div>
                                <div style={{ fontSize: 12, color: B.text, lineHeight: 1.5 }}>{s.pourquoi_maintenant}</div>
                              </div>
                              <div>
                                <div style={{ fontFamily: "monospace", fontSize: 9, color: B.muted, textTransform: "uppercase", marginBottom: 4 }}>Angle</div>
                                <div style={{ fontSize: 12, color: B.text, lineHeight: 1.5 }}>{s.angle}</div>
                              </div>
                              <div>
                                <div style={{ fontFamily: "monospace", fontSize: 9, color: B.muted, textTransform: "uppercase", marginBottom: 4 }}>Hook visuel</div>
                                <div style={{ fontSize: 12, color: B.gold, lineHeight: 1.5 }}>{s.hook_idea}</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ANALYSE */}
                {creatorTab === "analyse" && creatorData && (
                  <div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
                      <Box title="📊 Analyse de ta chaîne">
                        {[["pattern_succes", "✅ Ce qui marche", B.green], ["pattern_echec", "❌ Ce qui ne marche pas", B.red], ["angle_unique", "💎 Ton angle unique", B.gold], ["opportunite_immediate", "⚡ Vidéo à faire maintenant", B.orange]].map(([k, l, col]) => (
                          <div key={k} style={{ marginBottom: 14 }}>
                            <div style={{ fontFamily: "monospace", fontSize: 10, color: col, textTransform: "uppercase", marginBottom: 5 }}>{l}</div>
                            <div style={{ fontSize: 13, color: B.text, lineHeight: 1.6, paddingLeft: 10, borderLeft: `2px solid ${col}44` }}>{creatorData.analyse_chaine?.[k]}</div>
                          </div>
                        ))}
                      </Box>
                      <Box title="👁 Analyse concurrents">
                        <div style={{ marginBottom: 14 }}>
                          <div style={{ fontFamily: "monospace", fontSize: 10, color: B.orange, textTransform: "uppercase", marginBottom: 5 }}>Ce qu'ils font</div>
                          <div style={{ fontSize: 13, color: B.text, lineHeight: 1.6 }}>{creatorData.analyse_concurrents?.ce_quils_font}</div>
                        </div>
                        <div style={{ marginBottom: 14 }}>
                          <div style={{ fontFamily: "monospace", fontSize: 10, color: B.green, textTransform: "uppercase", marginBottom: 5 }}>Ce qu'ils ratent</div>
                          <div style={{ fontSize: 13, color: B.text, lineHeight: 1.6 }}>{creatorData.analyse_concurrents?.ce_quils_ratent}</div>
                        </div>
                        <div>
                          <div style={{ fontFamily: "monospace", fontSize: 10, color: B.gold, textTransform: "uppercase", marginBottom: 8 }}>Angles à voler</div>
                          {creatorData.analyse_concurrents?.opportunites_vol?.map((o, i) => (
                            <div key={i} style={{ fontSize: 12, color: B.text, lineHeight: 1.6, marginBottom: 6, display: "flex", gap: 8 }}>
                              <span style={{ color: B.gold }}>→</span>{o}
                            </div>
                          ))}
                        </div>
                      </Box>
                    </div>
                  </div>
                )}

                {/* SCRIPT COMPLET */}
                {creatorTab === "script" && (
                  <div>
                    {!fullScript ? (
                      <div style={{ textAlign: "center", padding: 40 }}>
                        <p style={{ color: B.muted }}>Clique sur "Scripter →" sur un sujet pour générer le script complet.</p>
                      </div>
                    ) : (
                      <div>
                        {/* Titres */}
                        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
                          {fullScript.titres?.map((t, i) => (
                            <div key={i} style={{ background: B.surface, border: `1px solid ${i === 0 ? B.gold : B.border}`, borderRadius: 10, padding: 14 }}>
                              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                                <span style={{ fontFamily: "monospace", fontSize: 10, color: B.gold }}>TITRE {i + 1}{i === 0 ? " — RECOMMANDÉ" : ""}</span>
                                <Copy text={t.titre} />
                              </div>
                              <div style={{ fontSize: 15, fontWeight: 600, color: B.text, marginBottom: 6, fontFamily: "'Playfair Display',serif" }}>{t.titre}</div>
                              <div style={{ fontSize: 12, color: B.muted }}>{t.why}</div>
                            </div>
                          ))}
                        </div>

                        {/* Pré-tournage */}
                        {fullScript.pre_tournage && (
                          <Box title="🎬 Avant de tourner" accent={`rgba(196,169,125,0.4)`}>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                              {[["decor", "🏠 Décor & Lumière"], ["tenue", "👗 Tenue"], ["materiel", "🎥 Matériel"], ["mindset", "🧠 Mindset"]].map(([k, l]) => (
                                <div key={k} style={{ background: "#0D1020", borderRadius: 8, padding: 12, border: `1px solid ${B.border}` }}>
                                  <div style={{ fontFamily: "monospace", fontSize: 10, color: B.gold, textTransform: "uppercase", marginBottom: 6 }}>{l}</div>
                                  <div style={{ fontSize: 13, color: B.text, lineHeight: 1.6 }}>{fullScript.pre_tournage[k]}</div>
                                </div>
                              ))}
                            </div>
                          </Box>
                        )}

                        {/* Script avec indications */}
                        {fullScript.script && (
                          <div>
                            {[["hook", "🎣 HOOK — 30 premières secondes"], ["intro", "🎬 INTRO — 1 à 2 minutes"]].map(([k, l]) => fullScript.script[k] && (
                              <div key={k} style={{ background: B.surface, border: `1px solid ${B.border}`, borderRadius: 12, marginBottom: 12, overflow: "hidden" }}>
                                <div style={{ padding: "10px 16px", background: B.surface2, borderBottom: `1px solid ${B.border}` }}>
                                  <span style={{ fontFamily: "monospace", fontSize: 10, color: B.gold, textTransform: "uppercase", letterSpacing: 2 }}>{l}</span>
                                </div>
                                <div style={{ padding: 16 }}>
                                  <div style={{ position: "relative", marginBottom: 10 }}>
                                    <pre style={{ margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word", lineHeight: 1.9, fontFamily: "'Georgia',serif", fontSize: 14, color: B.text, background: "#0D1020", padding: 14, borderRadius: 8, border: `1px solid ${B.border}` }}>{fullScript.script[k].texte}</pre>
                                    <div style={{ position: "absolute", top: 8, right: 8 }}><Copy text={fullScript.script[k].texte} /></div>
                                  </div>
                                  <div style={{ background: "rgba(196,169,125,0.06)", border: `1px solid rgba(196,169,125,0.2)`, borderRadius: 8, padding: 12 }}>
                                    <div style={{ fontSize: 12, color: B.gold, lineHeight: 1.7, fontFamily: "monospace" }}>{fullScript.script[k].tournage}</div>
                                  </div>
                                </div>
                              </div>
                            ))}

                            {fullScript.script.parties?.map((p, i) => (
                              <div key={i} style={{ background: B.surface, border: `1px solid ${B.border}`, borderRadius: 12, marginBottom: 12, overflow: "hidden" }}>
                                <div style={{ padding: "10px 16px", background: B.surface2, borderBottom: `1px solid ${B.border}`, display: "flex", justifyContent: "space-between" }}>
                                  <span style={{ fontFamily: "monospace", fontSize: 10, color: B.gold, textTransform: "uppercase", letterSpacing: 2 }}>📋 {p.titre_partie}</span>
                                  <span style={{ fontFamily: "monospace", fontSize: 10, color: B.muted }}>⏱ {p.timing}</span>
                                </div>
                                <div style={{ padding: 16 }}>
                                  <div style={{ position: "relative", marginBottom: 10 }}>
                                    <pre style={{ margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word", lineHeight: 1.9, fontFamily: "'Georgia',serif", fontSize: 14, color: B.text, background: "#0D1020", padding: 14, borderRadius: 8, border: `1px solid ${B.border}` }}>{p.texte}</pre>
                                    <div style={{ position: "absolute", top: 8, right: 8 }}><Copy text={p.texte} /></div>
                                  </div>
                                  <div style={{ background: "rgba(196,169,125,0.06)", border: `1px solid rgba(196,169,125,0.2)`, borderRadius: 8, padding: 12, marginBottom: p.b_roll ? 8 : 0 }}>
                                    <div style={{ fontSize: 12, color: B.gold, lineHeight: 1.7, fontFamily: "monospace" }}>{p.tournage}</div>
                                  </div>
                                  {p.b_roll && (
                                    <div style={{ background: "rgba(76,175,80,0.06)", border: `1px solid rgba(76,175,80,0.2)`, borderRadius: 8, padding: 10, marginTop: 8 }}>
                                      <div style={{ fontFamily: "monospace", fontSize: 9, color: B.green, textTransform: "uppercase", marginBottom: 4 }}>B-Roll / Images de coupe</div>
                                      <div style={{ fontSize: 12, color: B.text, lineHeight: 1.5 }}>{p.b_roll}</div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}

                            {fullScript.script.outro && (
                              <div style={{ background: B.surface, border: `1px solid ${B.gold}44`, borderRadius: 12, marginBottom: 12, overflow: "hidden" }}>
                                <div style={{ padding: "10px 16px", background: B.surface2, borderBottom: `1px solid ${B.border}` }}>
                                  <span style={{ fontFamily: "monospace", fontSize: 10, color: B.gold, textTransform: "uppercase", letterSpacing: 2 }}>🎯 OUTRO — CTA Audit Gratuit</span>
                                </div>
                                <div style={{ padding: 16 }}>
                                  <div style={{ position: "relative", marginBottom: 10 }}>
                                    <pre style={{ margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word", lineHeight: 1.9, fontFamily: "'Georgia',serif", fontSize: 14, color: B.text, background: "#0D1020", padding: 14, borderRadius: 8, border: `1px solid ${B.border}` }}>{fullScript.script.outro.texte}</pre>
                                    <div style={{ position: "absolute", top: 8, right: 8 }}><Copy text={fullScript.script.outro.texte} /></div>
                                  </div>
                                  <div style={{ background: "rgba(196,169,125,0.06)", border: `1px solid rgba(196,169,125,0.2)`, borderRadius: 8, padding: 12 }}>
                                    <div style={{ fontSize: 12, color: B.gold, lineHeight: 1.7, fontFamily: "monospace" }}>{fullScript.script.outro.tournage}</div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Watch time + description + short */}
                        {fullScript.watch_time_techniques && (
                          <Box title="⚡ Techniques watch time">
                            {fullScript.watch_time_techniques.map((t, i) => (
                              <div key={i} style={{ fontSize: 13, color: B.text, lineHeight: 1.6, marginBottom: 8, display: "flex", gap: 10 }}>
                                <span style={{ color: B.gold, fontWeight: 700 }}>{i + 1}.</span>{t}
                              </div>
                            ))}
                          </Box>
                        )}
                        {fullScript.description && <Box title="📝 Description YouTube"><Txt text={fullScript.description} /></Box>}
                        {fullScript.short_extrait && <Box title="⚡ Extrait Short 60s"><Txt text={fullScript.short_extrait} /></Box>}

                        {/* Miniature suggestion */}
                        {fullScript.miniature && (
                          <Box title="🖼 Miniature suggérée" accent={`rgba(196,169,125,0.3)`}>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
                              <div style={{ background: "#0D1020", borderRadius: 8, padding: 12 }}>
                                {[["Texte principal", fullScript.miniature.texte], ["Label haut", fullScript.miniature.label_haut], ["Stat", fullScript.miniature.stat], ["Direction photo", fullScript.miniature.direction]].map(([l, v]) => (
                                  <div key={l} style={{ marginBottom: 8 }}>
                                    <div style={{ fontFamily: "monospace", fontSize: 9, color: B.muted, textTransform: "uppercase", marginBottom: 2 }}>{l}</div>
                                    <div style={{ fontSize: 13, color: B.text }}>{v}</div>
                                  </div>
                                ))}
                              </div>
                              <ThumbCanvas title={fullScript.miniature.texte} topLabel={fullScript.miniature.label_haut} stat={fullScript.miniature.stat} photoUrl={photoUrl} bgType={fullScript.miniature.ambiance || "navy"} />
                            </div>
                            <button onClick={() => { setThumbTitle(fullScript.miniature.texte || ""); setThumbLabel(fullScript.miniature.label_haut || ""); setThumbStat(fullScript.miniature.stat || ""); setThumbBg(fullScript.miniature.ambiance || "navy"); setTab("thumbnail"); }}
                              style={{ width: "100%", background: "transparent", color: B.gold, border: `1px solid ${B.border}`, borderRadius: 8, padding: 10, cursor: "pointer", fontSize: 12, fontFamily: "monospace" }}>
                              → Personnaliser dans l'éditeur miniatures
                            </button>
                          </Box>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* CALENDRIER */}
                {creatorTab === "calendrier" && (
                  <div>
                    {!calendarData ? (
                      <div style={{ textAlign: "center", padding: 40 }}>
                        <button onClick={runCalendar}
                          style={{ padding: "12px 28px", background: `rgba(196,169,125,0.15)`, color: B.gold, border: `1px solid ${B.gold}`, borderRadius: 10, cursor: "pointer", fontFamily: "monospace", fontWeight: 700 }}>
                          📅 Générer le plan 30 jours
                        </button>
                      </div>
                    ) : (
                      <div>
                        {calendarData.strategie_globale && (
                          <div style={{ background: `rgba(196,169,125,0.06)`, border: `1px solid rgba(196,169,125,0.3)`, borderRadius: 10, padding: 16, marginBottom: 18 }}>
                            <div style={{ fontFamily: "monospace", fontSize: 10, color: B.gold, textTransform: "uppercase", marginBottom: 6 }}>Arc narratif du mois</div>
                            <div style={{ fontSize: 13, color: B.text, lineHeight: 1.6 }}>{calendarData.strategie_globale}</div>
                          </div>
                        )}

                        {calendarData.kpi_cibles && (
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 18 }}>
                            {[["vues_mois", "👁 Vues cibles"], ["nouveaux_abonnes", "👥 Nouveaux abonnés"], ["leads_audit", "🎯 Leads audit"]].map(([k, l]) => (
                              <div key={k} style={{ background: B.surface, border: `1px solid ${B.border}`, borderRadius: 10, padding: 14, textAlign: "center" }}>
                                <div style={{ fontFamily: "monospace", fontSize: 16, fontWeight: 700, color: B.gold }}>{calendarData.kpi_cibles[k]}</div>
                                <div style={{ fontFamily: "monospace", fontSize: 10, color: B.muted, textTransform: "uppercase", marginTop: 4 }}>{l}</div>
                              </div>
                            ))}
                          </div>
                        )}

                        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                          {calendarData.semaines?.map((s, i) => (
                            <div key={i} style={{ background: B.surface, border: `1px solid ${B.border}`, borderRadius: 12, overflow: "hidden" }}>
                              <div style={{ padding: "12px 18px", background: B.surface2, borderBottom: `1px solid ${B.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <div>
                                  <span style={{ fontFamily: "monospace", fontSize: 12, fontWeight: 700, color: B.gold }}>SEMAINE {s.numero}</span>
                                  <span style={{ fontFamily: "monospace", fontSize: 11, color: B.muted, marginLeft: 12 }}>{s.theme}</span>
                                </div>
                              </div>
                              <div style={{ padding: 16 }}>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
                                  {[["lundi", "🎙 LUNDI — Podcast", "#FFB74D"], ["jeudi", "🎬 JEUDI — Vidéo", "#4FC3F7"]].map(([day, label, col]) => s[day] && (
                                    <div key={day} style={{ background: "#0D1020", borderRadius: 8, padding: 14, border: `1px solid ${col}33` }}>
                                      <div style={{ fontFamily: "monospace", fontSize: 10, color: col, textTransform: "uppercase", marginBottom: 8 }}>{label}</div>
                                      <div style={{ fontSize: 13, fontWeight: 600, color: B.text, marginBottom: 6, lineHeight: 1.4 }}>{s[day].titre}</div>
                                      <div style={{ display: "flex", gap: 8 }}>
                                        <span style={{ fontFamily: "monospace", fontSize: 10, color: formatColor(s[day].format), background: `${formatColor(s[day].format)}18`, padding: "2px 8px", borderRadius: 10 }}>{s[day].format}</span>
                                        <span style={{ fontFamily: "monospace", fontSize: 10, color: B.muted }}>{s[day].duree}</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                                  <div style={{ background: "#0D1020", borderRadius: 8, padding: 10 }}>
                                    <div style={{ fontFamily: "monospace", fontSize: 9, color: B.muted, textTransform: "uppercase", marginBottom: 4 }}>Objectif semaine</div>
                                    <div style={{ fontSize: 12, color: B.text, lineHeight: 1.5 }}>{s.objectif_semaine}</div>
                                  </div>
                                  <div style={{ background: "#0D1020", borderRadius: 8, padding: 10 }}>
                                    <div style={{ fontFamily: "monospace", fontSize: 9, color: B.green, textTransform: "uppercase", marginBottom: 4 }}>Bonus</div>
                                    <div style={{ fontSize: 12, color: B.text, lineHeight: 1.5 }}>{s.bonus}</div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ═══ DASHBOARD ═══ */}
        {tab === "dashboard" && (
          <div>
            <h2 style={{ fontFamily: "'Playfair Display',serif", color: B.cream, marginBottom: 20, fontSize: 22 }}>Dashboard</h2>
            {channelStats && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12, marginBottom: 20 }}>
                {[["👥", fNum(channelStats.subs), "Abonnés"], ["👁", fNum(channelStats.views), "Vues totales"], ["🎬", channelStats.videos, "Vidéos"], ["📅", videos[0]?.date || "–", "Dernière vidéo"]].map(([icon, val, label], i) => (
                  <div key={i} style={{ background: B.surface, border: `1px solid ${B.border}`, borderRadius: 10, padding: 16, textAlign: "center" }}>
                    <div style={{ fontSize: 22, marginBottom: 6 }}>{icon}</div>
                    <div style={{ fontFamily: "monospace", fontSize: 17, fontWeight: 700, color: B.gold }}>{val}</div>
                    <div style={{ fontFamily: "monospace", fontSize: 10, color: B.muted, textTransform: "uppercase" }}>{label}</div>
                  </div>
                ))}
              </div>
            )}
            <Box title={`${videos.length} vidéos récentes`}>
              {videos.map((v, i) => (
                <div key={i} style={{ display: "flex", gap: 12, background: "#0D1020", borderRadius: 10, padding: 12, marginBottom: 8, border: `1px solid ${B.border}`, alignItems: "center" }}>
                  {v.thumb && <img src={v.thumb} alt="" style={{ width: 80, height: 45, borderRadius: 4, objectFit: "cover", flexShrink: 0 }} />}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: B.text, marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v.title}</div>
                    <div style={{ display: "flex", gap: 12, fontSize: 11, color: B.muted, fontFamily: "monospace" }}>
                      <span>👁 {fNum(v.views)}</span><span>👍 {fNum(v.likes)}</span><span>💬 {fNum(v.comments)}</span><span>⏱ {parseDur(v.duration)}</span>
                    </div>
                  </div>
                  <button onClick={() => { setTopic(v.title); setTab("studio"); }} style={{ padding: "5px 10px", background: "transparent", color: B.gold, border: `1px solid ${B.border}`, borderRadius: 6, cursor: "pointer", fontSize: 10, fontFamily: "monospace" }}>Refaire →</button>
                </div>
              ))}
            </Box>
          </div>
        )}

        {/* ═══ KPI ═══ */}
        {tab === "kpi" && (
          <div>
            <h2 style={{ fontFamily: "'Playfair Display',serif", color: B.cream, marginBottom: 16, fontSize: 22 }}>KPI & Notes /10</h2>
            {!kpiData ? (
              <div style={{ textAlign: "center", padding: 40 }}>
                <button onClick={runKpi} style={{ padding: "12px 28px", background: `rgba(196,169,125,0.15)`, color: B.gold, border: `1px solid ${B.gold}`, borderRadius: 10, cursor: "pointer", fontFamily: "monospace", fontWeight: 700 }}>🏆 Analyser toutes les vidéos</button>
              </div>
            ) : (
              <div>
                {kpiData.synthese && (
                  <div style={{ display: "grid", gridTemplateColumns: "auto 1fr 1fr", gap: 12, marginBottom: 18 }}>
                    <div style={{ background: B.surface, border: `1px solid ${B.gold}`, borderRadius: 10, padding: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minWidth: 100 }}>
                      <Score n={kpiData.synthese.note_chaine} />
                      <div style={{ fontFamily: "monospace", fontSize: 10, color: B.muted, marginTop: 6, textTransform: "uppercase" }}>Chaîne globale</div>
                    </div>
                    <div style={{ background: B.surface, border: `1px solid ${B.border}`, borderRadius: 10, padding: 14 }}>
                      <div style={{ fontFamily: "monospace", fontSize: 10, color: B.green, textTransform: "uppercase", marginBottom: 6 }}>✅ Pattern succès</div>
                      <div style={{ fontSize: 13, color: B.text, lineHeight: 1.6 }}>{kpiData.synthese.pattern_succes}</div>
                    </div>
                    <div style={{ background: B.surface, border: `1px solid ${B.border}`, borderRadius: 10, padding: 14 }}>
                      <div style={{ fontFamily: "monospace", fontSize: 10, color: B.orange, textTransform: "uppercase", marginBottom: 6 }}>⚡ Action prioritaire</div>
                      <div style={{ fontSize: 13, color: B.text, lineHeight: 1.6 }}>{kpiData.synthese.action_prioritaire}</div>
                    </div>
                  </div>
                )}
                {kpiData.videos?.map((v, i) => (
                  <div key={i} style={{ background: B.surface, border: `1px solid ${B.border}`, borderRadius: 12, marginBottom: 12, overflow: "hidden" }}>
                    <div style={{ padding: "13px 18px", background: B.surface2, borderBottom: `1px solid ${B.border}`, display: "flex", alignItems: "center", gap: 14 }}>
                      <Score n={v.note_globale} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: B.text, marginBottom: 3 }}>{v.titre}</div>
                        <div style={{ fontSize: 12, color: B.muted, fontStyle: "italic" }}>{v.verdict}</div>
                      </div>
                    </div>
                    <div style={{ padding: 16 }}>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
                        {Object.entries(v.notes || {}).map(([k, score]) => {
                          const col = score >= 8 ? B.green : score >= 5 ? B.orange : B.red;
                          return (
                            <div key={k} style={{ background: "#0D1020", borderRadius: 8, padding: "9px 10px", textAlign: "center", border: `1px solid ${col}33` }}>
                              <div style={{ fontFamily: "monospace", fontSize: 17, fontWeight: 700, color: col }}>{score}</div>
                              <div style={{ fontFamily: "monospace", fontSize: 9, color: B.muted, textTransform: "uppercase" }}>{k.replace(/_/g, " ")}</div>
                            </div>
                          );
                        })}
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                        <div>{v.points_forts?.map((p, j) => <div key={j} style={{ fontSize: 12, color: B.text, lineHeight: 1.6, marginBottom: 4 }}><span style={{ color: B.green }}>✓</span> {p}</div>)}</div>
                        <div>{v.a_ameliorer?.map((p, j) => <div key={j} style={{ fontSize: 12, color: B.text, lineHeight: 1.6, marginBottom: 4 }}><span style={{ color: B.orange }}>→</span> {p}</div>)}</div>
                      </div>
                      <div style={{ background: "#0D1020", borderRadius: 8, padding: 12, border: `1px solid ${B.gold}33`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <div style={{ fontFamily: "monospace", fontSize: 9, color: B.gold, textTransform: "uppercase", marginBottom: 4 }}>Titre optimisé</div>
                          <div style={{ fontSize: 14, color: B.text, fontWeight: 600 }}>{v.titre_optimise}</div>
                        </div>
                        <Copy text={v.titre_optimise} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ═══ STUDIO ═══ */}
        {tab === "studio" && (
          <div>
            <h2 style={{ fontFamily: "'Playfair Display',serif", color: B.cream, marginBottom: 6, fontSize: 22 }}>Studio — Vidéo complète</h2>
            <div style={{ background: B.surface, border: `1px solid ${B.border}`, borderRadius: 12, padding: 20, marginBottom: 18 }}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontFamily: "monospace", fontSize: 10, color: B.gold, textTransform: "uppercase", letterSpacing: 2, marginBottom: 7 }}>Sujet *</label>
                <textarea value={topic} onChange={e => setTopic(e.target.value)} rows={2} placeholder="Ex: Pourquoi les formateurs plafonnent à 10k€/mois..."
                  style={{ width: "100%", background: "#0D1020", border: `1px solid ${B.border}`, borderRadius: 8, padding: 12, color: B.text, fontSize: 14, fontFamily: "'Georgia',serif", resize: "none", outline: "none", boxSizing: "border-box" }} />
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontFamily: "monospace", fontSize: 10, color: B.gold, textTransform: "uppercase", letterSpacing: 2, marginBottom: 7 }}>Angle</label>
                <input value={angle} onChange={e => setAngle(e.target.value)} placeholder="Ex: cas client, chiffres, erreur courante..."
                  style={{ width: "100%", background: "#0D1020", border: `1px solid ${B.border}`, borderRadius: 8, padding: 12, color: B.text, fontSize: 13, fontFamily: "'Georgia',serif", outline: "none", boxSizing: "border-box" }} />
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                {[{ id: "mirror", icon: "🎥", l: "Face cam" }, { id: "loom", icon: "🖥️", l: "Loom" }, { id: "podcast", icon: "🎙️", l: "Podcast" }, { id: "capsule", icon: "✨", l: "Capsule IA" }].map(f => (
                  <button key={f.id} onClick={() => setFormat(f.id)}
                    style={{ flex: 1, padding: "10px 6px", borderRadius: 8, cursor: "pointer", border: `1px solid ${format === f.id ? B.gold : B.border}`, background: format === f.id ? "rgba(196,169,125,0.1)" : "transparent", color: format === f.id ? B.gold : B.muted, fontFamily: "monospace", fontSize: 11 }}>
                    <div style={{ fontSize: 18, marginBottom: 3 }}>{f.icon}</div>{f.l}
                  </button>
                ))}
              </div>
              <button onClick={runStudio} disabled={!topic.trim()}
                style={{ width: "100%", background: `rgba(196,169,125,0.15)`, color: B.gold, border: `1px solid ${B.gold}`, borderRadius: 10, padding: 14, fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "monospace", textTransform: "uppercase" }}>
                ⚡ Générer
              </button>
            </div>
            {studioResult && (
              <div>
                <div style={{ display: "flex", gap: 4, marginBottom: 14 }}>
                  {["titres", "script", "description", "short"].map(t => (
                    <button key={t} onClick={() => setStudioTab(t)}
                      style={{ padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontFamily: "monospace", fontSize: 10, textTransform: "uppercase", letterSpacing: 1, border: `1px solid ${studioTab === t ? B.gold : B.border}`, background: studioTab === t ? "rgba(196,169,125,0.1)" : "transparent", color: studioTab === t ? B.gold : B.muted }}>
                      {t}
                    </button>
                  ))}
                </div>
                {studioTab === "titres" && studioResult.titres?.map((t, i) => (
                  <div key={i} style={{ background: B.surface, border: `1px solid ${i === 0 ? B.gold : B.border}`, borderRadius: 10, padding: 14, marginBottom: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}><span style={{ fontFamily: "monospace", fontSize: 10, color: B.gold }}>OPTION {i + 1}</span><Copy text={t.titre} /></div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: B.text, marginBottom: 6, fontFamily: "'Playfair Display',serif" }}>{t.titre}</div>
                    <div style={{ fontSize: 12, color: B.muted }}>{t.score}</div>
                  </div>
                ))}
                {studioTab === "script" && studioResult.script && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {[["hook", "🎣 Hook"], ["intro", "🎬 Intro"], ["corps", "📋 Corps"], ["watch_time", "⚡ Watch time"], ["outro", "🎯 Outro"]].map(([k, l]) => <Box key={k} title={l}><Txt text={studioResult.script[k]} /></Box>)}
                  </div>
                )}
                {studioTab === "description" && <Box title="Description"><Txt text={studioResult.description} /></Box>}
                {studioTab === "short" && studioResult.short && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <Box title="⚡ Short 60s"><Txt text={studioResult.short.script} /></Box>
                    <Box title="💼 LinkedIn"><Txt text={studioResult.short.linkedin} /></Box>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ═══ THUMBNAIL ═══ */}
        {tab === "thumbnail" && (
          <div>
            <h2 style={{ fontFamily: "'Playfair Display',serif", color: B.cream, marginBottom: 16, fontSize: 22 }}>Éditeur de miniatures</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div>
                <div style={{ background: B.surface, border: `1px solid ${B.border}`, borderRadius: 12, padding: 20 }}>
                  {[{ k: "thumbTitle", l: "Texte principal", p: "J'ai closé 3M€ — voilà ce que ça m'a appris", v: thumbTitle, s: setThumbTitle }, { k: "thumbLabel", l: "Label haut", p: "RÉSULTAT / ERREUR", v: thumbLabel, s: setThumbLabel }, { k: "thumbStat", l: "Stat bas droite", p: "+3M€ closés", v: thumbStat, s: setThumbStat }].map(f => (
                    <div key={f.k} style={{ marginBottom: 14 }}>
                      <label style={{ display: "block", fontFamily: "monospace", fontSize: 10, color: B.gold, textTransform: "uppercase", letterSpacing: 2, marginBottom: 6 }}>{f.l}</label>
                      <input value={f.v} onChange={e => f.s(e.target.value)} placeholder={f.p}
                        style={{ width: "100%", background: "#0D1020", border: `1px solid ${B.border}`, borderRadius: 8, padding: "10px 12px", color: B.text, fontSize: 13, fontFamily: "'Georgia',serif", outline: "none", boxSizing: "border-box" }} />
                    </div>
                  ))}
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: "block", fontFamily: "monospace", fontSize: 10, color: B.gold, textTransform: "uppercase", letterSpacing: 2, marginBottom: 8 }}>Ambiance</label>
                    <div style={{ display: "flex", gap: 6 }}>
                      {[{ id: "navy", l: "🌌 Navy" }, { id: "fire", l: "🔥 Fire" }, { id: "success", l: "✅ Succès" }, { id: "alert", l: "⚠️ Alert" }].map(b => (
                        <button key={b.id} onClick={() => setThumbBg(b.id)}
                          style={{ flex: 1, padding: "8px 4px", borderRadius: 8, cursor: "pointer", border: `1px solid ${thumbBg === b.id ? B.gold : B.border}`, background: thumbBg === b.id ? "rgba(196,169,125,0.1)" : "transparent", color: thumbBg === b.id ? B.gold : B.muted, fontFamily: "monospace", fontSize: 10 }}>
                          {b.l}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label style={{ display: "block", fontFamily: "monospace", fontSize: 10, color: B.gold, textTransform: "uppercase", letterSpacing: 2, marginBottom: 8 }}>Ta photo</label>
                    <label style={{ display: "block", background: "#0D1020", border: `2px dashed ${photoUrl ? B.gold : B.border}`, borderRadius: 10, padding: 20, textAlign: "center", cursor: "pointer" }}>
                      {photoUrl ? <img src={photoUrl} alt="" style={{ maxHeight: 90, borderRadius: 6, objectFit: "contain" }} /> : <div style={{ color: B.muted, fontSize: 12, fontFamily: "monospace" }}>📸 Uploader ta photo<br /><span style={{ fontSize: 10 }}>PNG/JPG — fond neutre idéal</span></div>}
                      <input type="file" accept="image/*" onChange={onPhoto} style={{ display: "none" }} />
                    </label>
                    {photoUrl && <button onClick={() => setPhotoUrl(null)} style={{ marginTop: 6, width: "100%", background: "transparent", color: B.muted, border: `1px solid ${B.border}`, borderRadius: 6, padding: 5, cursor: "pointer", fontSize: 11, fontFamily: "monospace" }}>Supprimer</button>}
                  </div>
                </div>
              </div>
              <ThumbCanvas title={thumbTitle || "Ton titre ici"} topLabel={thumbLabel} stat={thumbStat} photoUrl={photoUrl} bgType={thumbBg} />
            </div>
          </div>
        )}

        {/* ═══ SHORTS ═══ */}
        {tab === "shorts" && (
          <div>
            <h2 style={{ fontFamily: "'Playfair Display',serif", color: B.cream, marginBottom: 6, fontSize: 22 }}>Repurpose — Formats courts</h2>
            <div style={{ background: B.surface, border: `1px solid ${B.border}`, borderRadius: 12, padding: 20, marginBottom: 18 }}>
              <label style={{ display: "block", fontFamily: "monospace", fontSize: 10, color: B.gold, textTransform: "uppercase", letterSpacing: 2, marginBottom: 8 }}>Sujet ou extrait *</label>
              <textarea value={shortsInput} onChange={e => setShortsInput(e.target.value)} rows={4} placeholder="Colle un extrait de vidéo ou une idée..."
                style={{ width: "100%", background: "#0D1020", border: `1px solid ${B.border}`, borderRadius: 8, padding: 12, color: B.text, fontSize: 13, fontFamily: "'Georgia',serif", resize: "none", outline: "none", boxSizing: "border-box", lineHeight: 1.7 }} />
              <button onClick={runShorts} disabled={!shortsInput.trim()}
                style={{ marginTop: 12, width: "100%", background: `rgba(196,169,125,0.15)`, color: B.gold, border: `1px solid ${B.gold}`, borderRadius: 10, padding: 14, fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "monospace", textTransform: "uppercase" }}>
                ⚡ Repurposer
              </button>
            </div>
            {shortsResult && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <Box title="⚡ Short YouTube"><Txt text={shortsResult.short_youtube?.script || ""} /></Box>
                <Box title="💼 LinkedIn"><Txt text={[shortsResult.linkedin_post?.accroche, shortsResult.linkedin_post?.corps, shortsResult.linkedin_post?.cta].filter(Boolean).join("\n\n")} /></Box>
                <Box title="📱 Carousel Instagram">
                  {[shortsResult.carousel_instagram?.slide_1, ...(shortsResult.carousel_instagram?.slides || []), shortsResult.carousel_instagram?.slide_finale].filter(Boolean).map((s, i, arr) => (
                    <div key={i} style={{ background: "#0D1020", border: `1px solid ${i === 0 || i === arr.length - 1 ? B.gold + "44" : B.border}`, borderRadius: 8, padding: "10px 14px", marginBottom: 8 }}>
                      <span style={{ fontFamily: "monospace", fontSize: 9, color: B.muted }}>SLIDE {i + 1}</span>
                      <div style={{ fontSize: 13, color: B.text, marginTop: 4 }}>{s}</div>
                    </div>
                  ))}
                </Box>
                <Box title="🧵 Thread LinkedIn">
                  {shortsResult.thread?.map((p, i) => (
                    <div key={i} style={{ background: "#0D1020", border: `1px solid ${i === 0 ? B.gold : B.border}`, borderRadius: 8, padding: "12px 14px", marginBottom: 8, position: "relative" }}>
                      <div style={{ fontFamily: "monospace", fontSize: 9, color: i === 0 ? B.gold : B.muted, marginBottom: 5 }}>POST {i + 1}</div>
                      <div style={{ fontSize: 13, color: B.text, lineHeight: 1.7 }}>{p}</div>
                      <div style={{ position: "absolute", top: 10, right: 10 }}><Copy text={p} /></div>
                    </div>
                  ))}
                </Box>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

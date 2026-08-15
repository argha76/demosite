import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

/*
 * Dream88 customer site — intentionally kept in this single App.jsx file.
 * Override the API origin at runtime with window.__API_BASE__ or at build time
 * with VITE_API_BASE_URL. The Flask app defaults to http://localhost:5000.
 */
const API_BASE =
  window.__API_BASE__ || import.meta.env?.VITE_API_BASE_URL || "http://localhost:5000";
const ASSET = "https://dream88.live";

const HERO_FALLBACK = [
  "https://apiv2.testapi440.xyz:5010/banner-uploads/txnrep-611000097311.jpg",
  "https://apiv2.testapi440.xyz:5010/banner-uploads/txnrep-9661000091331.jpg",
  "https://apiv2.testapi440.xyz:5010/banner-uploads/txnrep-7911000083611.jpg",
  "https://apiv2.testapi440.xyz:5010/banner-uploads/txnrep-7081000086846.jpg",
  "https://apiv2.testapi440.xyz:5010/banner-uploads/txnrep-3161000090738.jpg",
];

const PROMO_FALLBACK = [
  ["ওয়েলকাম বোনাস", "https://apiv2.testapi440.xyz:5010/banner-uploads/promotion-banner/69c5710e388914777d9a53b6-offer_image-1775668300261.jpg"],
  ["প্রথম ডিপোজিট বোনাস", "https://apiv2.testapi440.xyz:5010/banner-uploads/promotion-banner/69c57202388914777d9a581f-offer_image-1775658009292.jpg"],
  ["দ্বিতীয় ডিপোজিট বোনাস", "https://apiv2.testapi440.xyz:5010/banner-uploads/promotion-banner/69c5727d388914777d9a5b55-offer_image-1775658233119.jpg"],
  ["অলটাইম ডিপোজিট বোনাস", "https://apiv2.testapi440.xyz:5010/banner-uploads/promotion-banner/69c572c7388914777d9a5f38-offer_image-1775658510829.jpg"],
  ["ডেইলি লস ব্যাক বোনাস", "https://apiv2.testapi440.xyz:5010/banner-uploads/promotion-banner/69c573cb388914777d9a6b88-offer_image-1774550873133.jpg"],
  ["বন্ধু রেফার বোনাস", "https://apiv2.testapi440.xyz:5010/banner-uploads/promotion-banner/69c58d81388914777d9b45c0-offer_image-1775671903512.jpg"],
  ["প্রতিদিন লগ ইন বোনাস", "https://apiv2.testapi440.xyz:5010/banner-uploads/promotion-banner/69d283b82454d4aa8cefee3b-offer_image-1775674461437.jpg"],
].map(([label, image_url], index) => ({ id: `promo-${index}`, label, image_url }));

const SLOT_PROVIDERS = [
  ["JILI", "jili-vendor.png", "JL"], ["PG", "pg-vendor.png", "PG"],
  ["PP", "pp-vendor.png", "PP"], ["SPRIBE", "spb-vendor.png", "SPB"],
  ["FC", "fc-vendor.png", "FC"], ["JDB", "jdb-vendor.png", "JDB"],
  ["RT", "rt-vendor.png", "RT"], ["BTG", "btg-vendor.png", "BTG"],
  ["FS", "fs-vendor.png", "FS"], ["DS", "dragon-soft-vendor.jpg", "DS"],
  ["NE", "netent-vendor.jpg", "NE"], ["NLC", "nolimit-city-vendor.jpg", "NLC"],
  ["P8", "play8-vendor.jpg", "P8"], ["PT", "playtech-vendor.webp", "PT"],
  ["SS", "smartsoft-vendor.png", "SS"], ["YL", "yl-vendor.png", "YL"],
  ["HS", "hacksaw-vendor.jpg", "HS"], ["JOKER", "joker-vendor.jpg", "JK"],
  ["CG", "cg-vendor.png", "CG"], ["KM", "KM-vendor.png", "KM"],
  ["SPADE", "sg-vendor.jpg", "SG"],
].map(([name, file, code]) => ({ name, code, image: `${ASSET}/img/slot-menu-icon/${file}` }));

const LIVE_PROVIDERS = [
  ["Evolution", "evo-vendor.png", "EVO"], ["Pragmatic Play", "pp-vendor.png", "PP"],
  ["Sexy", "sexy-vendor.png", "SEXY"], ["VIA", "via-vendor.png", "VIA"],
  ["Playtech", "pt-vendor.png", "PT"], ["BG", "bg-vendor.webp", "BG"],
].map(([name, file, code]) => ({ name, code, image: `${ASSET}/img/LiveCasino/${file}` }));

const FALLBACK_GAMES = [
  ["Crazy777 2", "JL0033", "JL", "Slots"], ["Golden Treasure Lightning", "JL0214", "JL", "Slots"],
  ["40 Sparkling Crown", "JL0045", "JL", "Slots"], ["Circus Joker 4096", "JL0038", "JL", "Slots"],
  ["Golden Empire 2", "JL0215", "JL", "Slots"], ["Bikini Lady", "JL0162", "JL", "Slots"],
  ["Mines Grand", "JL0156", "JL", "Slots"], ["3 Witch's Lamp", "JL0036", "JL", "Slots"],
  ["Clover Coins 3x3", "JL0217", "JL", "Slots"], ["Money Pot Deluxe", "JL0211", "JL", "Slots"],
  ["Pirate Queen 2", "JL0213", "JL", "Slots"], ["Golden Treasure", "JL0218", "JL", "Poker"],
  ["Penalty Kick", "JL0125", "JL", "Sports"], ["Super Ace II", "JL0167", "JL", "Slots"],
  ["Fortune Dragon", "PG0130", "PG", "Slots"], ["Fortune Tiger", "PG0083", "PG", "Slots"],
  ["Mahjong Ways 2", "PG0066", "PG", "Slots"], ["Lucky Neko", "PG0073", "PG", "Slots"],
  ["Boxing King", "JDB225", "JDB", "Slots"], ["Fortune Gems", "JDB227", "JDB", "Slots"],
  ["Hotline", "L22007", "L22", "Hot"], ["Mines", "L22006", "L22", "Hot"],
  ["Mini Roulette", "MG0653", "MG", "Hot"], ["Plinko", "BNG066", "BNG", "Hot"],
  ["Keno", "TPG072", "TPG", "Hot"], ["Hilo", "TPG016", "TPG", "Hot"],
].map(([name, uid, provider, category], index) => ({
  id: `fallback-${uid}`, game_uid: uid, name, provider, category,
  image: `${ASSET}/TCG_GAME_ICONS/rx2/${provider}/EN/${uid}.png`, fallback: true, index,
}));

const CATEGORY_ITEMS = [
  ["স্পোর্টস", `${ASSET}/cricket2.png`, "Sports"],
  ["গরম খেলা", `${ASSET}/fire-flame.gif`, "Hot"],
  ["লাইভ", `${ASSET}/assets/live-DtFYQuwB.png`, "Live"],
  ["স্লটস", `${ASSET}/img/slot-menu-icon/jili.png`, "Slots"],
  ["টেবিল", `${ASSET}/poker-table2.png`, "Poker"],
  ["ক্র্যাশ", `${ASSET}/crash-icon.png`, "Crash"],
  ["জিলি স্লটস", `${ASSET}/assets/jili-Bd7FyjmY.png`, "JILI"],
  ["পিজি স্লটস", `${ASSET}/assets/pg-BIo26Dm_.png`, "PG"],
  ["ফিশ", `${ASSET}/assets/fish-BnUIdnAD.png`, "Fish"],
  ["লটারী", `${ASSET}/lottery2.png`, "Lottery"],
];

const bnMoney = (value = 0) => `৳ ${Number(value || 0).toLocaleString("en-BD", { maximumFractionDigits: 2 })}`;
const dateText = (value) => value ? new Date(value).toLocaleString("en-BD") : "—";
const unwrap = (response) => response?.data ?? response;

function token() { return localStorage.getItem("dream88_access"); }

async function api(path, options = {}) {
  const headers = { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers };
  if (token()) headers.Authorization = `Bearer ${token()}`;
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  let payload = {};
  try { payload = await response.json(); } catch { payload = { message: "Invalid server response" }; }
  if (!response.ok || payload.success === false) throw new Error(payload.message || `Request failed (${response.status})`);
  return payload;
}

function normalizeGame(game, index = 0) {
  const provider = String(game.provider_code || game.provider_id || game.provider || game.supplier_code || "GAME").toUpperCase();
  const uid = String(game.game_uid || game.uid || game.id || game.slug || `game-${index}`);
  return {
    ...game,
    id: uid,
    game_uid: uid,
    name: game.game_name || game.locale_name || game.name || "Dream Game",
    provider,
    category: game.game_type || game.category || (game.is_live ? "Live" : "Slots"),
    image: game.img_url || game.icon || game.thumbnail_url || game.image_url ||
      `${ASSET}/TCG_GAME_ICONS/rx2/${provider}/EN/${uid}.png`,
  };
}

function useRoute() {
  const read = () => `${window.location.pathname}${window.location.search}`;
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onPop = () => setRoute(read());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const go = useCallback((to) => {
    window.history.pushState({}, "", to);
    setRoute(read());
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);
  return [route, go];
}

function Icon({ name, size = 22 }) {
  const icons = {
    home: "🏠", promo: "🎈", invite: "💰", reward: "🏆", member: "👤",
    menu: "☷", back: "‹", search: "⌕", heart: "♡", refresh: "↻",
    deposit: "＋", withdraw: "↗", record: "▤", bonus: "🎁", shield: "◆",
    copy: "⧉", close: "×", chat: "💬", logout: "↪", eye: "◉", globe: "🌐",
  };
  return <span className={`ico ico-${name}`} style={{ fontSize: size }}>{icons[name] || name}</span>;
}

function Logo({ compact = false }) {
  return <img className={compact ? "logo compact" : "logo"} src={`${ASSET}/logo.png`} alt="Dream88" />;
}

function Toast({ toast, clear }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(clear, 3500);
    return () => clearTimeout(timer);
  }, [toast, clear]);
  if (!toast) return null;
  return <div className={`toast ${toast.type || "info"}`}><span>{toast.type === "error" ? "!" : "✓"}</span>{toast.text}</div>;
}

function Header({ user, go, openAuth, logout, wallet, onRefresh }) {
  const [drawer, setDrawer] = useState(false);
  const menu = [
    ["হোম", "/", "home"], ["গেমস", "/game-list?category=Slots", "reward"],
    ["প্রমোশন", "/promotions", "promo"], ["রেফার এন্ড আর্ন", "/invite-friends", "invite"],
    ["স্পিন এন্ড উইন", "/rewards", "reward"], ["লেনদেনের রেকর্ড", "/transactions", "record"],
    ["প্রোফাইল", "/profile", "member"],
  ];
  return <>
    <div className="gift-strip">
      <button className="gift-close" aria-label="Close"><Icon name="close" /></button>
      <div className="gift-art"><img src={`${ASSET}/download/gift.png`} alt="gift" /><span>মসৃণ অভিজ্ঞতার জন্য<br /><b>APP ডাউনলোড করুন</b></span><img className="gift-button" src={`${ASSET}/download/button.png`} alt="Download" /></div>
    </div>
    <nav className="top-nav">
      <div className="nav-inner">
        <button className="menu-btn" onClick={() => setDrawer(true)} aria-label="Menu"><Icon name="menu" size={34} /></button>
        <button className="logo-button" onClick={() => go("/")}><Logo /></button>
        <div className="nav-actions">
          {user ? <>
            <button className="balance-pill" onClick={onRefresh}><span>{bnMoney(wallet?.available ?? user.wallet?.available)}</span><Icon name="refresh" size={16} /></button>
            <button className="mini-action green" onClick={() => go("/deposit")}>ডিপোজিট</button>
            <button className="mini-action blue" onClick={() => go("/withdraw")}>উইথড্র</button>
            <button className="user-chip" onClick={() => go("/member")}><Icon name="member" size={18} /><span>{user.username}</span></button>
          </> : <>
            <button className="mini-action green" onClick={() => openAuth("login")}>লগইন</button>
            <button className="mini-action blue register-top" onClick={() => openAuth("register")}>রেজিস্টার<small>+৳100</small></button>
          </>}
          <button className="language"><img src="https://flagcdn.com/us.svg" alt="English" /> English</button>
        </div>
      </div>
    </nav>
    {drawer && <div className="drawer-backdrop" onMouseDown={() => setDrawer(false)}>
      <aside className="drawer" onMouseDown={(event) => event.stopPropagation()}>
        <div className="drawer-head"><Logo compact /><button onClick={() => setDrawer(false)}><Icon name="close" size={30} /></button></div>
        {user && <div className="drawer-profile"><div className="avatar">{user.username?.[0]?.toUpperCase()}</div><div><b>{user.username}</b><span>{bnMoney(wallet?.available)}</span></div></div>}
        <div className="drawer-menu">{menu.map(([label, to, icon]) => <button key={to} onClick={() => { setDrawer(false); go(to); }}><Icon name={icon} /><span>{label}</span><b>›</b></button>)}</div>
        {user && <button className="drawer-logout" onClick={() => { setDrawer(false); logout(); }}><Icon name="logout" /> লগআউট</button>}
      </aside>
    </div>}
  </>;
}

function BottomNav({ route, go, user, openAuth }) {
  const items = [
    ["হোম", "/", "home"], ["প্রমোশন", "/promotions", "promo"],
    ["আমন্ত্রণ", "/invite-friends", "invite", "+৳508"], ["পুরস্কার", "/rewards", "reward"],
    ["সদস্য", "/member", "member"],
  ];
  return <div className="bottom-nav">{items.map(([label, to, icon, badge]) => {
    const active = to === "/" ? route === "/" : route.startsWith(to);
    return <button className={active ? "active" : ""} key={to} onClick={() => {
      if ((to === "/member" || to === "/rewards") && !user) openAuth("login"); else go(to);
    }}><span className="bottom-icon"><Icon name={icon} size={26} />{badge && <em>{badge}</em>}</span><span>{label}</span></button>;
  })}</div>;
}

function SectionTitle({ title, total, action }) {
  return <div className="section-title"><div><h2>{title}</h2><i></i>{total !== undefined && <span><b>{total}</b><small>Total</small></span>}</div>{action && <button onClick={action}>See All</button>}</div>;
}

function GameCard({ game, launch, large = false }) {
  const toggleFavorite = (event) => {
    event.stopPropagation();
    const saved = JSON.parse(localStorage.getItem("dream88_favorites") || "[]");
    const next = saved.includes(game.id) ? saved.filter((id) => id !== game.id) : [...saved, game.id];
    localStorage.setItem("dream88_favorites", JSON.stringify(next));
    event.currentTarget.textContent = next.includes(game.id) ? "♥" : "♡";
  };
  return <button className={`game-card ${large ? "large" : ""}`} onClick={() => launch(game)} title={game.name}>
    <div className="game-poster"><img src={game.image} alt={game.name} loading="lazy" onError={(event) => { event.currentTarget.src = `${ASSET}/img/slot-menu-icon/jili-vendor.png`; }} /><span className="favorite" onClick={toggleFavorite}>{JSON.parse(localStorage.getItem("dream88_favorites") || "[]").includes(game.id) ? "♥" : "♡"}</span>{game.provider && <img className="provider-mark" src={`${ASSET}/TCG_PROD_IMAGES/RNG_LIST_VENDOR/${game.provider}-WHITE.png`} alt="" onError={(event) => { event.currentTarget.style.display = "none"; }} />}</div>
    <span className="game-name">{game.name}</span>
  </button>;
}

function CategoryRail({ go, onSports }) {
  return <div className="category-rail">{CATEGORY_ITEMS.map(([label, image, category], index) => <button className={index === 0 ? "selected" : ""} key={category} onClick={() => category === "Sports" ? onSports() : go(`/game-list?category=${encodeURIComponent(category)}`)}><img src={image} alt={label} /><span>{label}</span></button>)}</div>;
}

function ProviderGrid({ providers, go, category, compact = false }) {
  return <div className={`provider-grid ${compact ? "compact" : ""}`}>{providers.map((provider) => <button key={provider.name} onClick={() => go(`/game-list?category=${category}&provider=${provider.code}`)}><img src={provider.image} alt={provider.name} /></button>)}</div>;
}

function Jackpot({ games, launch }) {
  const total = "108,088,452.83";
  return <div className="jackpot"><img className="plane" src={`${ASSET}/jackpot-plane.png`} alt="" /><img className="jackpot-title" src={`${ASSET}/jackpot-title.png`} alt="Jackpot" /><div className="jackpot-digits">{total.split("").map((char, index) => <span className={char === "," || char === "." ? "separator" : ""} key={`${char}-${index}`}>{char}</span>)}</div><div className="jackpot-games">{games.slice(0, 8).map((game) => <GameCard game={game} launch={launch} key={game.id} />)}</div></div>;
}

function HomePage({ go, home, games, hotGames, launch, launchSports }) {
  const slides = home?.hero_slides?.length ? home.hero_slides.map((item) => item.image_url) : HERO_FALLBACK;
  const [slide, setSlide] = useState(0);
  useEffect(() => { const id = setInterval(() => setSlide((value) => (value + 1) % slides.length), 4500); return () => clearInterval(id); }, [slides.length]);
  const notice = home?.notices?.map((item) => item.message).join("  •  ") || "4/28 - Welcome to Dream88 - আজকে থেকে আমাদের সাইটের সকল লেনদেন আগের মতো চালু আছে। কোন ইউজার এর ডিপোজিট করতে সমস্যা হলে লাইভ চ্যাট এর মাধ্যমে ডিপোজিট করবেন।";
  const byProvider = (provider) => games.filter((game) => game.provider.includes(provider));
  const byCategory = (category) => games.filter((game) => String(game.category).toLowerCase().includes(category.toLowerCase()));
  const jili = byProvider("JL").length ? byProvider("JL") : FALLBACK_GAMES.filter((game) => game.provider === "JL");
  const pg = byProvider("PG").length ? byProvider("PG") : FALLBACK_GAMES.filter((game) => game.provider === "PG");
  const poker = byCategory("poker").length ? byCategory("poker") : jili.slice(2, 14).map((game) => ({ ...game, category: "Poker" }));
  const fish = byCategory("fish").length ? byCategory("fish") : FALLBACK_GAMES.slice(8, 24).map((game) => ({ ...game, category: "Fish" }));
  const hot = hotGames.length ? hotGames : FALLBACK_GAMES;
  return <>
    <main className="site-main home-page">
      <section className="hero"><div className="hero-track" style={{ transform: `translateX(-${slide * 100}%)` }}>{slides.map((image, index) => <img src={image} alt={`Banner ${index + 1}`} key={image} />)}</div><div className="hero-dots">{slides.map((_, index) => <button className={index === slide ? "active" : ""} onClick={() => setSlide(index)} key={index} />)}</div></section>
      <div className="notice"><span>🔥</span><div><p>{notice}</p><p aria-hidden="true">{notice}</p></div></div>
      <CategoryRail go={go} onSports={launchSports} />
      <section className="content-section sports-section"><SectionTitle title="Sports" total={1} /><button className="sports-banner" onClick={launchSports}><img src={`${ASSET}/assets/img/9wickets.jpg`} alt="9Wickets" /><span className="favorite"><Icon name="heart" /></span></button></section>
      <Jackpot games={hot} launch={launch} />
      <section className="content-section"><SectionTitle title="🔥 Hot Games" total={hot.length || 52} action={() => go("/game-list?category=Hot")} /><div className="game-strip">{hot.slice(0, 12).map((game) => <GameCard game={game} launch={launch} key={game.id} />)}</div></section>
      <section className="content-section"><SectionTitle title="Live Casino" total={351} action={() => go("/game-list?category=Live")} /><ProviderGrid providers={LIVE_PROVIDERS} go={go} category="Live" /></section>
      <section className="content-section"><SectionTitle title="Slots" total={114} action={() => go("/game-list?category=Slots")} /><ProviderGrid providers={SLOT_PROVIDERS} go={go} category="Slots" /></section>
      <section className="content-section"><SectionTitle title="🔥 JILI Slots" total={190} action={() => go("/game-list?category=Slots&provider=JL")} /><div className="game-strip">{jili.slice(0, 12).map((game) => <GameCard game={game} launch={launch} key={game.id} />)}</div></section>
      <section className="content-section"><SectionTitle title="🔥 PG Slots" total={149} action={() => go("/game-list?category=Slots&provider=PG")} /><div className="game-strip">{pg.slice(0, 12).map((game) => <GameCard game={game} launch={launch} key={game.id} />)}</div></section>
      <section className="content-section"><SectionTitle title="Poker" total={59} action={() => go("/game-list?category=Poker")} /><div className="provider-tabs">{SLOT_PROVIDERS.slice(0, 5).map((provider) => <button key={provider.name}><img src={provider.image} alt="" /><span>{provider.name}</span></button>)}</div><div className="game-grid home-grid">{poker.slice(0, 12).map((game) => <GameCard large game={game} launch={launch} key={game.id} />)}</div><div className="count-line">{Math.min(12, poker.length)} / 59 Games</div></section>
      <section className="content-section"><SectionTitle title="Fish" total={16} action={() => go("/game-list?category=Fish")} /><div className="game-grid home-grid">{fish.slice(0, 16).map((game) => <GameCard large game={game} launch={launch} key={game.id} />)}</div><div className="count-line">16 / 16 Games</div></section>
      <section className="download-app"><h2>DOWNLOAD APP</h2><p>Download and install the APP for a smoother gaming experience.</p><div><button>🤖 অ্যান্ড্রয়েড অ্যাপ</button><button>● আইওএস অ্যাপ</button></div></section>
    </main>
    <Footer go={go} />
  </>;
}

function Footer({ go }) {
  return <footer className="footer"><div className="footer-top"><a href="https://ag.dream88.live/register" target="_blank" rel="noreferrer">AFFILIATE</a><a href="https://t.me/dream88support" target="_blank" rel="noreferrer"><Icon name="chat" /> Live Chat</a></div><h3>PAYMENT METHOD</h3><img className="payments" src={`${ASSET}/assets/payment-img.8e4ddc9b-BZa1RCos.png`} alt="Payment methods" /><h3>Game Center</h3><div className="footer-links">{["Slots", "Live Casino", "Sports", "E-sports", "Poker", "Fish", "Lottery"].map((label) => <button onClick={() => go(`/game-list?category=${encodeURIComponent(label === "Live Casino" ? "Live" : label)}`)} key={label}>{label}</button>)}</div><div className="legal"><Logo compact /><p>Dream88 website is operated by company, under license number GLH-OCCHKTW07080120 issued to it and regulated by Gaming Services Provider N.V., authorized by the Government of Curaçao under license number 365JAZ.</p><div className="socials"><a href="https://www.youtube.com/@dream88official">▶</a><a href="https://t.me/dream88official">➤</a><a href="https://whatsapp.com/channel/0029VbCNdy34tRrodWWRQk0U">☏</a><b>18+</b></div></div><div className="vendor-footer">{SLOT_PROVIDERS.map((provider) => <img key={provider.name} src={`${ASSET}/TCG_PROD_IMAGES/RNG_LIST_VENDOR/${provider.code}-COLOR.png`} alt={provider.name} onError={(event) => { event.currentTarget.style.display = "none"; }} />)}</div></footer>;
}

function AuthPage({ mode, go, onSuccess, notify }) {
  const register = mode === "register";
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ username: "", email: "", phone: "", password: "", confirm: "", referral_code: new URLSearchParams(window.location.search).get("ref") || "" });
  const set = (key) => (event) => setForm((value) => ({ ...value, [key]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    if (register && form.password !== form.confirm) return notify("পাসওয়ার্ড মিলছে না", "error");
    setBusy(true);
    try {
      const body = register ? { username: form.username, email: form.email, phone: form.phone, password: form.password, referral_code: form.referral_code } : { username: form.username, password: form.password };
      const result = unwrap(await api(`/api/auth/${register ? "register" : "login"}`, { method: "POST", body: JSON.stringify(body) }));
      localStorage.setItem("dream88_access", result.access_token);
      localStorage.setItem("dream88_refresh", result.refresh_token);
      onSuccess(result.user);
      notify(register ? "রেজিস্ট্রেশন সফল হয়েছে" : "লগইন সফল হয়েছে");
      go("/");
    } catch (error) { notify(error.message, "error"); } finally { setBusy(false); }
  };
  return <main className="auth-page"><button className="auth-back" onClick={() => go("/")}><Icon name="back" size={44} /></button><div className="auth-card"><Logo /><h1>{register ? "রেজিস্টার" : "লগইন"}</h1><p>{register ? "আগেই কি একটি অ্যাকাউন্ট আছে??" : "এখনও কি অ্যাকাউন্ট নেই?"} <button onClick={() => go(register ? "/login" : "/register")}>{register ? "লগইন" : "রেজিস্টার"}</button></p><form onSubmit={submit}>
    <label className="auth-input"><Icon name="member" size={17} /><input value={form.username} onChange={set("username")} placeholder="ব্যবহারকারীর নাম" required /></label>
    {register && <><label className="auth-input"><span>✉</span><input type="email" value={form.email} onChange={set("email")} placeholder="ইমেইল" required /></label><label className="auth-input"><span>☎</span><input value={form.phone} onChange={set("phone")} placeholder="ফোন নম্বর (ঐচ্ছিক)" /></label><label className="auth-input"><span>⌁</span><input value={form.referral_code} onChange={set("referral_code")} placeholder="রেফারেল কোড" required /></label></>}
    <label className="auth-input"><span>♙</span><input type={show ? "text" : "password"} value={form.password} onChange={set("password")} placeholder="পাসওয়ার্ড" required minLength={8} /><button type="button" onClick={() => setShow(!show)} aria-label="Toggle password"><Icon name="eye" size={16} /></button></label>
    {register && <label className="auth-input"><span>♙</span><input type={show ? "text" : "password"} value={form.confirm} onChange={set("confirm")} placeholder="কনফার্ম পাসওয়ার্ড" required /></label>}
    {register ? <div className="checks"><label><input type="checkbox" defaultChecked required /><span>✓</span><small>আমি ১৮ বছরের বেশি এবং সাইটে প্রকাশিত শর্তাবলী, গোপনীয়তা নীতি ও বেটিং নিয়ম পড়েছি এবং গ্রহণ করেছি।</small></label><label><input type="checkbox" defaultChecked /><span>✓</span><small>আমি বিশেষ অফার, ফ্রি বেট এবং অন্যান্য প্রোমোশনের বিবরণ পেতে চাই।</small></label></div> : <div className="remember"><label><input type="checkbox" /> মনে রাখুন</label><button type="button">পাসওয়ার্ড ভুলে গেছেন?</button></div>}
    <button className="primary wide" disabled={busy}>{busy ? "অনুগ্রহ করে অপেক্ষা করুন..." : register ? "রেজিস্টার" : "লগ ইন"}</button>
  </form>{!register && <div className="social-login"><span>অথবা সংযুক্ত হন</span><div><b>f</b><b className="google">G</b></div></div>}</div></main>;
}

function CompactPageHead({ title, go }) {
  return <div className="compact-head"><button onClick={() => go(-1)}><Icon name="back" size={38} /></button><h1>{title}</h1><span></span></div>;
}

function GameListPage({ route, go, games, launch }) {
  const params = new URLSearchParams(route.split("?")[1] || "");
  const category = params.get("category") || "Slots";
  const initialProvider = params.get("provider") || "";
  const [provider, setProvider] = useState(initialProvider);
  const [search, setSearch] = useState("");
  const [visible, setVisible] = useState(24);
  useEffect(() => { setProvider(initialProvider); setVisible(24); }, [route, initialProvider]);
  let pool = games.length ? games : FALLBACK_GAMES;
  const lower = category.toLowerCase();
  if (lower === "jili") pool = pool.filter((game) => game.provider.includes("JL"));
  else if (lower === "pg") pool = pool.filter((game) => game.provider.includes("PG"));
  else if (lower !== "hot" && lower !== "slots") {
    const categoryMatches = pool.filter((game) => String(game.category).toLowerCase().includes(lower));
    if (categoryMatches.length) pool = categoryMatches;
  }
  if (provider) pool = pool.filter((game) => game.provider.includes(provider.toUpperCase()));
  if (search) pool = pool.filter((game) => game.name.toLowerCase().includes(search.toLowerCase()));
  if (!pool.length) pool = FALLBACK_GAMES;
  const providers = lower === "live" ? LIVE_PROVIDERS : SLOT_PROVIDERS;
  return <main className="catalog-page site-main"><CompactPageHead title={category} go={() => window.history.length > 1 ? window.history.back() : go("/")} /><div className="catalog-body"><div className="catalog-title"><SectionTitle title={category} total={pool.length || 114} /><label className="search-box"><Icon name="search" /><input placeholder="Search games" value={search} onChange={(event) => setSearch(event.target.value)} /></label></div><div className="provider-rail"><button className={!provider ? "active" : ""} onClick={() => setProvider("")}><span>ALL</span></button>{providers.map((item) => <button className={provider === item.code ? "active" : ""} onClick={() => setProvider(item.code)} key={item.code}><img src={item.image.replace("-vendor", "")} alt={item.name} onError={(event) => { event.currentTarget.src = item.image; }} /><span>{item.name}</span></button>)}</div><div className="game-grid catalog-grid">{pool.slice(0, visible).map((game, index) => <GameCard large game={game} launch={launch} key={`${game.id}-${index}`} />)}</div>{visible < pool.length && <button className="show-more" onClick={() => setVisible((value) => value + 24)}>Show More</button>}</div></main>;
}

function PromotionsPage({ go, bonuses }) {
  const [open, setOpen] = useState("");
  const offers = PROMO_FALLBACK.map((promo, index) => ({ ...promo, bonus: bonuses[index] }));
  return <><main className="site-main promotions-page"><div className="promo-grid">{offers.map((offer) => <article className="promo-card" key={offer.id}><img src={offer.image_url} alt={offer.label} /><button onClick={() => setOpen(open === offer.id ? "" : offer.id)}><strong>{offer.label}</strong><span className={open === offer.id ? "up" : ""}>▼</span></button>{open === offer.id && <div className="promo-detail"><h3>{offer.bonus?.name || offer.label}</h3><p>{offer.bonus?.description || "Dream88 সদস্যদের জন্য সীমিত সময়ের বিশেষ অফার। বোনাসের শর্ত পূরণ করে পুরস্কার উপভোগ করুন।"}</p>{offer.bonus && <div><span>বোনাস</span><b>{offer.bonus.percentage ? `${offer.bonus.percentage}%` : bnMoney(offer.bonus.amount)}</b></div>}<button className="primary" onClick={() => go("/deposit")}>এখনই ডিপোজিট করুন</button></div>}</article>)}</div></main><Footer go={go} /></>;
}

function InvitePage({ user, go, bonusData, notify }) {
  const code = user?.referral_code || "";
  const link = `${window.location.origin}/register?ref=${code || "YOURCODE"}`;
  const copy = () => navigator.clipboard.writeText(link).then(() => notify("রেফারেল লিংক কপি হয়েছে"));
  const earned = bonusData?.summary?.total_bonus_amount || 0;
  return <main className="referral-page site-main light-page"><CompactPageHead title="Refer and Earn" go={() => go("/")} /><div className="ref-tabs"><button className="active">Overview</button><button>Rewards</button><button>Incomes</button><button>Records</button><button>ValidReferrals</button><button>InvalidReferrals</button></div><section className="share-card"><h2>বন্ধুদের সাথে শেয়ার করুন</h2><div className="share-title"><span>বন্ধুদের সাথে শেয়ার করুন</span><div><b>●</b><b>◉</b><b>➤</b><b>▣</b></div></div><div className="copy-row"><span>🔗 {link}</span><button onClick={copy}>কপি</button></div></section><div className="ref-stats"><div><span>আজকের আয়</span><b>{bnMoney(earned)}</b></div><div><span>গত কালের আয়</span><b>৳ 0</b></div><div><span>রেজিস্টার</span><b>0</b></div><div><span>বৈধ রেফারেল</span><b>0</b></div></div><img className="refer-banner" src={PROMO_FALLBACK[5].image_url} alt="Referral bonus" /><section className="ref-rewards"><h2>এজেন্ট সুপার কমিশন</h2><div className="reward-cards">{[["আমন্ত্রণ পুরস্কার", 0], ["অর্জনের পুরস্কার", 0], ["জমা রিবেট", earned], ["বেটিং রিবেট", 0]].map(([label, amount]) => <article key={label}><span>{label}</span><b>{bnMoney(amount)}</b><small>323232 claimed</small></article>)}</div><h3>কে পুরস্কার পেয়েছে</h3><div className="winner-list">{["01********5", "md*****1", "ta***2", "so*****0"].concat(["01********5", "md*****1", "ta***2", "so*****0"]).map((name, index) => <div key={`${name}-${index}`}><span>{name}<small>Received</small></span><b>৳ 508.00</b></div>)}</div></section>{!user && <button className="login-cover" onClick={() => go("/login")}>আয় শুরু করতে লগইন করুন</button>}</main>;
}

function RewardsPage({ user, status, playSpin, go, spinning }) {
  const prizes = status?.prizes?.length ? status.prizes : [{ label: "৳10" }, { label: "৳50" }, { label: "৳100" }, { label: "Try Again" }, { label: "৳500" }, { label: "৳20" }, { label: "Gift" }, { label: "৳1000" }];
  return <main className="rewards-page site-main"><CompactPageHead title="Spin & Win" go={() => go("/")} /><div className="spin-stage"><h2>ভাগ্যের চাকা ঘুরান</h2><p>প্রতিটি স্পিনে জিতুন আকর্ষণীয় পুরস্কার</p><div className={`wheel-wrap ${spinning ? "spinning" : ""}`}><div className="wheel">{prizes.slice(0, 8).map((prize, index) => <span key={`${prize.label}-${index}`} style={{ transform: `rotate(${index * 45 + 22.5}deg) translateY(-128px)` }}>{prize.label}</span>)}</div><i></i><button onClick={playSpin} disabled={spinning}>SPIN</button></div><div className="spin-left">Available Spins <b>{status?.remaining_spins ?? user?.bonus_spins ?? 0}</b></div></div><section className="recent-wins"><h2>সাম্প্রতিক পুরস্কার</h2>{status?.recent_wins?.length ? status.recent_wins.map((item) => <div key={item.id}><span>🏆 {item.label}</span><small>{dateText(item.created_at)}</small></div>) : <p>এখনও কোনো পুরস্কার নেই। আপনার প্রথম স্পিনটি খেলুন!</p>}</section></main>;
}

function MemberPage({ user, wallet, go, logout }) {
  const entries = [
    ["Reward Center", "/reward", "reward"], ["Betting Record", "/betting-record", "record"],
    ["Profit & Loss", "/profitandloss", "record"], ["Deposit Record", "/deposit-history", "deposit"],
    ["Withdrawal Record", "/withdraw-history", "withdraw"], ["Account Record", "/account-record", "record"],
    ["My Account", "/my-account", "member"], ["Security Center", "/securityCenter", "shield"],
    ["Invite Friends", "/invite-friends", "invite"], ["Manual Rebate", "/cashback", "bonus"],
    ["Internal Message", "/webEmail", "promo"], ["Suggestion", "/suggestion", "record"],
    ["App Download", "/", "deposit"], ["Customer Service", "/support", "chat"],
    ["Help Center", "/support", "globe"],
  ];
  return <main className="account-page light-page"><CompactPageHead title="My Account" go={() => go("/")} /><section className="account-hero"><div className="account-medal">♕</div><div className="account-avatar"><Icon name="member" size={52} /></div><div className="account-name"><h2>{user?.username || "Dream88 Member"}</h2><span className="vip-tag">VIP{user?.vip?.level ?? user?.vip_level ?? 0}</span><p>Main Wallet <b>{bnMoney(wallet?.available)}</b> <button onClick={() => window.location.reload()}><Icon name="refresh" size={16} /></button></p></div><div className="account-pills"><button onClick={() => go("/deposit")}><Icon name="deposit" />Deposit</button><button onClick={() => go("/withdrawal")}><Icon name="withdraw" />Withdrawal</button><button onClick={() => go("/my-cards")}><span>▣</span>My Cards</button></div></section><h2 className="member-center-title">Member Center</h2><section className="account-menu-grid">{entries.map(([label, to, icon], index) => <button onClick={() => go(to)} key={`${to}-${label}`}><span className={`round-menu c${index % 6}`}><Icon name={icon} size={27} /></span><b>{label}</b>{label === "Internal Message" && <em>1</em>}</button>)}<button onClick={logout}><span className="round-menu c3"><Icon name="logout" size={27} /></span><b>Logout</b></button></section></main>;
}

function FundsPage({ type, user, wallet, go, notify, onComplete }) {
  const deposit = type === "deposit";
  const [methods, setMethods] = useState([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ method: "", amount: "", number: "", transaction: "", name: user?.full_name || "" });
  useEffect(() => { api("/api/payment/methods").then((r) => { const list = unwrap(r) || []; setMethods(list); if (list[0]) setForm((f) => ({ ...f, method: list[0].code })); }).catch(() => { const fallback = [{ code: "bkash", name: "bKash", type: "bkash", min_amount: 100, max_amount: 30000 }, { code: "nagad", name: "Nagad", type: "nagad", min_amount: 100, max_amount: 30000 }, { code: "rocket", name: "Rocket", type: "wallet", min_amount: 100, max_amount: 30000 }]; setMethods(fallback); setForm((f) => ({ ...f, method: fallback[0].code })); }); }, []);
  const selected = methods.find((method) => method.code === form.method);
  const submit = async (event) => {
    event.preventDefault(); setBusy(true);
    const body = deposit ? { payment_method_code: form.method, amount: Number(form.amount), sender_number: form.number, transaction_id: form.transaction } : { payment_method_code: form.method, amount: Number(form.amount), recipient_number: form.number, recipient_name: form.name };
    try { await api(`/api/wallet/${deposit ? "deposit" : "withdraw"}/request`, { method: "POST", body: JSON.stringify(body) }); notify(deposit ? "ডিপোজিট অনুরোধ জমা হয়েছে" : "উইথড্র অনুরোধ জমা হয়েছে"); setForm((f) => ({ ...f, amount: "", transaction: "" })); onComplete(); } catch (error) { notify(error.message, "error"); } finally { setBusy(false); }
  };
  if (!deposit) return <main className="wallet-page light-page"><CompactPageHead title="Withdrawal" go={() => go("/account")} /><div className="wallet-tab"><span>▱</span><b>E wallet</b></div><form className="withdraw-form" onSubmit={submit}><h3>Bound E wallet <small>({methods.length}/3)</small></h3><div className="empty-wallet"><span>▣</span><p>{methods.length ? `${methods.length} E-Wallet available` : "Empty E-Wallet"}</p><button type="button">＋</button></div><div className="withdraw-info"><p><span>Withdrawal time</span><b>00:00 - 23:59</b></p><p><span>Withdrawal limit</span><b>{selected ? `${bnMoney(selected.min_amount)} - ${bnMoney(selected.max_amount)}` : "৳ 100.00 - ৳ 30,000.00"}</b></p></div><div className="available-line"><span>Main Wallet</span><b>{bnMoney(wallet?.available)}</b></div><div className="available-line"><span>Available Amount</span><b>{bnMoney(wallet?.available)}</b></div><button className="recall" type="button" onClick={onComplete}>↻ Recall Balance</button><label><span>Withdrawal amount</span><input type="number" min={selected?.min_amount || 100} value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} placeholder="Please enter amount" required /></label><div className="withdraw-details"><select value={form.method} onChange={(e) => setForm((f) => ({ ...f, method: e.target.value }))} required><option value="">Select E wallet</option>{methods.map((method) => <option value={method.code} key={method.code}>{method.name}</option>)}</select><input value={form.number} onChange={(e) => setForm((f) => ({ ...f, number: e.target.value }))} placeholder="E-wallet number" required /><input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Account holder name" /></div><button className="wallet-submit" disabled={busy || !methods.length}>{busy ? "Processing..." : "Submit"}</button></form></main>;
  return <main className="deposit-page light-page"><CompactPageHead title="জমা" go={() => go("/account")} /><form className="deposit-form" onSubmit={submit}><div className="deposit-notice"><b>Deposit Channel</b><span>দ্রুত পেমেন্টের জন্য সঠিক চ্যানেল নির্বাচন করুন</span></div><div className="pay-tabs"><button type="button" className="active">DPay</button><button type="button">Auto Pay</button></div><h2>ব্যাংক নির্বাচন করুন*</h2><div className="deposit-methods">{methods.map((method) => <button type="button" className={form.method === method.code ? "active" : ""} onClick={() => setForm((f) => ({ ...f, method: method.code }))} key={method.code}><span className={`pay-logo ${String(method.name).toLowerCase().includes("nagad") ? "nagad" : "bkash"}`}>{String(method.name).toLowerCase().includes("nagad") ? "নগদ" : "b"}</span><b>{method.name}</b></button>)}{!methods.length && <div className="empty-method">কোনো পেমেন্ট পদ্ধতি পাওয়া যায়নি</div>}</div>{selected && <p className="method-note">Limit: {bnMoney(selected.min_amount)} – {bnMoney(selected.max_amount)}</p>}<h2>পরিমাণ*</h2><div className="deposit-chips">{[100, 200, 500, 1000, 2000, 5000, 8000, 10000, 20000, 25000].map((amount) => <button type="button" className={Number(form.amount) === amount ? "active" : ""} onClick={() => setForm((f) => ({ ...f, amount }))} key={amount}>{amount}</button>)}</div><label className="plain-input"><input type="number" min={selected?.min_amount || 100} max={selected?.max_amount || 30000} value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} placeholder="100 - 30000" required /></label><h2>প্রেরকের নম্বর*</h2><label className="plain-input"><input value={form.number} onChange={(e) => setForm((f) => ({ ...f, number: e.target.value }))} placeholder="01XXXXXXXXX" required /></label><h2>Transaction ID*</h2><label className="paste-input"><input value={form.transaction} onChange={(e) => setForm((f) => ({ ...f, transaction: e.target.value }))} placeholder="Transaction ID" required /><button type="button" onClick={async () => { try { const value = await navigator.clipboard.readText(); setForm((f) => ({ ...f, transaction: value })); } catch { notify("Clipboard access denied", "error"); } }}>Paste</button></label><button className="wallet-submit" disabled={busy || !methods.length}>{busy ? "Processing..." : "Submit"}</button></form></main>;
}

function RecordsPage({ kind, go, notify }) {
  const map = {
    transactions: ["লেনদেনের রেকর্ড", "/api/wallet/transactions?limit=100"],
    deposits: ["ডিপোজিট রেকর্ড", "/api/wallet/deposits"], withdrawals: ["উইথড্র রেকর্ড", "/api/wallet/withdrawals"],
    bets: ["বেট রেকর্ড", "/api/betting/history?limit=100"], bonuses: ["বোনাস রেকর্ড", "/api/bonus/turnover"],
    activity: ["লগইন ইতিহাস", "/api/auth/activity-logs?limit=100"],
  };
  const [title, endpoint] = map[kind] || map.transactions;
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api(endpoint).then((r) => { const data = unwrap(r); setRows(Array.isArray(data) ? data : data?.items || []); }).catch((e) => notify(e.message, "error")).finally(() => setLoading(false)); }, [endpoint, notify]);
  const amountOf = (row) => row.amount ?? row.net_amount ?? row.stake ?? row.bonus_amount ?? 0;
  const labelOf = (row) => row.description || row.type || row.bonus?.name || row.status || (row.success ? "Login Success" : "Login Failed") || title;
  return <main className="history-page light-page"><CompactPageHead title={title} go={() => go("/account")} /><div className="history-tabs"><button className="active">Today</button><button>Yesterday</button><button>7 days</button></div><section className="record-list light-records">{loading ? <div className="loader">Loading...</div> : rows.length ? rows.map((row, index) => <article key={row.id || index}><div className="record-icon"><Icon name={kind === "deposits" ? "deposit" : kind === "withdrawals" ? "withdraw" : "record"} /></div><div><b>{labelOf(row)}</b><span>{dateText(row.created_at || row.login_at || row.timestamp)}</span><small>{row.reference_id || row.transaction_id || row.ip_address || ""}</small></div><div className={Number(amountOf(row)) >= 0 ? "positive" : "negative"}><b>{kind === "activity" ? (row.success ? "Success" : "Failed") : bnMoney(amountOf(row))}</b><span>{row.status || "completed"}</span></div></article>) : <div className="empty-state simple-empty"><Icon name="record" size={55} /><h3>No record found</h3><p>Your records will appear here.</p></div>}</section></main>;
}

function ProfilePage({ user, go, notify, onUpdate }) {
  const [form, setForm] = useState({ full_name: user?.full_name || "", phone: user?.phone || "", country: user?.country || "BD" });
  const [busy, setBusy] = useState(false);
  const submit = async (event) => { event.preventDefault(); setBusy(true); try { const updated = unwrap(await api("/api/auth/profile", { method: "PATCH", body: JSON.stringify(form) })); onUpdate(updated); notify("প্রোফাইল আপডেট হয়েছে"); } catch (error) { notify(error.message, "error"); } finally { setBusy(false); } };
  return <main className="profile-page light-page"><CompactPageHead title="My Account" go={() => go("/account")} /><form className="profile-form exact-profile" onSubmit={submit}><label><span>Nickname</span><input value={form.full_name} onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))} placeholder="Please enter nickname" /></label><label><span>Email</span><input value={user?.email || ""} disabled /></label><label><span>Password</span><button type="button" className="field-action" onClick={() => go("/securityCenter")}>Change password <b>›</b></button></label><label><span>Phone</span><input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="Please enter phone number" /></label><label><span>Country</span><select value={form.country} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}><option value="BD">Bangladesh</option><option value="IN">India</option><option value="US">United States</option></select></label><div className="privacy-panel"><span>◆</span><div><h3>We care about your privacy</h3><p>All the user data are encrypted and securely stored.</p></div></div><button className="wallet-submit" disabled={busy}>{busy ? "Updating..." : "Submit"}</button></form></main>;
}

function SecurityPage({ go, notify }) {
  const [form, setForm] = useState({ old_password: "", new_password: "", confirm: "" });
  const submit = async (event) => { event.preventDefault(); if (form.new_password !== form.confirm) return notify("নতুন পাসওয়ার্ড মিলছে না", "error"); try { await api("/api/auth/change-password", { method: "POST", body: JSON.stringify({ old_password: form.old_password, new_password: form.new_password }) }); notify("পাসওয়ার্ড পরিবর্তন হয়েছে"); setForm({ old_password: "", new_password: "", confirm: "" }); } catch (error) { notify(error.message, "error"); } };
  return <main className="profile-page site-main"><CompactPageHead title="সিকিউরিটি" go={() => go("/member")} /><form className="profile-form security-form" onSubmit={submit}><div className="security-mark"><Icon name="shield" size={50} /><h2>পাসওয়ার্ড পরিবর্তন</h2><p>আপনার অ্যাকাউন্ট সুরক্ষিত রাখতে শক্তিশালী পাসওয়ার্ড ব্যবহার করুন।</p></div><label><span>বর্তমান পাসওয়ার্ড</span><input type="password" value={form.old_password} onChange={(e) => setForm((f) => ({ ...f, old_password: e.target.value }))} required /></label><label><span>নতুন পাসওয়ার্ড</span><input type="password" minLength={8} value={form.new_password} onChange={(e) => setForm((f) => ({ ...f, new_password: e.target.value }))} required /></label><label><span>নতুন পাসওয়ার্ড নিশ্চিত করুন</span><input type="password" value={form.confirm} onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))} required /></label><button className="primary wide">পাসওয়ার্ড আপডেট করুন</button></form></main>;
}

function BettingRecordPage({ go, notify }) {
  const [rows, setRows] = useState([]);
  const [category, setCategory] = useState("Slot");
  const [loading, setLoading] = useState(true);
  useEffect(() => { api("/api/betting/history?limit=100").then((r) => { const data = unwrap(r); setRows(Array.isArray(data) ? data : data?.items || []); }).catch((e) => notify(e.message, "error")).finally(() => setLoading(false)); }, [notify]);
  const filtered = rows.filter((row) => !row.category || String(row.category).toLowerCase().includes(category.toLowerCase()));
  const betTotal = filtered.reduce((sum, row) => sum + Number(row.stake || row.amount || 0), 0);
  const winTotal = filtered.reduce((sum, row) => sum + Number(row.win_amount || row.payout || 0), 0);
  return <main className="bet-record-page light-page"><CompactPageHead title="Betting Record" go={() => go("/account")} /><button className="exclusion-button">Exclusion turnover list</button><div className="bet-categories">{["Slot", "EGame", "Live", "Fish", "Poker", "Sports"].map((item) => <button className={category === item ? "active" : ""} onClick={() => setCategory(item)} key={item}>{item}</button>)}</div><div className="bet-search"><label><input type="date" /><span>—</span><input type="date" /></label><select><option>All</option><option>Settled</option><option>Open</option></select><button><Icon name="search" /></button></div><section className="bet-results">{loading ? <div className="loader">Loading...</div> : filtered.length ? filtered.map((row, index) => <article key={row.id || index}><div><b>{row.game_name || row.event_name || category}</b><span>{dateText(row.created_at)}</span></div><div><b>{bnMoney(row.stake || row.amount)}</b><span>{row.status || "settled"}</span></div></article>) : <div className="empty-state simple-empty"><Icon name="record" size={64} /><h3>No betting records</h3></div>}</section><div className="bet-summary"><div><span>Bet amount</span><b>{bnMoney(betTotal)}</b></div><div><span>Valid bet</span><b>{bnMoney(betTotal)}</b></div><div><span>Winnings</span><b>{bnMoney(winTotal)}</b></div><div><span>Profit and loss</span><b className={winTotal - betTotal >= 0 ? "positive" : "negative"}>{bnMoney(winTotal - betTotal)}</b></div></div></main>;
}

function ProfitLossPage({ go, notify }) {
  const [data, setData] = useState({});
  useEffect(() => { api("/api/betting/profit-loss").then((r) => setData(unwrap(r) || {})).catch((e) => notify(e.message, "error")); }, [notify]);
  const total = Number(data.profit_loss ?? data.net_profit ?? data.total ?? 0);
  const categories = data.categories || {};
  return <main className="profit-page light-page"><CompactPageHead title="Profit & Loss" go={() => go("/account")} /><div className="history-tabs"><button className="active">Today</button><button>Yesterday</button><button>7 days</button></div><section className="profit-total"><div><span>All</span><b>Total P&amp;L</b></div><strong className={total >= 0 ? "positive" : "negative"}>{bnMoney(total)}</strong><div className="profit-metrics">{[["Deposit", data.deposit], ["Bonus", data.bonus], ["Income", data.income], ["Withdrawal", data.withdrawal], ["Rebate", data.rebate], ["Expenses", data.expenses]].map(([label, value]) => <p key={label}><span>{label}</span><b>{bnMoney(value)}</b></p>)}</div></section>{["Slot", "Live", "Fish", "Poker", "Sports", "Lottery"].map((name) => { const row = categories[name.toLowerCase()] || {}; return <section className="profit-card" key={name}><h3>{name}<b>{bnMoney(row.profit_loss || 0)}</b></h3><div>{[["Betting", row.betting], ["Valid bet", row.valid_bet], ["Win amount", row.win_amount], ["Rebate", row.rebate], ["Bonus", row.bonus]].map(([label, value]) => <p key={label}><span>{label}</span><b>{bnMoney(value)}</b></p>)}</div></section>; })}</main>;
}

function RewardCenterPage({ user, wallet, go, bonusData }) {
  const features = [["Bonus", "/bonus", "🎁"], ["Rescue Fund", "/rescue-fund", "🛟"], ["Invite Friends", "/invite-friends", "💰"], ["TEMU Tic", "/rewards", "🎡"]];
  return <main className="reward-center-page light-page"><CompactPageHead title="Reward Center" go={() => go("/account")} /><section className="reward-profile"><div className="account-avatar"><Icon name="member" size={46} /></div><div><h2>{user?.username || "Dream88 Member"} <span className="vip-tag">VIP{user?.vip?.level ?? 0}</span></h2><p>Balance <b>{bnMoney(wallet?.available)}</b></p></div></section><h2 className="section-light-title">Benefits <small>0/2</small></h2><div className="benefit-grid">{features.map(([label, to, icon]) => <button onClick={() => go(to)} key={to}><span>{icon}</span><b>{label}</b><small>{label === "Bonus" ? bnMoney(bonusData?.summary?.total_bonus_amount) : "View details"}</small></button>)}</div></main>;
}

function BonusPage({ wallet, bonuses, go }) {
  return <main className="bonus-page light-page"><CompactPageHead title="Bonus" go={() => go("/reward")} /><section className="bonus-balance"><div className="account-avatar"><Icon name="member" size={42} /></div><div><span>Bonus balance</span><b>{bnMoney(wallet?.bonus_balance)}</b></div></section><div className="bonus-list">{bonuses.length ? bonuses.map((bonus, index) => <article key={bonus.id || index}><span>🎁</span><div><h3>{bonus.name || "Member Bonus"}</h3><p>{bonus.description || "Complete the requirements to receive your reward."}</p></div><b>{bonus.percentage ? `${bonus.percentage}%` : bnMoney(bonus.amount)}</b></article>) : <div className="empty-state simple-empty"><span>🎁</span><h3>No bonus available</h3></div>}</div></main>;
}

function CashbackPage({ go, bonusData }) {
  const total = Number(bonusData?.summary?.total_bonus_amount || 0);
  return <main className="cashback-page light-page"><CompactPageHead title="Cashback" go={() => go("/account")} /><section className="cashback-card"><label>Date<input type="date" defaultValue={new Date().toISOString().slice(0, 10)} /></label>{["Slot", "Live", "Fish", "Poker", "Sports", "Lottery"].map((name) => <p key={name}><span>{name}</span><b>0.0000</b></p>)}<div className="cashback-total"><span>Total</span><b>{total.toFixed(4)}</b></div><button className="wallet-submit" disabled={!total}>Claim</button><small>Reminder: Cashback data is calculated based on GMT+8.</small></section></main>;
}

function RescueFundPage({ go }) {
  const tiers = [[300, "5%"], [3000, "6%"], [30000, "7%"], [100000, "8%"], [300000, "9%"], [1000000, "10%"], [5000000, "19%"], [10000000, "39%"]];
  return <main className="rescue-page light-page"><CompactPageHead title="Rescue Fund" go={() => go("/reward")} /><div className="rescue-balance"><span>Amount available</span><b>৳ 0.00</b></div><div className="rescue-table"><div className="rescue-head"><b>Product</b><b>Net loss</b><b>Amount available</b></div>{["Fish", "Slot"].map((product) => <section key={product}><h3>{product}</h3>{tiers.map(([loss, percent]) => <p key={loss}><span>{product}</span><span>≥ {bnMoney(loss)}</span><b>{percent}</b></p>)}</section>)}</div></main>;
}

function CardsPage({ go }) {
  return <main className="cards-page light-page"><CompactPageHead title="My Cards" go={() => go("/account")} /><h3>• E-wallet added: 0</h3><div className="empty-wallet cards-empty"><span>▣</span><p>No wallets added yet</p><button type="button">＋</button></div><button className="bind-wallet">＋ Bind E-wallet</button></main>;
}

function OpenBetsPage({ go, notify }) {
  const [rows, setRows] = useState([]);
  useEffect(() => { api("/api/sports/current-bets").then((r) => { const data = unwrap(r); setRows(Array.isArray(data) ? data : data?.items || []); }).catch((e) => notify(e.message, "error")); }, [notify]);
  return <main className="openbets-page light-page"><CompactPageHead title="Open Bets" go={() => go("/account")} /><section>{rows.length ? rows.map((row, index) => <article key={row.id || index}><b>{row.event_name || row.game_name || "Open Bet"}</b><span>{bnMoney(row.amount || row.stake)}</span></article>) : <div className="empty-state simple-empty"><Icon name="record" size={66} /><h3>No open bets found</h3><p>Your unsettled sports bets will appear here.</p></div>}</section></main>;
}

function SuggestionPage({ go, notify }) {
  const [issue, setIssue] = useState("Bug");
  const [content, setContent] = useState("");
  return <main className="suggestion-page light-page"><CompactPageHead title="Suggestion" go={() => go("/account")} /><form onSubmit={(event) => { event.preventDefault(); notify("Suggestion submitted successfully"); setContent(""); }}><label><span>Issue type</span><select value={issue} onChange={(e) => setIssue(e.target.value)}><option>Bug</option><option>Feedback</option><option>Other</option></select></label><label><span>Content</span><textarea maxLength={500} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Please enter content" required /><small>{content.length}/500</small></label><label className="upload-box"><span>Upload</span><input type="file" accept="image/*" /><b>＋ Upload image</b></label><div className="captcha-row"><img src="https://dummyimage.com/100x38/ffffff/000000&text=48769" alt="Verification code" /><input placeholder="Verification code" required /></div><button className="wallet-submit">Submit</button></form></main>;
}

function SupportPage({ go }) {
  return <main className="support-page light-page"><CompactPageHead title="Customer Service" go={() => go("/account")} /><section className="support-hero"><span>🎧</span><h2>How can we help?</h2><p>Our customer service team is available 24 hours a day.</p></section><div className="support-options"><a href="mailto:support@dream88.live"><span>✉</span><b>Email Support</b><small>support@dream88.live</small></a><a href="https://dream88.live" target="_blank" rel="noreferrer"><span>💬</span><b>Live Chat</b><small>Start a conversation</small></a><button onClick={() => go("/suggestion")}><span>📝</span><b>Suggestion</b><small>Send feedback</small></button></div></main>;
}

function VipPage({ go, notify }) {
  const [vip, setVip] = useState({});
  useEffect(() => { api("/api/vip/status").then((r) => setVip(unwrap(r) || {})).catch((e) => notify(e.message, "error")); }, [notify]);
  const level = vip.level ?? vip.current_level ?? 0;
  return <main className="vip-page light-page"><CompactPageHead title={`VIP${level}`} go={() => go("/account")} /><section className="vip-banner"><img src={`${ASSET}/assets/img/lv9.be016011.png`} alt="VIP Level" /><div><span>Current level</span><h2>VIP{level}</h2><button>Upgrade</button></div></section><h2>Level Up Requirements</h2><p className="vip-note">To level up, all conditions must be fulfilled</p><div className="vip-progress"><label><span>Deposit requirement</span><b>{bnMoney(vip.deposit_progress)} / {bnMoney(vip.deposit_required)}</b></label><i><span style={{ width: `${Math.min(100, Number(vip.deposit_percent || 0))}%` }} /></i><label><span>Valid bet requirement</span><b>{bnMoney(vip.turnover_progress)} / {bnMoney(vip.turnover_required)}</b></label><i><span style={{ width: `${Math.min(100, Number(vip.turnover_percent || 0))}%` }} /></i></div></main>;
}

function WebEmailPage({ go, notices = [] }) {
  const messages = notices.length ? notices : [{ title: "Dream88-এ স্বাগতম", content: "আপনার অ্যাকাউন্ট এবং ব্যক্তিগত তথ্য নিরাপদ রাখুন।", created_at: new Date() }, { title: "Platform Notice", content: "সকল বোনাস ও প্রোমোশনের শর্তাবলী পড়ুন।", created_at: new Date(Date.now() - 86400000) }];
  return <main className="mail-page light-page"><CompactPageHead title="Internal Message" go={() => go("/account")} /><div className="mail-tabs"><button className="active">Inbox</button><label><input type="checkbox" /> Select all</label></div><section className="mail-list">{messages.map((message, index) => <article key={message.id || index}><input type="checkbox" /><span>✉</span><div><small>Platform message · {dateText(message.created_at)}</small><h3>{message.title}</h3><p>{message.content || message.message}</p></div></article>)}</section></main>;
}

function SecurityCenterPage({ user, go, notify, logout }) {
  const [change, setChange] = useState(false);
  const [form, setForm] = useState({ old_password: "", new_password: "", confirm: "" });
  const submit = async (event) => { event.preventDefault(); if (form.new_password !== form.confirm) return notify("Passwords do not match", "error"); try { await api("/api/auth/change-password", { method: "POST", body: JSON.stringify({ old_password: form.old_password, new_password: form.new_password }) }); notify("Password changed successfully"); setChange(false); } catch (error) { notify(error.message, "error"); } };
  return <main className="security-center-page light-page"><CompactPageHead title="নিরাপত্তা কেন্দ্র" go={() => change ? setChange(false) : go("/account")} />{change ? <form className="change-password" onSubmit={submit}><h2>Change login password</h2><input type="password" placeholder="Current password" value={form.old_password} onChange={(e) => setForm((f) => ({ ...f, old_password: e.target.value }))} required /><input type="password" minLength={8} placeholder="New password" value={form.new_password} onChange={(e) => setForm((f) => ({ ...f, new_password: e.target.value }))} required /><input type="password" placeholder="Confirm new password" value={form.confirm} onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))} required /><button className="wallet-submit">Submit</button></form> : <><section className="security-score"><span>⚡</span><div><h2>High <b>100%</b></h2><p>Your account is protected</p></div></section><div className="last-login"><p><span>Last login IP</span><b>{user?.last_login_ip || "—"}</b></p><p><span>Last login time</span><b>{dateText(user?.last_login_at)}</b></p></div><div className="security-menu"><button onClick={() => go("/my-account")}><span>👤</span><b>Personal information</b><i>›</i></button><button onClick={() => go("/my-cards")}><span>▣</span><b>Bind E-wallet</b><i>›</i></button><button onClick={() => setChange(true)}><span>🔒</span><b>Change login password</b><i>›</i></button><button><span>🔐</span><b>Transaction password</b><i>›</i></button><button onClick={logout}><span>↪</span><b>Logout</b><i>›</i></button></div></>}</main>;
}

function TurnoverPage({ bonusData, go }) {
  const raw = bonusData?.items || bonusData?.turnovers || (Array.isArray(bonusData) ? bonusData : []);
  const [tab, setTab] = useState("Active");
  const rows = raw.filter((row) => tab === "Active" ? !["completed", "expired"].includes(String(row.status).toLowerCase()) : String(row.status).toLowerCase() === "completed");
  return <><main className="turnover-page site-main"><div className="turnover-tabs"><button className={tab === "Active" ? "active" : ""} onClick={() => setTab("Active")}>Active ({tab === "Active" ? rows.length : raw.length})</button><button className={tab === "Completed" ? "active" : ""} onClick={() => setTab("Completed")}>Completed ({tab === "Completed" ? rows.length : 0})</button></div>{rows.length ? <section className="turnover-list">{rows.map((row, index) => <article key={row.id || index}><b>{row.bonus_name || row.name || "Bonus turnover"}</b><span>{bnMoney(row.current_turnover)} / {bnMoney(row.required_turnover)}</span></article>)}</section> : <div className="turnover-empty"><Icon name="record" size={60} /><h2>No Turnover Data Found</h2></div>}</main><Footer go={go} /></>;
}

function FavoritesPage({ go, games, launch }) {
  const ids = JSON.parse(localStorage.getItem("dream88_favorites") || "[]");
  const favorites = games.filter((game) => ids.includes(game.id));
  return <main className="favorites-page light-page"><CompactPageHead title="Favorites" go={() => go("/")} />{favorites.length ? <div className="game-grid catalog-grid">{favorites.map((game) => <GameCard game={game} launch={launch} key={game.id} />)}</div> : <div className="empty-state simple-empty"><Icon name="heart" size={68} /><h3>No favorite games</h3><p>Tap the heart icon to save games here.</p><button className="primary" onClick={() => go("/game-list?category=Slots")}>Explore games</button></div>}</main>;
}

function GameOverlay({ gameUrl, close }) {
  if (!gameUrl) return null;
  return <div className="game-overlay"><div className="game-toolbar"><Logo compact /><button onClick={close}><Icon name="close" size={30} /> গেম বন্ধ করুন</button></div><iframe src={gameUrl} title="Dream88 Game" allow="fullscreen; autoplay" /></div>;
}

function RequireLogin({ user, children, go }) {
  if (user) return children;
  return <main className="login-required site-main"><Logo compact /><Icon name="member" size={64} /><h1>লগইন প্রয়োজন</h1><p>এই পেজটি দেখতে আপনার Dream88 অ্যাকাউন্টে লগইন করুন।</p><button className="primary" onClick={() => go("/login")}>লগইন করুন</button><button onClick={() => go("/register")}>নতুন অ্যাকাউন্ট তৈরি করুন</button></main>;
}

function App() {
  const [route, go] = useRoute();
  const path = route.split("?")[0];
  const [user, setUser] = useState(null);
  const [wallet, setWallet] = useState({ available: 0, bonus_balance: 0 });
  const [home, setHome] = useState(null);
  const [games, setGames] = useState([]);
  const [hotGames, setHotGames] = useState([]);
  const [bonuses, setBonuses] = useState([]);
  const [bonusData, setBonusData] = useState(null);
  const [spinStatus, setSpinStatus] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [gameUrl, setGameUrl] = useState("");
  const [toast, setToast] = useState(null);
  const notify = useCallback((text, type = "success") => setToast({ text, type, id: Date.now() }), []);
  const refreshWallet = useCallback(async () => {
    if (!token()) return;
    try { const value = unwrap(await api("/api/wallet/balance")); setWallet(value || {}); } catch (error) { if (/expired|unauthorized|token/i.test(error.message)) { localStorage.removeItem("dream88_access"); setUser(null); } }
  }, []);
  const loadUser = useCallback(async () => {
    if (!token()) return;
    try { const value = unwrap(await api("/api/auth/me")); setUser(value); setWallet(value.wallet || {}); } catch { localStorage.removeItem("dream88_access"); localStorage.removeItem("dream88_refresh"); }
  }, []);
  useEffect(() => { loadUser(); }, [loadUser]);
  useEffect(() => {
    api("/api/home-sections").then((r) => setHome(unwrap(r))).catch(() => {});
    api("/api/9w/games/hot?limit=80").then((r) => setHotGames((unwrap(r) || []).map(normalizeGame))).catch(() => {});
    api("/api/9w/games/all?limit=500").then((r) => setGames((unwrap(r) || []).map(normalizeGame))).catch(() => {});
  }, []);
  useEffect(() => {
    if (!user) return;
    api("/api/bonus/available").then((r) => setBonuses(unwrap(r) || [])).catch(() => {});
    api("/api/bonus/turnover").then((r) => setBonusData(unwrap(r))).catch(() => {});
    api("/api/bonus-spin/status").then((r) => setSpinStatus(unwrap(r))).catch(() => {});
  }, [user]);

  const logout = async () => {
    try { await api("/api/auth/logout", { method: "POST" }); } catch { /* local logout still succeeds */ }
    localStorage.removeItem("dream88_access"); localStorage.removeItem("dream88_refresh"); setUser(null); setWallet({ available: 0 }); notify("লগআউট হয়েছে"); go("/");
  };
  const openAuth = (mode) => go(`/${mode}`);
  const launch = async (game) => {
    if (!user) return go("/login");
    try { const result = unwrap(await api("/api/9w/launch", { method: "POST", body: JSON.stringify({ game_uid: game.game_uid, platform: window.innerWidth < 700 ? 2 : 1 }) })); if (result?.game_url) setGameUrl(result.game_url); else throw new Error("Game URL was not returned"); } catch (error) { notify(error.message, "error"); }
  };
  const launchSports = async () => {
    if (!user) return go("/login");
    try { const result = unwrap(await api("/api/sports/exchange", { method: "POST", body: JSON.stringify({ amount: 0, provider_code: "9w", platform: window.innerWidth < 700 ? 2 : 1 }) })); if (result?.game_url) setGameUrl(result.game_url); else throw new Error("Sportsbook URL was not returned"); } catch (error) { notify(error.message, "error"); }
  };
  const closeGame = async () => { setGameUrl(""); try { await api("/api/sports/collect", { method: "POST", body: "{}" }); } catch { /* casino games do not need collection */ } refreshWallet(); };
  const playSpin = async () => {
    if (!user) return go("/login");
    setSpinning(true);
    try { const result = unwrap(await api("/api/bonus-spin/play", { method: "POST", body: "{}" })); setTimeout(() => notify(`অভিনন্দন! ${result?.prize?.label || result?.label || "পুরস্কার"}`), 1600); const status = unwrap(await api("/api/bonus-spin/status")); setSpinStatus(status); refreshWallet(); } catch (error) { notify(error.message, "error"); } finally { setTimeout(() => setSpinning(false), 1800); }
  };
  let page;
  if (path === "/login" || path === "/register") page = <AuthPage mode={path.slice(1)} go={go} onSuccess={(value) => { setUser(value); setWallet(value.wallet || {}); setTimeout(refreshWallet, 0); }} notify={notify} />;
  else if (path === "/game-list") page = <GameListPage route={route} go={go} games={games} launch={launch} />;
  else if (path === "/promotions") page = <PromotionsPage go={go} bonuses={bonuses} />;
  else if (path === "/invite-friends") page = <InvitePage user={user} go={go} bonusData={bonusData} notify={notify} />;
  else if (path === "/rewards") page = <RewardsPage user={user} status={spinStatus} playSpin={playSpin} go={go} spinning={spinning} />;
  else if (path === "/reward") page = <RewardCenterPage user={user} wallet={wallet} go={go} bonusData={bonusData} />;
  else if (path === "/account" || path === "/member") page = <MemberPage user={user} wallet={wallet} go={go} logout={logout} />;
  else if (path === "/deposit") page = <FundsPage type="deposit" user={user} wallet={wallet} go={go} notify={notify} onComplete={refreshWallet} />;
  else if (path === "/withdrawal" || path === "/withdraw") page = <FundsPage type="withdraw" user={user} wallet={wallet} go={go} notify={notify} onComplete={refreshWallet} />;
  else if (path === "/transactions" || path === "/account-record") page = <RecordsPage kind="transactions" go={go} notify={notify} />;
  else if (path === "/bets") page = <RecordsPage kind="bets" go={go} notify={notify} />;
  else if (path === "/betting-record") page = <BettingRecordPage go={go} notify={notify} />;
  else if (path === "/bonuses") page = <RecordsPage kind="bonuses" go={go} notify={notify} />;
  else if (path === "/bonus") page = <BonusPage wallet={wallet} bonuses={bonuses} go={go} />;
  else if (path === "/deposit-history" || path === "/records/deposits") page = <RecordsPage kind="deposits" go={go} notify={notify} />;
  else if (path === "/withdraw-history" || path === "/records/withdrawals") page = <RecordsPage kind="withdrawals" go={go} notify={notify} />;
  else if (path === "/records/activity") page = <RecordsPage kind="activity" go={go} notify={notify} />;
  else if (path === "/profitandloss" || path === "/profit-loss") page = <ProfitLossPage go={go} notify={notify} />;
  else if (path === "/cashback") page = <CashbackPage go={go} bonusData={bonusData} />;
  else if (path === "/rescue-fund") page = <RescueFundPage go={go} />;
  else if (path === "/my-account" || path === "/profile") page = <ProfilePage user={user} go={go} notify={notify} onUpdate={setUser} />;
  else if (path === "/my-cards") page = <CardsPage go={go} />;
  else if (path === "/openbets") page = <OpenBetsPage go={go} notify={notify} />;
  else if (path === "/securityCenter") page = <SecurityCenterPage user={user} go={go} notify={notify} logout={logout} />;
  else if (path === "/security") page = <SecurityPage go={go} notify={notify} />;
  else if (path === "/suggestion") page = <SuggestionPage go={go} notify={notify} />;
  else if (path === "/support") page = <SupportPage go={go} />;
  else if (path === "/vip") page = <VipPage go={go} notify={notify} />;
  else if (path === "/webEmail") page = <WebEmailPage go={go} notices={home?.notices || []} />;
  else if (path === "/turnover") page = <TurnoverPage go={go} bonusData={bonusData} />;
  else if (path === "/favorites") page = <FavoritesPage go={go} games={games.length ? games : FALLBACK_GAMES} launch={launch} />;
  else page = <HomePage go={go} home={home} games={games} hotGames={hotGames} launch={launch} launchSports={launchSports} />;

  const authOnly = path === "/login" || path === "/register";
  const standaloneRoutes = ["/account", "/member", "/account-record", "/betting-record", "/bonus", "/cashback", "/deposit", "/deposit-history", "/favorites", "/game-list", "/invite-friends", "/my-account", "/my-cards", "/openbets", "/profitandloss", "/profit-loss", "/rescue-fund", "/reward", "/rewards", "/securityCenter", "/security", "/suggestion", "/support", "/vip", "/webEmail", "/withdrawal", "/withdraw", "/withdraw-history", "/transactions", "/bets", "/bonuses", "/profile", "/records/deposits", "/records/withdrawals", "/records/activity"];
  const standalone = standaloneRoutes.includes(path);
  return <div className={`dream-app ${standalone ? "standalone" : ""}`}>
    <style>{styles}</style>
    {!authOnly && !standalone && <Header user={user} go={go} openAuth={openAuth} logout={logout} wallet={wallet} onRefresh={refreshWallet} />}
    {page}
    {!authOnly && !standalone && <BottomNav route={route} go={go} user={user} openAuth={openAuth} />}
    <Toast toast={toast} clear={() => setToast(null)} />
    <GameOverlay gameUrl={gameUrl} close={closeGame} />
  </div>;
}

const styles = String.raw`
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Bengali:wght@400;500;600;700;800&display=swap');
:root{font-family:Inter,'Noto Sans Bengali',system-ui,sans-serif;color:#fff;background:#04001f;font-synthesis:none}*{box-sizing:border-box}html{background:#04001f;scroll-behavior:smooth}body{margin:0;min-width:320px;background:#04001f;color:#fff}button,input,select,textarea{font:inherit}button{border:0;cursor:pointer}button:disabled{cursor:not-allowed;opacity:.58}.dream-app{min-height:100vh;background:#04001f;padding-bottom:72px}.gift-strip{height:64px;background:#0b1737;position:relative;overflow:hidden}.gift-close{position:absolute;left:10px;top:17px;background:transparent;color:#e9edf7;z-index:2}.gift-art{height:64px;max-width:1000px;margin:auto;display:flex;align-items:center;justify-content:flex-end;gap:8px;font-size:11px;text-align:right;color:#fff}.gift-art>img:first-child{width:43px;height:40px;object-fit:contain}.gift-art .gift-button{width:105px;height:28px;object-fit:fill}.gift-art b{color:#ffd526}.top-nav{height:120px;background:#172442;position:sticky;top:0;z-index:50;box-shadow:0 2px 8px #0005}.nav-inner{height:100%;max-width:1460px;margin:auto;padding:0 32px;display:flex;align-items:center}.menu-btn,.logo-button{background:transparent;color:#fff;padding:0}.menu-btn{width:46px;text-align:left}.logo{display:block;width:min(360px,36vw);height:auto}.logo.compact{width:128px}.nav-actions{margin-left:auto;display:flex;align-items:center;gap:10px}.mini-action{height:34px;border-radius:8px;color:#fff;padding:0 15px;font-weight:700;box-shadow:inset 0 0 0 1px #ffffff26}.mini-action.green{background:linear-gradient(#1fc45c,#06923b)}.mini-action.blue{background:linear-gradient(#2da9fb,#1688db)}.register-top{position:relative}.register-top small{position:absolute;right:-8px;top:-15px;color:#ffb91d;text-shadow:0 1px 2px #000;font-size:13px}.language,.user-chip{background:transparent;color:#fff;display:flex;align-items:center;gap:7px}.language img{width:24px;height:16px;object-fit:cover}.user-chip{border:1px solid #ffffff38;border-radius:20px;padding:7px 11px}.balance-pill{background:#0b1531;border:1px solid #17a5f3;border-radius:18px;color:#ffc423;display:flex;gap:8px;align-items:center;padding:7px 12px}.site-main{width:min(100%,1000px);margin:0 auto;background:#04001f;min-height:420px}.home-page{padding-top:24px}.hero{width:100%;aspect-ratio:1432/604;overflow:hidden;position:relative;border-radius:7px;background:#08122e}.hero-track{height:100%;display:flex;transition:transform .55s ease}.hero-track img{min-width:100%;height:100%;object-fit:cover}.hero-dots{position:absolute;bottom:10px;left:0;right:0;display:flex;justify-content:center;gap:7px}.hero-dots button{width:8px;height:8px;border-radius:50%;padding:0;background:#ffffff8c}.hero-dots button.active{width:24px;border-radius:10px;background:#1da8ff}.notice{height:34px;background:#101b3b;display:flex;align-items:center;overflow:hidden;border-bottom:1px solid #23345a}.notice>span{padding:0 10px}.notice>div{white-space:nowrap;display:flex;gap:50px;animation:marquee 35s linear infinite;color:#f8c52e;font-size:12px}.notice p{margin:0}.category-rail{display:flex;gap:4px;overflow-x:auto;padding:18px 8px 9px;scrollbar-width:none}.category-rail::-webkit-scrollbar,.game-strip::-webkit-scrollbar,.provider-rail::-webkit-scrollbar{display:none}.category-rail button{min-width:80px;height:66px;border:1px solid #805c36;border-radius:14px;background:#171027;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;position:relative}.category-rail button.selected{background:linear-gradient(135deg,#123764,#0e182e);box-shadow:0 0 18px #148ae655}.category-rail button.selected:after{content:'';position:absolute;bottom:3px;width:18px;height:3px;background:#20aafc;border-radius:5px}.category-rail img{width:30px;height:29px;object-fit:contain}.category-rail span{font-size:12px;white-space:nowrap}.content-section{background:#050023;margin:0 8px 10px;padding:14px 10px;border-radius:5px}.section-title{display:flex;justify-content:space-between;align-items:center;margin-bottom:13px}.section-title>div{display:flex;align-items:center}.section-title h2{font-size:21px;margin:0;font-weight:800}.section-title i{display:block;width:3px;height:30px;background:#158fe6;transform:skew(-38deg);margin:0 15px}.section-title span{display:flex;flex-direction:column}.section-title span b{font-size:14px}.section-title small{font-size:9px;color:#c9cee0}.section-title>button,.show-more{background:linear-gradient(#1476b7,#0c416a);color:#fff;border-radius:20px;padding:6px 13px;font-size:12px;font-weight:800}.sports-banner{width:33.33%;min-width:320px;padding:0;background:#0c2133;border-radius:10px;overflow:hidden;position:relative}.sports-banner>img{width:100%;display:block}.favorite{position:absolute;top:6px;left:6px;text-shadow:0 1px 3px #000;color:#fff;z-index:2}.jackpot{height:270px;margin:0 8px 10px;background:#081e2b;border-radius:9px;position:relative;padding:138px 12px 10px;border:2px solid #064e56;box-shadow:inset 0 0 25px #0aa9a51f}.jackpot:before,.jackpot:after{content:'';position:absolute;top:-5px;width:160px;height:48px;background:url('${ASSET}/jackpot-top.png') center/contain no-repeat}.jackpot:before{left:-8px}.jackpot:after{right:-8px;transform:scaleX(-1)}.plane{position:absolute!important;left:10px;top:0;width:180px!important;height:130px!important;object-fit:contain}.jackpot-title{position:absolute;right:27px;top:31px;width:170px;height:auto}.jackpot-digits{position:absolute;left:30px;right:30px;top:99px;display:flex;justify-content:center;gap:5px}.jackpot-digits span{width:43px;height:32px;background:#fff;color:#17171c;border-radius:4px;display:grid;place-items:center;font-size:21px;font-weight:800;box-shadow:inset 0 -3px #c8ced9}.jackpot-digits .separator{background:transparent;color:#fff;width:13px;box-shadow:none}.jackpot-games,.game-strip{display:flex;gap:9px;overflow-x:auto;scrollbar-width:none}.jackpot-games .game-card{min-width:103px}.game-card{background:transparent;color:#fff;padding:0;min-width:105px;text-align:center;position:relative}.game-poster{aspect-ratio:400/540;border-radius:8px;overflow:hidden;position:relative;background:#122443}.game-poster>img:first-child{width:100%;height:100%;object-fit:cover;display:block}.game-card.large{min-width:0;width:100%}.game-card.large .game-poster{border-radius:9px}.provider-mark{position:absolute;left:4px;right:4px;bottom:5px;width:calc(100% - 8px);height:21px;object-fit:contain;filter:drop-shadow(0 1px 3px #000)}.game-name{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;margin-top:5px}.provider-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}.provider-grid button{padding:0;border-radius:8px;overflow:hidden;background:#0e1934;aspect-ratio:1/1}.provider-grid img{width:100%;height:100%;object-fit:cover;display:block}.game-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.home-grid .game-poster{aspect-ratio:400/540}.count-line{text-align:center;color:#9ba4bc;font-size:12px;margin-top:12px}.provider-tabs{display:flex;gap:7px;margin-bottom:14px;overflow:auto}.provider-tabs button{min-width:70px;background:linear-gradient(#113e70,#15325c);border-radius:8px;color:#fff;padding:5px}.provider-tabs img{width:50px;height:28px;object-fit:contain}.provider-tabs span{display:block;font-size:9px}.download-app{margin:0 8px 25px;border-radius:8px;padding:25px;text-align:center;background:linear-gradient(#111430e8,#111430e8),url('${ASSET}/app-bg.jpg') center/cover}.download-app h2{margin:0 0 8px}.download-app p{color:#bec5d8}.download-app div{display:flex;justify-content:center;gap:18px}.download-app button{border:0;border-radius:40px;color:#fff;padding:17px 40px;font-size:20px;font-weight:700;background:linear-gradient(110deg,#2e848c,#294ab9)}.download-app button+button{background:linear-gradient(110deg,#51467f,#492974)}.footer{background:#172442;padding:22px 16px 130px;border-top:1px solid #197198;color:#fff}.footer-top{display:grid;grid-template-columns:1fr 1fr;gap:14px}.footer-top a{display:flex;align-items:center;justify-content:center;height:50px;background:#071532;border:1px solid #0c5069;border-radius:13px;color:#ffe000;text-decoration:none;font-size:22px;font-weight:800}.footer h3{text-align:center;font-weight:500;margin:27px 0 12px}.payments{display:block;width:210px;height:auto;margin:auto}.footer-links{display:flex;gap:8px;flex-wrap:wrap}.footer-links button{background:transparent;border:1px solid #fff;border-radius:5px;padding:7px 14px;color:#fff}.legal{display:flex;align-items:center;gap:14px;margin:40px 0 26px}.legal p{font-size:11px;flex:1;color:#d4d8e4}.socials{display:flex;gap:8px;align-items:center}.socials a,.socials b{width:37px;height:37px;border-radius:50%;display:grid;place-items:center;color:#fff;text-decoration:none;background:#e50019}.socials a:nth-child(2){background:#19a9dd}.socials a:nth-child(3){background:#08c779}.socials b{background:#fff;color:#f33555;border:2px solid #f33555}.vendor-footer{border-top:1px solid #27506b;padding-top:22px;display:grid;grid-template-columns:repeat(6,1fr);gap:18px}.vendor-footer img{width:100%;height:35px;object-fit:contain}.bottom-nav{position:fixed;bottom:0;left:0;right:0;height:66px;z-index:100;background:#172442;border-top:1px solid #1a708f;display:flex;justify-content:space-around;align-items:end;padding:5px 5% 7px}.bottom-nav button{background:transparent;color:#ffd21d;display:flex;flex-direction:column;align-items:center;gap:0;font-weight:700;font-size:12px;min-width:72px}.bottom-icon{height:34px;position:relative}.bottom-icon em{position:absolute;left:24px;top:-7px;background:#33546b;color:#ffd21d;padding:1px 4px;border-radius:7px;font-size:9px;font-style:normal;white-space:nowrap}.bottom-nav button.active:after{content:'';height:2px;width:35px;background:#ffd21d;margin-top:2px}.bottom-nav button.active{transform:translateY(-2px)}.drawer-backdrop{position:fixed;inset:0;background:#0009;z-index:200}.drawer{width:min(360px,87vw);height:100%;background:#111e3c;box-shadow:15px 0 40px #0007;padding:18px;animation:drawer .22s ease}.drawer-head{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #ffffff1d;padding-bottom:17px}.drawer-head button{background:transparent;color:#fff}.drawer-profile{display:flex;gap:12px;align-items:center;background:#0a1634;padding:14px;border-radius:9px;margin:16px 0}.drawer-profile>div:last-child{display:flex;flex-direction:column;gap:4px}.drawer-profile span{color:#ffd226}.avatar{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#16a5fc,#4945e8);font-size:20px;font-weight:800}.drawer-menu button{width:100%;background:transparent;color:#fff;border-bottom:1px solid #ffffff13;padding:15px 7px;display:grid;grid-template-columns:34px 1fr 15px;text-align:left;align-items:center}.drawer-logout,.logout-button{margin-top:24px;width:100%;padding:13px;background:#a92939;color:#fff;border-radius:8px;font-weight:700}.auth-page{position:relative;min-height:100vh;background:radial-gradient(circle at 50% 0,#172130,#090d12 70%);display:flex;justify-content:center;padding:75px 18px;color:#fff}.auth-back{position:absolute;left:18px;top:12px;background:transparent;color:#ffb900}.auth-card{width:445px;text-align:center}.auth-card .logo{width:295px;margin:0 auto 30px}.auth-card h1{font-size:29px;color:#ffbf17;margin:0 0 25px}.auth-card>p{color:#c7ced1}.auth-card>p button{background:transparent;color:#ffbd14;text-decoration:underline}.auth-card form{display:flex;flex-direction:column;gap:16px;margin-top:18px}.auth-input{height:55px;border:2px solid #202d38;border-radius:14px;box-shadow:0 3px #073249;display:flex;align-items:center;padding:0 12px;gap:10px}.auth-input input{flex:1;background:transparent;border:0;outline:0;color:#fff;font-weight:600}.auth-input input::placeholder{color:#d8dadc}.auth-input button{background:transparent;color:#8e959d}.remember{display:flex;justify-content:space-between;color:#f1f1f1;align-items:center}.remember button{background:transparent;color:#f0aa15}.remember input{appearance:none;width:30px;height:30px;border:2px solid #eee;border-radius:50%;vertical-align:middle;margin-right:9px}.primary{background:linear-gradient(110deg,#3c91ff,#2a62ee);color:#fff;border-radius:10px;padding:13px 24px;font-weight:800}.primary.wide{width:100%;height:56px;border-radius:30px;font-size:17px}.social-login{margin-top:40px}.social-login>span{display:flex;align-items:center;gap:14px}.social-login>span:before,.social-login>span:after{content:'';height:1px;background:#fff;flex:1}.social-login>div{display:flex;justify-content:center;gap:14px;margin-top:18px}.social-login b{width:50px;height:50px;border-radius:50%;background:#4167a9;display:grid;place-items:center;font-size:34px}.social-login .google{background:#fff;color:#4385f4}.checks{text-align:left;display:flex;flex-direction:column;gap:11px}.checks label{display:grid;grid-template-columns:31px 1fr;gap:10px;align-items:start}.checks input{display:none}.checks span{width:31px;height:31px;background:#ffd320;color:#111;border-radius:50%;display:grid;place-items:center;font-weight:900}.checks small{line-height:1.45;color:#e0e4e5}.compact-head{height:55px;background:#172442;display:grid;grid-template-columns:60px 1fr 60px;align-items:center;text-align:center;position:sticky;top:120px;z-index:30}.compact-head h1{font-size:17px;color:#ffc619;margin:0}.compact-head button{background:transparent;color:#ffc619;text-align:left}.catalog-page{min-height:100vh}.catalog-body{padding:25px 10px 50px}.catalog-title{display:flex;align-items:center;justify-content:space-between}.catalog-title>.section-title{margin:0}.search-box{width:230px;height:38px;border:1px solid #285c82;border-radius:20px;display:flex;align-items:center;gap:7px;padding:0 12px}.search-box input{background:transparent;border:0;outline:0;color:#fff;width:100%}.provider-rail{display:flex;gap:8px;overflow:auto;margin:22px 0}.provider-rail button{min-width:80px;height:60px;border-radius:9px;background:linear-gradient(#113d6d,#17325a);border:1px solid transparent;color:#fff;padding:4px}.provider-rail button.active{border-color:#9adaff;box-shadow:0 0 14px #31a8ff55}.provider-rail img{width:60px;height:32px;object-fit:contain}.provider-rail span{display:block;font-size:10px}.catalog-grid{gap:13px}.catalog-grid .game-card{font-weight:700}.catalog-grid .game-name{font-size:12px}.show-more{display:block;margin:28px auto}.promo-grid{display:grid;grid-template-columns:1fr 1fr;gap:15px;padding:16px 25px 40px}.promo-card{border-radius:6px;overflow:hidden;background:#0c315b}.promo-card>img{width:100%;display:block;aspect-ratio:1432/604;object-fit:cover}.promo-card>button{width:100%;height:52px;background:linear-gradient(#236aaa,#0f3f72);color:#fff;display:flex;justify-content:space-between;align-items:center;padding:0 14px;font-size:16px}.promo-card>button span{color:#76caff;transition:transform .2s}.promo-card>button span.up{transform:rotate(180deg)}.promo-detail{background:#fff;color:#27344b;padding:15px}.promo-detail h3{margin-top:0}.promo-detail>div{display:flex;justify-content:space-between;padding:10px;background:#eef4fa;margin:12px 0}.promo-detail .primary{width:auto;height:auto}.light-page{background:#fff;color:#343d50;min-height:100vh}.referral-page{position:relative}.ref-tabs{display:flex;overflow:auto;border-bottom:1px solid #d7dce5;padding:8px}.ref-tabs button{background:#fff;color:#46505d;padding:10px}.ref-tabs .active{color:#2a7fe9;border-bottom:2px solid #2a7fe9}.share-card{margin:16px 8px;background:linear-gradient(#f4f8fc,#dfeaf3);border-radius:12px;padding:14px}.share-card h2{text-align:center;color:#55446e;font-size:18px;margin:0 0 10px}.share-title{display:flex;align-items:center;gap:12px}.share-title>div{display:flex;gap:8px;font-size:25px;color:#16a9ed}.copy-row{height:43px;background:#fff;border-radius:7px;margin-top:8px;display:flex;align-items:center;padding-left:9px;overflow:hidden}.copy-row span{font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}.copy-row button{background:#3b91f0;color:#fff;height:34px;border-radius:6px;margin-right:5px}.ref-stats{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 8px}.ref-stats div{height:58px;border-radius:5px;color:#fff;text-align:center;display:flex;flex-direction:column;justify-content:center;background:linear-gradient(110deg,#75cef7,#03a2f2)}.ref-stats div:nth-child(2),.ref-stats div:nth-child(3){background:linear-gradient(110deg,#db9cef,#7458ee)}.ref-stats span{font-size:11px}.refer-banner{width:calc(100% - 16px);margin:16px 8px 0;display:block}.ref-rewards{padding:15px}.reward-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:9px}.reward-cards article{background:#f1f5f9;border-radius:7px;padding:12px;display:flex;flex-direction:column}.reward-cards b{font-size:19px;color:#744ee3;margin:8px 0}.reward-cards small{color:#929db0}.winner-list{display:grid;grid-template-columns:1fr 1fr;gap:4px}.winner-list>div{display:flex;justify-content:space-between;padding:10px;border-bottom:1px solid #e2e6ec}.winner-list span{display:flex;flex-direction:column}.winner-list small{color:#7b8696}.winner-list b{color:#2f83df}.login-cover{position:sticky;bottom:76px;display:block;margin:20px auto;background:#227ef0;color:#fff;border-radius:22px;padding:12px 25px}.rewards-page{min-height:900px;background:radial-gradient(circle at 50% 30%,#192b64,#050023 60%)}.spin-stage{text-align:center;padding:34px 10px}.spin-stage h2{color:#ffd326;font-size:28px;margin-bottom:5px}.spin-stage p{color:#bcc9e8}.wheel-wrap{width:350px;height:350px;margin:45px auto 24px;position:relative}.wheel{position:absolute;inset:0;border-radius:50%;border:10px solid #ffca22;background:conic-gradient(#f3583e 0 12.5%,#f7b21b 0 25%,#744ed8 0 37.5%,#1eb3d8 0 50%,#f3583e 0 62.5%,#f7b21b 0 75%,#744ed8 0 87.5%,#1eb3d8 0);box-shadow:0 0 40px #ffd21e73,inset 0 0 15px #0005;transition:transform 1.8s cubic-bezier(.12,.55,.16,1)}.wheel-wrap.spinning .wheel{transform:rotate(1780deg)}.wheel span{position:absolute;left:139px;top:151px;width:55px;font-size:10px;font-weight:800;transform-origin:28px 23px}.wheel-wrap>i{position:absolute;top:-18px;left:154px;border-left:21px solid transparent;border-right:21px solid transparent;border-top:42px solid #fff;z-index:3}.wheel-wrap>button{position:absolute;left:125px;top:125px;width:100px;height:100px;border-radius:50%;background:linear-gradient(#fff47c,#ef9d02);border:7px solid #fff3a7;color:#7e3d00;font-weight:900;font-size:18px;box-shadow:0 4px 12px #0008}.spin-left{display:inline-flex;gap:12px;background:#101d48;border:1px solid #405caa;border-radius:22px;padding:10px 18px}.spin-left b{color:#ffd21f}.recent-wins{margin:0 20px;background:#0b163a;border-radius:12px;padding:18px}.recent-wins h2{color:#ffc921}.recent-wins>div{display:flex;justify-content:space-between;padding:12px;border-bottom:1px solid #ffffff18}.recent-wins p{color:#9eaccb}.member-page,.funds-page,.records-page,.profile-page{min-height:100vh;padding-bottom:45px}.member-hero{margin:20px 16px 0;background:linear-gradient(125deg,#162c58,#1e4a89);border-radius:13px 13px 0 0;padding:20px;display:flex;gap:14px;align-items:center}.avatar.big{width:62px;height:62px;font-size:30px}.member-hero>div:last-child{display:flex;flex-direction:column;gap:3px}.member-hero h2{margin:0}.member-hero span{font-size:11px;color:#c4d0e8}.member-hero .vip{display:inline-block;width:max-content;background:#d79720;color:#fff;padding:2px 8px;border-radius:8px}.balance-card{margin:0 16px;background:#0e1b3b;border:1px solid #1c4775;border-top:0;border-radius:0 0 13px 13px;padding:18px;display:grid;grid-template-columns:1fr 1fr}.balance-card>div{display:flex;flex-direction:column;gap:7px}.balance-card>div+div{border-left:1px solid #ffffff1e;padding-left:25px}.balance-card span{color:#aab5ce;font-size:12px}.balance-card b{color:#ffd022;font-size:22px}.quick-actions{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;padding:18px 16px}.quick-actions button{background:#0b1736;color:#fff;border-radius:10px;padding:14px 4px}.quick-actions button>span{width:47px;height:47px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#168ce6,#4355da);margin:auto auto 7px}.member-menu{margin:0 16px;background:#0b1736;border-radius:12px;overflow:hidden}.member-menu button{width:100%;background:transparent;color:#fff;border-bottom:1px solid #ffffff13;padding:16px;display:grid;grid-template-columns:38px 1fr 20px;text-align:left}.wallet-summary{margin:18px;border-radius:12px;background:linear-gradient(120deg,#184d87,#152b58);padding:22px;display:flex;justify-content:space-between;align-items:center}.wallet-summary span{color:#c6d3e6}.wallet-summary b{font-size:24px;color:#ffd124}.fund-form,.profile-form{margin:18px;background:#0b1735;border-radius:12px;padding:20px}.fund-form h2{font-size:17px}.method-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.method-grid button{background:#162342;border:1px solid #314566;border-radius:10px;color:#fff;padding:13px 5px;display:flex;flex-direction:column;align-items:center}.method-grid button.active{border-color:#21a7fb;background:#173a63}.method-grid button>span{width:35px;height:35px;border-radius:50%;display:grid;place-items:center;background:#e01f61;font-size:20px;font-weight:800}.method-grid button:nth-child(2)>span{background:#f15a22}.empty-method{grid-column:1/-1;color:#b7c0d3;text-align:center;padding:20px}.method-note{background:#131f3e;padding:10px;border-radius:7px;color:#aebad2;font-size:11px}.fund-form>label,.profile-form>label{display:flex;flex-direction:column;gap:8px;margin:17px 0;color:#d4dbea}.fund-form input,.profile-form input,.profile-form select{height:48px;border:1px solid #2b3d5e;border-radius:8px;background:#111e3a;color:#fff;padding:0 12px;outline:0}.amount-field{display:flex;height:54px;background:#111e3a;border:1px solid #2b3d5e;border-radius:8px;align-items:center;padding:0 15px}.amount-field b{font-size:25px;color:#ffd024}.amount-field input{border:0;flex:1;font-size:22px}.amount-chips{display:flex;gap:8px;overflow:auto}.amount-chips button{background:#1c3158;color:#fff;border-radius:6px;padding:7px 13px}.record-filters{display:flex;gap:8px;padding:15px;overflow:auto}.record-filters button{background:#14213f;color:#c8d0e2;border-radius:18px;padding:8px 17px}.record-filters .active{background:#197de0;color:#fff}.record-list{margin:0 12px;background:#0a1531;border-radius:10px;overflow:hidden}.record-list article{display:grid;grid-template-columns:45px 1fr auto;gap:10px;align-items:center;padding:14px;border-bottom:1px solid #ffffff14}.record-icon{width:39px;height:39px;border-radius:50%;background:#173b67;display:grid;place-items:center}.record-list article>div:nth-child(2),.record-list article>div:last-child{display:flex;flex-direction:column;gap:4px}.record-list article>div:last-child{text-align:right}.record-list span,.record-list small{font-size:10px;color:#909db7}.positive>b{color:#2dcb7a}.negative>b{color:#ef5264}.empty-state,.loader{text-align:center;padding:80px 20px;color:#8e9bb6}.empty-state h3{color:#fff}.profile-top{text-align:center;padding:25px}.avatar.huge{width:90px;height:90px;margin:auto;font-size:38px}.profile-top h2{margin:12px 0 4px}.profile-top span{color:#9facbf}.profile-form{max-width:600px;margin:0 auto}.profile-form input:disabled{color:#7e8aa0}.security-mark{text-align:center;margin-bottom:30px;color:#9face0}.security-mark h2{color:#fff}.login-required{min-height:620px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#aab6d2;text-align:center}.login-required h1{color:#fff;margin:5px}.login-required>button:last-child{background:transparent;color:#ffc91f;text-decoration:underline}.toast{position:fixed;right:22px;top:24px;z-index:500;background:#fff;color:#172035;border-radius:9px;padding:13px 18px;display:flex;align-items:center;gap:10px;box-shadow:0 10px 35px #0008;animation:toastIn .25s}.toast>span{width:25px;height:25px;border-radius:50%;background:#19b268;color:#fff;display:grid;place-items:center}.toast.error>span{background:#e1495c}.game-overlay{position:fixed;inset:0;background:#000;z-index:1000;display:flex;flex-direction:column}.game-toolbar{height:55px;background:#101d3b;display:flex;align-items:center;justify-content:space-between;padding:6px 14px}.game-toolbar button{background:#b83144;color:#fff;border-radius:6px;padding:8px 13px}.game-overlay iframe{width:100%;height:calc(100% - 55px);border:0}.ico{font-style:normal;line-height:1;display:inline-grid;place-items:center}@keyframes marquee{to{transform:translateX(-50%)}}@keyframes drawer{from{transform:translateX(-100%)}}@keyframes toastIn{from{transform:translateY(-20px);opacity:0}}
@media(max-width:760px){.dream-app{padding-bottom:62px}.gift-strip{height:42px}.gift-art{height:42px;padding-right:5px}.gift-art>img:first-child{width:31px;height:31px}.gift-art span{display:none}.gift-art .gift-button{width:88px;height:22px}.gift-close{top:8px}.top-nav{height:61px}.nav-inner{padding:0 9px}.menu-btn{width:35px}.menu-btn .ico{font-size:28px!important}.logo{width:145px}.nav-actions{gap:5px}.language,.user-chip span,.balance-pill .ico{display:none}.language{padding:0}.language img{display:block}.mini-action{height:29px;padding:0 9px;font-size:11px}.register-top small{font-size:9px;top:-10px}.balance-pill{padding:5px 8px;font-size:10px}.user-chip{padding:5px}.site-main{width:100%}.home-page{padding-top:8px}.hero{border-radius:0}.category-rail{padding-top:9px}.category-rail button{min-width:67px;height:60px}.category-rail img{width:25px;height:25px}.content-section{margin-left:0;margin-right:0}.section-title h2{font-size:17px}.section-title i{height:23px;margin:0 10px}.sports-banner{width:100%;min-width:0}.jackpot{height:235px;margin-left:0;margin-right:0;padding-top:125px}.plane{width:135px!important;height:110px!important}.jackpot-title{width:135px;right:15px}.jackpot-digits{left:10px;right:10px;top:90px;gap:2px}.jackpot-digits span{height:27px;width:32px;font-size:16px}.jackpot-games .game-card{min-width:78px}.game-card{min-width:85px}.provider-grid{grid-template-columns:repeat(3,1fr)}.game-grid{grid-template-columns:repeat(3,1fr);gap:7px}.game-name{font-size:9px}.download-app{padding:18px 9px}.download-app h2{font-size:18px}.download-app p{font-size:11px}.download-app button{padding:12px 15px;font-size:13px}.footer{padding:15px 8px 90px}.footer-top{gap:7px}.footer-top a{height:43px;font-size:15px}.legal{flex-wrap:wrap}.legal p{order:2;flex-basis:100%}.vendor-footer{grid-template-columns:repeat(4,1fr)}.bottom-nav{height:62px;padding:4px 0 5px}.bottom-nav button{font-size:10px;min-width:58px}.bottom-icon{height:31px}.bottom-icon .ico{font-size:23px!important}.compact-head{top:61px}.catalog-body{padding-top:16px}.catalog-title{align-items:flex-start}.catalog-title .search-box{width:145px}.catalog-grid{grid-template-columns:repeat(3,1fr)}.promo-grid{grid-template-columns:1fr;padding:9px}.promo-card>button{height:44px}.gift-strip+.top-nav+.promotions-page .promo-grid{padding-top:12px}.referral-page{width:100%}.ref-tabs button{font-size:11px;padding:8px}.reward-cards{grid-template-columns:1fr 1fr}.winner-list{grid-template-columns:1fr}.wheel-wrap{transform:scale(.82);margin-top:12px;margin-bottom:-5px}.quick-actions{gap:6px;padding-left:10px;padding-right:10px}.quick-actions b{font-size:10px}.member-hero,.balance-card,.member-menu{margin-left:10px;margin-right:10px}.method-grid{grid-template-columns:repeat(3,1fr)}.fund-form,.profile-form{margin:10px}.record-list{margin:0 6px}.record-list article{padding:12px 8px}.auth-page{padding-top:55px}.auth-card{width:min(100%,445px)}.auth-card .logo{width:245px;margin-bottom:22px}.auth-card h1{font-size:25px;margin-bottom:14px}.auth-card form{gap:12px}.auth-input{height:50px}.primary.wide{height:51px}.social-login{margin-top:28px}.toast{left:12px;right:12px;top:12px}.logo.compact{width:105px}}
@media(min-width:761px) and (max-width:1100px){.site-main{width:calc(100% - 30px)}.gift-art{padding-right:20px}.top-nav{height:95px}.compact-head{top:95px}}
.dream-app.standalone{padding-bottom:0;background:#edf0f5;color:#293246}.standalone .compact-head{top:0}.standalone>.light-page,.standalone>.site-main{width:min(100%,1000px);margin:0 auto}.standalone .catalog-page,.standalone .rewards-page{color:#fff;background:#04001f}.light-page .compact-head h1{color:#ffc619}.light-page button{color:inherit}
.account-page{padding-bottom:40px}.account-hero{height:214px;background:linear-gradient(130deg,#e7edf4,#cfdbe8);position:relative;padding:22px 32px 18px;display:grid;grid-template-columns:78px 1fr;grid-template-rows:1fr 60px;gap:8px 16px;overflow:hidden}.account-medal{position:absolute;right:28px;top:-25px;color:#fff7;font-size:155px;line-height:1;transform:rotate(-15deg)}.account-avatar{width:72px;height:72px;border-radius:50%;background:#fff;box-shadow:0 3px 12px #65778f33;display:grid;place-items:center;color:#879bb1}.account-name{position:relative;z-index:1}.account-name h2{margin:7px 0 5px;font-size:19px}.vip-tag{background:linear-gradient(100deg,#8a6f59,#d1b18c);color:#fff;border-radius:9px;padding:2px 9px;font-size:10px;font-weight:800}.account-name p{font-size:12px;margin:9px 0}.account-name p b{font-size:17px;margin-left:5px}.account-name p button{background:transparent;color:#1878d1}.account-pills{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;position:relative;z-index:2}.account-pills button{height:44px;border-radius:22px;background:#fff;color:#344057;box-shadow:0 3px 12px #63758a24;font-weight:700;display:flex;align-items:center;justify-content:center;gap:7px}.member-center-title,.section-light-title{font-size:17px;margin:21px 26px 12px}.account-menu-grid{display:grid;grid-template-columns:repeat(4,1fr);background:#fff;border-top:1px solid #edf0f4}.account-menu-grid>button{height:112px;background:#fff;border-right:1px solid #edf0f4;border-bottom:1px solid #edf0f4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;position:relative}.account-menu-grid>button>b{font-size:12px;font-weight:500}.account-menu-grid em{position:absolute;top:11px;left:calc(50% + 12px);background:#ef334f;color:#fff;font-style:normal;border-radius:10px;padding:1px 5px;font-size:9px}.round-menu{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,#fbc365,#f18b30)}.round-menu.c1{background:linear-gradient(135deg,#55c9e8,#288fd0)}.round-menu.c2{background:linear-gradient(135deg,#8bd7bd,#38ab87)}.round-menu.c3{background:linear-gradient(135deg,#f38b9b,#d84b6b)}.round-menu.c4{background:linear-gradient(135deg,#a98bea,#7956c8)}.round-menu.c5{background:linear-gradient(135deg,#88b9f5,#4d7fd1)}
.deposit-page{max-width:550px!important;background:#fff}.deposit-form{padding:14px 18px 38px}.deposit-notice{background:#fff0f2;border-left:4px solid #f24b59;padding:10px 12px;display:flex;flex-direction:column;gap:4px;font-size:11px;color:#ef334f}.deposit-notice b{font-size:14px}.pay-tabs{display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid #e4e7eb;margin:12px 0 20px}.pay-tabs button{height:42px;background:#fff;color:#6f7886}.pay-tabs button.active{color:#1879db;border-bottom:2px solid #1879db}.deposit-form h2{font-size:14px;margin:17px 0 10px}.deposit-methods{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.deposit-methods button{height:76px;border:1px solid #e2e6eb;border-radius:5px;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px}.deposit-methods button.active{border:2px solid #2585df;background:#f5faff}.pay-logo{width:38px;height:31px;border-radius:4px;display:grid;place-items:center;background:#db1760;color:#fff;font-size:22px;font-weight:900;font-style:italic}.pay-logo.nagad{background:#f15b24;font-size:11px}.deposit-methods b{font-size:10px}.deposit-page .method-note{background:#f5f7fa;color:#778292}.deposit-chips{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}.deposit-chips button{height:35px;background:#f2f4f7;border:1px solid #dce1e7;border-radius:4px;font-size:11px}.deposit-chips button.active{background:#e8f3ff;color:#187ad7;border-color:#187ad7}.plain-input,.paste-input{height:44px;border:1px solid #d8dde5;border-radius:4px;display:flex}.plain-input input,.paste-input input{border:0;outline:0;padding:0 11px;flex:1;min-width:0}.paste-input button{width:72px;background:#eef5fd;color:#137bdc}.wallet-submit{width:100%;height:45px;border-radius:5px;background:#172442;color:#fff!important;font-weight:700;margin-top:22px}
.wallet-page{background:#fff}.wallet-tab{height:80px;width:180px;margin:auto;border-bottom:3px solid #ef4963;display:flex;align-items:center;justify-content:center;gap:9px;color:#e84766}.wallet-tab span{font-size:35px}.withdraw-form{padding:16px 32px 45px}.withdraw-form h3{font-size:15px}.withdraw-form h3 small{font-weight:400;color:#8b94a4}.empty-wallet{height:225px;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#a9b0bd}.empty-wallet>span{font-size:54px;color:#dbe0e7}.empty-wallet>button{position:absolute;right:12%;bottom:18px;width:42px;height:42px;border-radius:50%;background:#ee4360;color:#fff;font-size:24px;box-shadow:0 5px 15px #ec47645c}.withdraw-info{border-top:1px solid #edf0f3;border-bottom:1px solid #edf0f3;padding:5px 0}.withdraw-info p,.available-line{display:flex;justify-content:space-between;align-items:center;font-size:12px}.withdraw-info b,.available-line b{font-weight:500}.available-line{height:42px;border-bottom:1px solid #edf0f3}.recall{width:100%;height:40px;background:#e9f4ff;color:#2380d5!important;margin:12px 0;border-radius:4px}.withdraw-form>label{display:flex;flex-direction:column;gap:8px;font-size:13px}.withdraw-form>label input,.withdraw-details input,.withdraw-details select{height:43px;border:1px solid #d8dde5;border-radius:4px;padding:0 11px;background:#fff}.withdraw-details{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
.history-page,.bet-record-page,.profit-page{padding-bottom:82px}.history-tabs{height:52px;display:grid;grid-template-columns:repeat(3,1fr);border-bottom:1px solid #e1e5ea}.history-tabs button{background:#fff;color:#667084;position:relative}.history-tabs button.active{color:#197ad8}.history-tabs button.active:after{content:'';position:absolute;bottom:0;left:20%;right:20%;height:2px;background:#1679dc}.light-records{margin:0;background:#fff;border-radius:0}.light-records article{border-bottom:1px solid #e5e9ee}.light-records .empty-state h3,.simple-empty h3{color:#505a6c}.simple-empty{background:#f6f7f9;min-height:420px;display:flex;flex-direction:column;align-items:center;justify-content:center}.exclusion-button{display:block;margin:12px 15px 8px auto;background:#e9f5ff;color:#1680df!important;border-radius:20px;padding:8px 14px;font-size:11px}.bet-categories{display:grid;grid-template-columns:repeat(6,1fr);border-bottom:1px solid #e2e6ec;overflow:auto}.bet-categories button{height:43px;min-width:72px;background:#fff;font-size:11px}.bet-categories button.active{color:#1379d7;border-bottom:2px solid #1379d7}.bet-search{display:grid;grid-template-columns:1fr 120px 42px;gap:8px;padding:11px;background:#fff}.bet-search label{height:39px;border:1px solid #d9dee6;display:flex;align-items:center;padding:0 5px}.bet-search input{border:0;min-width:0;width:46%;font-size:10px}.bet-search select{border:1px solid #d9dee6;background:#fff}.bet-search>button{background:#2788e2;color:#fff}.bet-results{min-height:480px;background:#f4f5f7;padding:8px 14px}.bet-results article{background:#fff;border-radius:5px;margin-bottom:7px;padding:12px;display:flex;justify-content:space-between}.bet-results article>div{display:flex;flex-direction:column;gap:5px}.bet-results article>div:last-child{text-align:right}.bet-results span{font-size:10px;color:#8c95a5}.bet-summary{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:min(100%,1000px);height:72px;background:#fff;border-top:1px solid #dbe0e7;display:grid;grid-template-columns:repeat(4,1fr);z-index:20}.bet-summary div{display:flex;flex-direction:column;align-items:center;justify-content:center;border-right:1px solid #e7eaf0}.bet-summary span{font-size:10px;color:#7d8797}.bet-summary b{font-size:12px;margin-top:6px}.profit-page{background:#f2f4f7}.profit-page .history-tabs{background:#fff}.profit-total{margin:12px;background:#fff;border-radius:7px;padding:14px}.profit-total>div:first-child{display:flex;justify-content:space-between}.profit-total>strong{display:block;text-align:right;font-size:23px;margin:10px}.profit-metrics,.profit-card>div{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:#e8ebf0}.profit-metrics p,.profit-card p{background:#fff;margin:0;padding:10px 6px;display:flex;flex-direction:column;gap:5px;text-align:center;font-size:10px}.profit-card{margin:12px;background:#fff;border-radius:7px;padding:13px}.profit-card h3{display:flex;justify-content:space-between;margin:0 0 11px;font-size:14px}

.reward-center-page{background:#f4f6f9}.reward-profile{height:125px;background:linear-gradient(130deg,#e6edf5,#cfdce8);display:flex;align-items:center;padding:20px 28px;gap:15px}.reward-profile h2{font-size:17px}.reward-profile p{font-size:11px}.section-light-title small{float:right;color:#8a94a4}.benefit-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;padding:0 20px}.benefit-grid button{height:120px;background:#fff;border-radius:9px;box-shadow:0 4px 14px #7f91a21a;display:grid;grid-template-columns:57px 1fr;grid-template-rows:1fr 1fr;align-items:center;text-align:left;padding:18px}.benefit-grid button>span{grid-row:1/3;font-size:39px}.benefit-grid small{color:#9aa3b0}.bonus-page{background:#f4f6f8}.bonus-balance{background:linear-gradient(120deg,#e6edf5,#ccdbea);height:105px;display:flex;align-items:center;padding:18px 28px;gap:15px}.bonus-balance>div:last-child{display:flex;flex-direction:column;gap:6px}.bonus-balance b{font-size:22px}.bonus-list{padding:14px}.bonus-list article{background:#fff;padding:15px;display:grid;grid-template-columns:48px 1fr auto;gap:10px;align-items:center;border-radius:7px;margin-bottom:8px}.bonus-list article>span{font-size:30px}.bonus-list h3{margin:0 0 5px}.bonus-list p{margin:0;color:#8b95a4;font-size:11px}
.cashback-page,.rescue-page,.cards-page,.suggestion-page,.support-page,.vip-page,.mail-page,.security-center-page,.openbets-page,.favorites-page{background:#f4f6f8}.cashback-card{margin:15px;background:#fff;border-radius:7px;padding:16px}.cashback-card label{display:flex;justify-content:space-between;align-items:center;padding-bottom:12px;border-bottom:1px solid #e4e7ec}.cashback-card label input{height:35px;border:1px solid #d9dee5}.cashback-card>p{display:flex;justify-content:space-between;border-bottom:1px solid #edf0f3;padding:13px;margin:0;font-size:12px}.cashback-total{display:flex;justify-content:space-between;padding:18px 13px;font-size:17px}.cashback-card>small{display:block;color:#939dab;margin-top:14px}.rescue-balance{margin:14px;background:linear-gradient(110deg,#4a92dc,#7567db);color:#fff;border-radius:7px;padding:18px;display:flex;justify-content:space-between}.rescue-table{margin:14px;background:#fff;font-size:11px}.rescue-head,.rescue-table p{display:grid;grid-template-columns:1fr 1fr 1fr;padding:10px;margin:0;text-align:center;border-bottom:1px solid #e7eaf0}.rescue-head{background:#edf3f9}.rescue-table h3{margin:0;padding:12px;background:#fafbfd}.cards-page>h3{padding:20px}.cards-empty{height:340px}.bind-wallet{display:block;margin:0 auto;background:#172442;color:#fff!important;border-radius:22px;padding:12px 30px}.openbets-page>section{padding:14px}.openbets-page article{background:#fff;padding:15px;border-bottom:1px solid #e4e7eb;display:flex;justify-content:space-between}.suggestion-page form{margin:15px;background:#fff;padding:18px}.suggestion-page form>label{display:flex;flex-direction:column;gap:8px;margin-bottom:16px}.suggestion-page select,.suggestion-page textarea,.captcha-row input{border:1px solid #d9dee5;padding:11px;background:#fff}.suggestion-page textarea{height:160px;resize:vertical}.suggestion-page label small{text-align:right;color:#9aa2af}.upload-box input{display:none}.upload-box b{height:70px;border:1px dashed #bfc7d1;display:grid;place-items:center;color:#788495}.captcha-row{display:flex;gap:8px}.captcha-row img{width:100px;height:38px}.captcha-row input{flex:1}.support-hero{text-align:center;background:linear-gradient(130deg,#152745,#244d7e);color:#fff;padding:45px 20px}.support-hero>span{font-size:55px}.support-options{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:20px}.support-options a,.support-options button{background:#fff;text-decoration:none;color:#344057;padding:25px 12px;border-radius:9px;display:flex;flex-direction:column;text-align:center;gap:8px;box-shadow:0 4px 15px #7d8fa522}.support-options span{font-size:35px}.support-options small{color:#909aa9}.vip-banner{height:210px;position:relative;background:linear-gradient(125deg,#222b3c,#5c496d);overflow:hidden;color:#fff}.vip-banner img{position:absolute;right:0;height:100%;width:60%;object-fit:contain}.vip-banner>div{position:relative;padding:34px}.vip-banner h2{font-size:35px;margin:10px 0}.vip-banner button{background:#e7b96b;border-radius:18px;padding:8px 25px}.vip-page>h2,.vip-note,.vip-progress{margin-left:20px;margin-right:20px}.vip-note{color:#8e98a7}.vip-progress{background:#fff;padding:18px;border-radius:8px}.vip-progress label{display:flex;justify-content:space-between;font-size:11px;margin:14px 0 6px}.vip-progress>i{display:block;height:7px;background:#e6eaf0;border-radius:4px;overflow:hidden}.vip-progress>i span{display:block;height:100%;background:#3b91df}.mail-tabs{height:50px;background:#fff;display:flex;justify-content:space-between;align-items:center;padding:0 18px;border-bottom:1px solid #e0e4e9}.mail-tabs button{height:100%;background:#fff;border-bottom:2px solid #2787df}.mail-list article{background:#fff;display:grid;grid-template-columns:20px 35px 1fr;gap:9px;padding:15px;border-bottom:1px solid #e5e8ed}.mail-list article>span{font-size:24px}.mail-list h3{font-size:13px;margin:4px 0}.mail-list p,.mail-list small{font-size:10px;color:#8d97a6;margin:0}.security-score{height:130px;background:linear-gradient(120deg,#d9f4eb,#e6f4ee);display:flex;align-items:center;padding:25px;gap:18px}.security-score>span{font-size:55px;color:#2fb882}.security-score h2{margin:0;color:#22a577}.security-score h2 b{margin-left:10px}.security-score p{margin:5px 0;color:#708078}.last-login{padding:12px 20px;background:#fff;border-bottom:8px solid #f3f5f8}.last-login p{display:flex;justify-content:space-between;font-size:11px}.security-menu button{width:100%;height:58px;background:#fff;border-bottom:1px solid #e5e8ec;display:grid;grid-template-columns:45px 1fr 20px;align-items:center;text-align:left}.security-menu button>span{font-size:23px;text-align:center}.security-menu i{font-size:22px;color:#9ba3ae}.change-password{max-width:520px;margin:20px auto;background:#fff;padding:20px;display:flex;flex-direction:column;gap:13px}.change-password input{height:45px;border:1px solid #d9dee5;padding:0 11px}.favorites-page .catalog-grid{padding:14px}.favorites-page .game-card{color:#374055}
.turnover-page{min-height:540px;padding:18px 12px}.turnover-tabs{display:flex;gap:8px}.turnover-tabs button{height:38px;min-width:130px;border-radius:5px;background:#1b2949;color:#c2cada}.turnover-tabs button.active{background:#1477bc;color:#fff}.turnover-empty{height:410px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#7e8aa5}.turnover-empty h2{font-size:16px}.turnover-list article{display:flex;justify-content:space-between;background:#101d3b;margin-top:8px;padding:15px;border-radius:6px}
.exact-profile.profile-form{max-width:620px;background:#fff;color:#374155;margin:0 auto;padding:24px;border-radius:0}.exact-profile.profile-form>label{color:#40495a;border-bottom:1px solid #e4e7ec;padding-bottom:14px}.exact-profile.profile-form input,.exact-profile.profile-form select{background:#fff;color:#344057;border-color:#d9dee5}.field-action{height:45px;background:#fff;border:1px solid #d9dee5;text-align:left;padding:0 12px;display:flex;justify-content:space-between;align-items:center}.privacy-panel{display:flex;gap:13px;background:#eaf4ff;padding:15px;color:#497293}.privacy-panel>span{font-size:30px}.privacy-panel h3{margin:0 0 4px;font-size:14px}.privacy-panel p{margin:0;font-size:11px}
@media(max-width:760px){.standalone.dream-app{padding-bottom:0}.standalone .compact-head{top:0}.account-hero{padding-left:18px;padding-right:18px}.account-menu-grid{grid-template-columns:repeat(4,1fr)}.account-menu-grid>button{height:98px}.account-menu-grid>button>b{font-size:9px}.round-menu{width:45px;height:45px}.deposit-form{padding-left:13px;padding-right:13px}.deposit-chips{grid-template-columns:repeat(5,1fr)}.withdraw-form{padding:12px 15px 35px}.withdraw-details{grid-template-columns:1fr}.bet-search{grid-template-columns:1fr 85px 38px}.benefit-grid{padding:0 10px;gap:8px}.benefit-grid button{height:105px;padding:12px}.support-options{grid-template-columns:1fr;padding:12px}.vip-banner{height:175px}.profit-metrics,.profit-card>div{grid-template-columns:repeat(3,1fr)}.exact-profile.profile-form{margin:0}.wheel-wrap{margin-left:auto;margin-right:auto}}
.light-page .compact-head button{color:#ffc619}
`;

export default App;

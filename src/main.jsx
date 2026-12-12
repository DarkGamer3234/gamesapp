import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Gamepad2, Plus, Search, Play, Trash2, Upload, X, Home, Library, Settings, ExternalLink } from "lucide-react";
import "./style.css";

const defaults = [
  { id: "eaglercraft", title: "Eaglercraft 26.2", description: "Minecraft in your browser. Upload the client HTML into public/eaglercraft.html.", url: "/eaglercraft.html", local: true },
  { id: "cookie-clicker", title: "Cookie Clicker", description: "Bake cookies and build your cookie empire.", url: "https://orteil.dashnet.org/cookieclicker/" },
  { id: "2048", title: "2048", description: "Combine matching tiles and reach 2048.", url: "https://play2048.co/" },
  { id: "hextris", title: "Hextris", description: "A fast-paced hexagon puzzle game.", url: "https://hextris.io/" }
];
const readGames = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("gamehub-games"));
    if (!Array.isArray(saved)) return defaults;
    if (!localStorage.getItem("gamehub-defaults-v3")) {
      const merged = [...defaults.filter(g => !saved.some(s => s.id === g.id)), ...saved];
      localStorage.setItem("gamehub-defaults-v3", "1");
      return merged;
    }
    return saved;
  } catch { return defaults; }
};

function App() {
  const [games, setGames] = useState(readGames);
  const [page, setPage] = useState("home");
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(false);
  const [player, setPlayer] = useState(null);
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({ title: "", url: "", description: "" });

  useEffect(() => {
    try { localStorage.setItem("gamehub-games", JSON.stringify(games)); }
    catch { setNotice("Browser storage is full. Remove an imported game or custom entry."); }
  }, [games]);

  const filtered = useMemo(() => games.filter(g =>
    (g.title + " " + (g.description || "")).toLowerCase().includes(query.toLowerCase())
  ), [games, query]);

  function addGame(e) {
    e.preventDefault();
    try {
      const url = new URL(form.url);
      if (!["http:", "https:"].includes(url.protocol)) throw new Error();
      setGames([{ ...form, id: crypto.randomUUID(), url: url.href }, ...games]);
      setForm({ title: "", url: "", description: "" });
      setModal(false); setPage("library"); setNotice("Game added to your library.");
    } catch { setNotice("Enter a valid http or https game URL."); }
  }

  function launch(game) {
    if (game.local && game.id === "eaglercraft") {
      setPlayer({ ...game, url: "/eaglercraft.html", localClient: true });
      return;
    }
    setPlayer(game);
  }

  async function importHtml(file) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".html") || file.size > 2000000) {
      setNotice("Choose an HTML game file smaller than 2 MB. For the large Eaglercraft client, upload it to public/eaglercraft.html in GitHub.");
      return;
    }
    const html = await file.text();
    const blobUrl = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    setGames([{ id: crypto.randomUUID(), title: file.name.replace(/\.html?$/i, ""), description: "Imported HTML game (this session)", url: blobUrl, temporary: true }, ...games]);
    setPage("library"); setNotice("HTML game imported for this browser session.");
  }

  function removeGame(id) {
    const target = games.find(g => g.id === id);
    if (target?.temporary) URL.revokeObjectURL(target.url);
    setGames(games.filter(g => g.id !== id));
  }

  return <div className="app">
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon"><Gamepad2 /></span>Game<span>Hub</span></div>
      <p className="nav-label">WORKSPACE</p>
      <button className={page === "home" ? "nav active" : "nav"} onClick={() => setPage("home")}><Home size={18}/> Overview</button>
      <button className={page === "library" ? "nav active" : "nav"} onClick={() => setPage("library")}><Library size={18}/> Game library <small>{games.length}</small></button>
      <button className={page === "settings" ? "nav active" : "nav"} onClick={() => setPage("settings")}><Settings size={18}/> Settings</button>
      <div className="side-note"><Gamepad2/><b>Your collection</b><p>{games.length} games saved in this browser</p></div>
    </aside>
    <main>
      <header><span>Workspace / {page === "home" ? "Overview" : page === "library" ? "Game library" : "Settings"}</span><button className="primary compact" onClick={() => setModal(true)}><Plus size={16}/> Add game</button></header>
      <section className="content">
        {notice && <div className="notice">{notice}<button onClick={() => setNotice("")}><X size={15}/></button></div>}
        {page === "home" && <>
          <div className="hero"><div className="eyebrow">YOUR PERSONAL GAME SPACE</div><h1>Ready to <em>play?</em></h1><p>Keep your favourite browser games together in one place — and play supported games right here.</p><div className="actions"><button className="primary" onClick={() => setPage("library")}>Explore library</button><button className="secondary" onClick={() => setModal(true)}><Plus size={16}/> Add a game</button></div></div>
          <div className="stats"><div><b>{games.length}</b><small>GAMES IN LIBRARY</small></div><div><b>In-page</b><small>PLAYER</small></div><div><b>This device</b><small>STORAGE</small></div></div>
          <div className="section-title"><div><small>PICK UP WHERE YOU LEFT OFF</small><h2>Your games</h2></div><button className="text-button" onClick={() => setPage("library")}>View library →</button></div>
          <GameGrid games={games.slice(0, 4)} launch={launch} remove={removeGame}/>
          <ImportBox onImport={importHtml}/>
        </>}
        {page === "library" && <>
          <div className="page-title"><div><small>ALL YOUR FAVOURITES</small><h1>Game library</h1><p>Manage and launch your collection.</p></div><button className="primary" onClick={() => setModal(true)}><Plus size={16}/> Add game</button></div>
          <div className="search"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search your games..."/><span>{filtered.length} games</span></div>
          <GameGrid games={filtered} launch={launch} remove={removeGame}/>
          <ImportBox onImport={importHtml}/>
        </>}
        {page === "settings" && <><div className="page-title"><div><small>PREFERENCES</small><h1>Settings</h1><p>Manage this browser's GameHub experience.</p></div></div><div className="panel"><h3>Library storage</h3><p>Your games are saved locally in this browser. They do not automatically sync between devices.</p><div className="setting">Saved games <b>{games.length}</b></div><div className="setting">Storage <span>Browser localStorage</span></div><button className="danger" onClick={() => { if (confirm("Remove every game from this browser?")) setGames([]); }}>Clear game library</button></div><div className="panel upload-help"><h3>Adding the Eaglercraft client</h3><p>Upload your Eaglercraft 26.2 HTML file into the repository at <code>public/eaglercraft.html</code>. Redeploy the site, then launch Eaglercraft from the library.</p></div></>}
      </section>
      <footer>GAMEHUB <span>Made for your game collection</span></footer>
    </main>
    {modal && <div className="backdrop" onMouseDown={e => e.target === e.currentTarget && setModal(false)}><form className="modal" onSubmit={addGame}><div className="modal-head"><div><small>GROW YOUR COLLECTION</small><h2>Add a game</h2></div><button type="button" className="icon-button" onClick={() => setModal(false)}><X/></button></div>
      <label>Game title<input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="My favourite game"/></label>
      <label>Game URL<input required type="url" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://example.com/game"/></label>
      <label>Description <span>OPTIONAL</span><textarea rows="3" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="What's the game about?"/></label>
      <div className="modal-actions"><button type="button" className="secondary" onClick={() => setModal(false)}>Cancel</button><button className="primary"><Plus size={16}/> Add to library</button></div>
    </form></div>}
    {player && <div className="player-backdrop"><div className="player-window"><div className="player-bar"><div><Gamepad2 size={17}/><b>{player.title}</b></div><div className="player-actions"><button title="Open in new tab" onClick={() => window.open(player.url, "_blank", "noopener,noreferrer")}><ExternalLink size={16}/></button><button title="Close player" onClick={() => setPlayer(null)}><X size={19}/></button></div></div>{player.localClient && <div className="player-hint">If the Eaglercraft client has not been uploaded yet, add it as <code>public/eaglercraft.html</code> in GitHub and redeploy.</div>}<iframe key={player.id} src={player.url} title={player.title} allow="fullscreen; autoplay; gamepad; clipboard-read; clipboard-write" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/></div></div>}
  </div>;
}

function GameGrid({ games, launch, remove }) {
  if (!games.length) return <div className="empty"><Gamepad2 size={36}/><h3>No games found</h3><p>Add a game using its URL, or import a standalone HTML file.</p></div>;
  return <div className="game-grid">{games.map((g, i) => <article className="game-card" key={g.id}>
    <div className={"cover cover-" + (i % 4)}><span className="cover-mark">{g.title.slice(0, 1).toUpperCase()}</span><small>{g.local ? "LOCAL CLIENT" : g.temporary ? "HTML GAME" : "WEB GAME"}</small><button className="remove" title="Remove game" onClick={() => remove(g.id)}><Trash2 size={15}/></button></div>
    <div className="game-info"><div><h3>{g.title}</h3><p>{g.description || "Ready when you are."}</p></div><button className="launch" onClick={() => launch(g)}><Play size={14} fill="currentColor"/> Play</button></div>
  </article>)}</div>;
}

function ImportBox({ onImport }) {
  return <div className="import-box"><div><Upload/><b>Have a small HTML game file?</b><p>Import a standalone .html file up to 2 MB for this browser session.</p></div><label className="secondary file-button">Import HTML<input type="file" accept=".html,text/html" onChange={e => onImport(e.target.files?.[0])}/></label></div>;
}

createRoot(document.getElementById("root")).render(<App/>);

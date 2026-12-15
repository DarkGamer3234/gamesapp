import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Gamepad2, Plus, Search, Play, Trash2, Upload, X, Home, Library, Settings, ExternalLink, RotateCcw } from "lucide-react";
import "./style.css";

const defaults = [
  { id: "eaglercraft", title: "Eaglercraft 26.2", description: "Minecraft in your browser. Upload the client HTML into public/eaglercraft.html.", local: true, kind: "eaglercraft" },
  { id: "cookie-clicker", title: "Cookie Clicker", description: "Bake cookies, buy upgrades and grow your cookie empire.", kind: "cookie" },
  { id: "2048", title: "2048", description: "Combine matching tiles and reach 2048.", kind: "2048" },
  { id: "hextris", title: "Hextris", description: "A quick six-sided colour-matching puzzle.", kind: "hextris" },
  { id: "snake", title: "Snake", description: "Eat the fruit, grow longer and avoid crashing.", kind: "snake" },
  { id: "memory", title: "Memory Match", description: "Flip cards and find all matching pairs.", kind: "memory" },
  { id: "mines", title: "Minesweeper", description: "Clear the grid without hitting a mine.", kind: "mines" }
];

const sites = [
  { name: "Coolmath Games", category: "Arcade", description: "Logic, puzzle and arcade games.", url: "https://www.coolmathgames.com/" },
  { name: "Poki", category: "Arcade", description: "A large collection of quick browser games.", url: "https://poki.com/" },
  { name: "CrazyGames", category: "Arcade", description: "Browser games across many genres.", url: "https://www.crazygames.com/" },
  { name: "itch.io", category: "Indie", description: "Indie games and experimental projects.", url: "https://itch.io/games" },
  { name: "Scratch", category: "Create", description: "Play and create games made by the community.", url: "https://scratch.mit.edu/" },
  { name: "Chess.com", category: "Puzzle", description: "Play chess and solve daily puzzles.", url: "https://www.chess.com/" },
  { name: "Lichess", category: "Puzzle", description: "Free online chess and chess puzzles.", url: "https://lichess.org/" },
  { name: "GeoGuessr", category: "Puzzle", description: "Explore locations and guess where you are.", url: "https://www.geoguessr.com/" },
  { name: "The Jigsaw Puzzles", category: "Puzzle", description: "Relax with online jigsaw puzzles.", url: "https://www.thejigsawpuzzles.com/" },
  { name: "TETR.IO", category: "Arcade", description: "Fast-paced online block-stacking game.", url: "https://tetr.io/" },
  { name: "Wordle", category: "Puzzle", description: "The daily five-letter word puzzle.", url: "https://www.nytimes.com/games/wordle/index.html" },
  { name: "Neal.fun", category: "Explore", description: "Interactive experiments and mini experiences.", url: "https://neal.fun/" }
];

const readGames = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("gamehub-games"));
    if (!Array.isArray(saved)) return defaults;
    const builtins = new Map(defaults.map(g => [g.id, g]));
    const normalized = saved.map(g => builtins.has(g.id) ? { ...builtins.get(g.id) } : { ...g, kind: g.kind || "web" });
    const missing = defaults.filter(g => !normalized.some(s => s.id === g.id));
    return [...missing, ...normalized];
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
    catch { setNotice("Browser storage is full. Remove a custom game."); }
  }, [games]);

  const filtered = useMemo(() => games.filter(g =>
    (g.title + " " + (g.description || "")).toLowerCase().includes(query.toLowerCase())
  ), [games, query]);

  function addGame(e) {
    e.preventDefault();
    try {
      const url = new URL(form.url);
      if (!["http:", "https:"].includes(url.protocol)) throw new Error();
      setGames([{ ...form, id: crypto.randomUUID(), url: url.href, kind: "web" }, ...games]);
      setForm({ title: "", url: "", description: "" });
      setModal(false); setPage("library"); setNotice("Game added to your library.");
    } catch { setNotice("Enter a valid http or https game URL."); }
  }

  async function importHtml(file) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".html") || file.size > 2000000) {
      setNotice("Choose an HTML game file smaller than 2 MB. Upload larger clients such as Eaglercraft to GitHub under public/eaglercraft.html.");
      return;
    }
    const html = await file.text();
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    setGames([{ id: crypto.randomUUID(), title: file.name.replace(/\.html?$/i, ""), description: "Imported HTML game (this session)", url, kind: "web", temporary: true }, ...games]);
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
      <button className={page === "sites" ? "nav active" : "nav"} onClick={() => setPage("sites")}><ExternalLink size={18}/> Game sites</button>
      <button className={page === "settings" ? "nav active" : "nav"} onClick={() => setPage("settings")}><Settings size={18}/> Settings</button>
      <div className="side-note"><Gamepad2/><b>Your collection</b><p>{games.length} games saved in this browser</p></div>
    </aside>
    <main>
      <header><span>Workspace / {page === "home" ? "Overview" : page === "library" ? "Game library" : page === "sites" ? "Game sites" : "Settings"}</span><button className="primary compact" onClick={() => setModal(true)}><Plus size={16}/> Add game</button></header>
      <section className="content">
        {notice && <div className="notice">{notice}<button onClick={() => setNotice("")}><X size={15}/></button></div>}
        {page === "home" && <>
          <div className="hero"><div className="eyebrow">YOUR PERSONAL GAME SPACE</div><h1>Ready to <em>play?</em></h1><p>Play built-in games right here — no blocked game websites needed.</p><div className="actions"><button className="primary" onClick={() => setPage("library")}>Explore library</button><button className="secondary" onClick={() => setModal(true)}><Plus size={16}/> Add a game</button></div></div>
          <div className="stats"><div><b>{games.length}</b><small>GAMES IN LIBRARY</small></div><div><b>Local</b><small>BUILT-IN GAMES</small></div><div><b>This device</b><small>STORAGE</small></div></div>
          <div className="section-title"><div><small>PICK UP WHERE YOU LEFT OFF</small><h2>Your games</h2></div><button className="text-button" onClick={() => setPage("library")}>View library →</button></div>
          <GameGrid games={games.slice(0, 4)} launch={setPlayer} remove={removeGame}/>
          <ImportBox onImport={importHtml}/>
        </>}
        {page === "library" && <>
          <div className="page-title"><div><small>ALL YOUR FAVOURITES</small><h1>Game library</h1><p>Manage and launch your collection.</p></div><button className="primary" onClick={() => setModal(true)}><Plus size={16}/> Add game</button></div>
          <div className="search"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search your games..."/><span>{filtered.length} games</span></div>
          <GameGrid games={filtered} launch={setPlayer} remove={removeGame}/>
          <ImportBox onImport={importHtml}/>
        </>}

        {page === "sites" && <>
          <div className="page-title"><div><small>DISCOVER MORE</small><h1>Game sites</h1><p>A directory of browser-game sites and interactive experiences.</p></div></div>
          <div className="search"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search game sites..."/><span>{sites.filter(site => (site.name + " " + site.category + " " + site.description).toLowerCase().includes(query.toLowerCase())).length} sites</span></div>
          <SiteGrid items={sites.filter(site => (site.name + " " + site.category + " " + site.description).toLowerCase().includes(query.toLowerCase()))}/>
          <p className="site-note">Some sites prevent in-page embedding or may be restricted by the network you're using. Use Open site to visit the original website; GameHub cannot bypass network or school restrictions.</p>
        </>}
        {page === "settings" && <><div className="page-title"><div><small>PREFERENCES</small><h1>Settings</h1><p>Manage this browser's GameHub experience.</p></div></div><div className="panel"><h3>Library storage</h3><p>Your games are saved locally in this browser. Custom games do not automatically sync between devices.</p><div className="setting">Saved games <b>{games.length}</b></div><div className="setting">Storage <span>Browser localStorage</span></div><button className="danger" onClick={() => { if (confirm("Remove every game from this browser?")) setGames(defaults); }}>Reset game library</button></div><div className="panel"><h3>Eaglercraft client</h3><p>Upload your Eaglercraft HTML file to the repository at <code>public/eaglercraft.html</code>. It will then launch inside GameHub.</p></div></>}
      </section>
      <footer>GAMEHUB <span>Built-in games run on this site</span></footer>
    </main>
    {modal && <div className="backdrop" onMouseDown={e => e.target === e.currentTarget && setModal(false)}><form className="modal" onSubmit={addGame}><div className="modal-head"><div><small>GROW YOUR COLLECTION</small><h2>Add a game</h2></div><button type="button" className="icon-button" onClick={() => setModal(false)}><X/></button></div>
      <label>Game title<input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="My favourite game"/></label>
      <label>Game URL<input required type="url" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://example.com/game"/></label>
      <label>Description <span>OPTIONAL</span><textarea rows="3" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="What's the game about?"/></label>
      <div className="modal-actions"><button type="button" className="secondary" onClick={() => setModal(false)}>Cancel</button><button className="primary"><Plus size={16}/> Add to library</button></div>
    </form></div>}
    {player && <div className="player-backdrop"><div className="player-window"><div className="player-bar"><div><Gamepad2 size={17}/><b>{player.title}</b></div><div className="player-actions">{player.kind === "web" && <button title="Open in new tab" onClick={() => window.open(player.url, "_blank", "noopener,noreferrer")}><ExternalLink size={16}/></button>}<button title="Close game" onClick={() => setPlayer(null)}><X size={19}/></button></div></div>
      <div className="game-stage">
        {player.kind === "2048" ? <Game2048/> : player.kind === "cookie" ? <CookieGame/> : player.kind === "hextris" ? <HexGame/> : player.kind === "snake" ? <SnakeGame/> : player.kind === "memory" ? <MemoryGame/> : player.kind === "mines" ? <MinesGame/> : <iframe key={player.id} src={player.kind === "eaglercraft" ? "/eaglercraft.html" : player.url} title={player.title} allow="fullscreen; autoplay; gamepad; clipboard-read; clipboard-write" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>}
      </div>
      {player.kind === "eaglercraft" && <div className="player-hint">If the client is missing, upload it to <code>public/eaglercraft.html</code> and redeploy.</div>}
    </div></div>}
  </div>;
}

function GameGrid({ games, launch, remove }) {
  if (!games.length) return <div className="empty"><Gamepad2 size={36}/><h3>No games found</h3><p>Add a game using its URL, or import a standalone HTML file.</p></div>;
  return <div className="game-grid">{games.map((g, i) => <article className="game-card" key={g.id}>
    <div className={"cover cover-" + (i % 4)}><span className="cover-mark">{g.title.slice(0, 1).toUpperCase()}</span><small>{g.kind === "web" ? "WEB GAME" : g.kind === "eaglercraft" ? "LOCAL CLIENT" : "BUILT-IN GAME"}</small><button className="remove" title="Remove game" onClick={() => remove(g.id)}><Trash2 size={15}/></button></div>
    <div className="game-info"><div><h3>{g.title}</h3><p>{g.description || "Ready when you are."}</p></div><button className="launch" onClick={() => launch(g)}><Play size={14} fill="currentColor"/> Play</button></div>
  </article>)}</div>;
}


function SiteGrid({ items }) {
  if (!items.length) return <div className="empty"><ExternalLink size={36}/><h3>No sites found</h3><p>Try a different search.</p></div>;
  return <div className="site-grid">{items.map((site, i) => <article className="site-card" key={site.name}>
    <div className={"site-mark site-mark-" + (i % 4)}>{site.name.slice(0,1)}</div>
    <div className="site-info"><small>{site.category.toUpperCase()}</small><h3>{site.name}</h3><p>{site.description}</p><a href={site.url} target="_blank" rel="noopener noreferrer">Open site <ExternalLink size={13}/></a></div>
  </article>)}</div>;
}

function ImportBox({ onImport }) {
  return <div className="import-box"><div><Upload/><b>Have a small HTML game file?</b><p>Import a standalone .html file up to 2 MB for this browser session.</p></div><label className="secondary file-button">Import HTML<input type="file" accept=".html,text/html" onChange={e => onImport(e.target.files?.[0])}/></label></div>;
}

function Game2048() {
  const fresh = () => { const b=Array(16).fill(0); addTile(b); addTile(b); return b; };
  const [board,setBoard]=useState(fresh);
  const [score,setScore]=useState(0);
  const [won,setWon]=useState(false);
  function addTile(b) { const empty=b.map((v,i)=>v===0?i:-1).filter(i=>i>=0); if(empty.length) b[empty[Math.floor(Math.random()*empty.length)]]=Math.random()<.9?2:4; }
  function move(dir) {
    let gained=0; const next=board.slice();
    for(let line=0;line<4;line++) {
      let ids=[];
      for(let p=0;p<4;p++) ids.push(dir==="left"?line*4+p:dir==="right"?line*4+(3-p):dir==="up"?p*4+line:(3-p)*4+line);
      const vals=ids.map(i=>board[i]).filter(Boolean), out=[];
      for(let i=0;i<vals.length;i++){if(vals[i]===vals[i+1]){out.push(vals[i]*2);gained+=vals[i]*2;i++;}else out.push(vals[i]);}
      while(out.length<4)out.push(0);
      ids.forEach((id,i)=>next[id]=out[i]);
    }
    if(next.every((v,i)=>v===board[i]))return;
    addTile(next);setBoard(next);setScore(s=>s+gained);if(next.includes(2048))setWon(true);
  }
  useEffect(()=>{const h=e=>{const map={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down"};if(map[e.key]){e.preventDefault();move(map[e.key]);}};window.addEventListener("keydown",h);return()=>window.removeEventListener("keydown",h);});
  return <div className="mini-game"><div className="mini-head"><div><small>SLIDE TO MERGE</small><h2>2048</h2></div><div className="score-pill">SCORE <b>{score}</b></div><button className="secondary" onClick={()=>{setBoard(fresh());setScore(0);setWon(false);}}> <RotateCcw size={15}/> Restart</button></div><div className="board-2048">{board.map((v,i)=><div key={i} className={"tile t"+v}>{v||""}</div>)}</div><div className="move-controls"><button onClick={()=>move("up")}>↑</button><div><button onClick={()=>move("left")}>←</button><button onClick={()=>move("down")}>↓</button><button onClick={()=>move("right")}>→</button></div></div>{won&&<p className="win-note">You reached 2048! Keep going or restart.</p>}<p className="game-instructions">Use your arrow keys or the buttons. Matching numbers merge together.</p></div>;
}

function CookieGame() {
  const [cookies,setCookies]=useState(0),[clickPower,setClickPower]=useState(1),[cps,setCps]=useState(0),[upgrade,setUpgrade]=useState(15);
  useEffect(()=>{const id=setInterval(()=>setCookies(c=>c+cps/10),100);return()=>clearInterval(id);},[cps]);
  const buyClick=()=>{if(cookies>=upgrade){setCookies(c=>c-upgrade);setClickPower(p=>p+1);setUpgrade(v=>Math.ceil(v*1.8));}};
  const buyAuto=()=>{if(cookies>=50){setCookies(c=>c-50);setCps(v=>v+1);}};
  return <div className="cookie-game"><div className="cookie-top"><small>BAKERY TYCOON</small><h2>Cookie Clicker</h2><p className="cookie-count">{Math.floor(cookies).toLocaleString()} <span>cookies</span></p><p>{cps} cookies per second</p></div><button className="big-cookie" onClick={()=>setCookies(c=>c+clickPower)} aria-label="Bake a cookie">🍪</button><div className="shop"><h3>Bakery upgrades</h3><div className="upgrade-row"><div><b>Stronger click</b><small>+1 cookie per click · Cost: {upgrade}</small></div><button disabled={cookies<upgrade} onClick={buyClick}>Buy</button></div><div className="upgrade-row"><div><b>Grandma helper</b><small>+1 cookie per second · Cost: 50</small></div><button disabled={cookies<50} onClick={buyAuto}>Buy</button></div></div><p className="game-instructions">Click the cookie to bake. Spend cookies on upgrades to bake faster.</p></div>;
}

function HexGame() {
  const colors=["#ff914d","#70c7ff","#a78bfa","#f5c451"];
  const [cells,setCells]=useState(Array(6).fill(null)),[score,setScore]=useState(0),[turn,setTurn]=useState(0);
  function drop(index) {
    const next=cells.slice(), color=colors[Math.floor(Math.random()*colors.length)];
    next[index]=color;
    let cleared=[];
    for(let i=0;i<6;i++){const a=next[i],b=next[(i+1)%6],c=next[(i+2)%6];if(a&&a===b&&b===c)cleared=[i,(i+1)%6,(i+2)%6];}
    if(cleared.length){cleared.forEach(i=>next[i]=null);setScore(s=>s+30);}
    setCells(next);setTurn(t=>t+1);
  }
  return <div className="hex-game"><small>RING MATCH</small><h2>Hextris</h2><p className="hex-score">Score <b>{score}</b> <span>· Turn {turn}</span></p><div className="hex-board">{cells.map((c,i)=><button key={i} className={"hex-cell hex-"+i} style={{"--cell-color":c||"#36373e"}} onClick={()=>drop(i)} title={"Drop a block in lane "+(i+1)}><span>{c?"●":"+"}</span></button>)}<div className="hex-center">HEX<br/>MATCH</div></div><div className="hex-controls">{cells.map((_,i)=><button key={i} onClick={()=>drop(i)}>{i+1}</button>)}</div><button className="secondary" onClick={()=>{setCells(Array(6).fill(null));setScore(0);setTurn(0);}}> <RotateCcw size={15}/> Restart</button><p className="game-instructions">Choose any of the six lanes to drop a coloured block. Match three adjacent colours around the ring to score points.</p></div>;
}


function SnakeGame() {
  const initial = { body: [112,111,110], dir: 1, fruit: 117, score: 0, over: false };
  const [game,setGame] = useState(initial);
  useEffect(() => {
    const onKey = e => {
      const dirs = { ArrowUp: -15, ArrowDown: 15, ArrowLeft: -1, ArrowRight: 1 };
      const next = dirs[e.key];
      if (!next) return;
      e.preventDefault();
      setGame(g => {
        if (g.over || next === -g.dir) return g;
        return { ...g, dir: next };
      });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (game.over) return;
    const timer = setInterval(() => setGame(g => {
      if (g.over) return g;
      const head = g.body[0], next = head + g.dir;
      if (next < 0 || next >= 225 || (g.dir === 1 && head % 15 === 14) || (g.dir === -1 && head % 15 === 0) || g.body.slice(0, -1).includes(next)) return { ...g, over: true };
      const ate = next === g.fruit;
      const body = [next, ...g.body];
      if (!ate) body.pop();
      let fruit = g.fruit;
      if (ate) {
        const free = Array.from({length:225},(_,i)=>i).filter(i=>!body.includes(i));
        fruit = free[Math.floor(Math.random()*free.length)] ?? -1;
      }
      return { ...g, body, fruit, score: g.score + (ate ? 10 : 0) };
    }), 145);
    return () => clearInterval(timer);
  }, [game.over]);
  const restart = () => setGame(initial);
  return <div className="snake-game"><small>ARCADE CLASSIC</small><h2>Snake</h2><p>Score <b>{game.score}</b></p><div className="snake-board">{Array.from({length:225},(_,i)=><div key={i} className={game.body.includes(i) ? "snake-part" : i===game.fruit ? "snake-fruit" : ""}/>)}</div>{game.over && <h3 className="game-over">Game over · {game.score} points</h3>}<button className="primary" onClick={restart}><RotateCcw size={15}/> Restart</button><p className="game-instructions">Use the arrow keys. Eat the fruit and don't hit the walls or yourself.</p></div>;
}

function MemoryGame() {
  const symbols = ["🍊","🍉","🍇","🍒","🍋","🥝","🍍","🥥"];
  const makeDeck = () => [...symbols,...symbols].sort(()=>Math.random()-.5).map((v,i)=>({id:i,value:v}));
  const [deck,setDeck] = useState(makeDeck), [open,setOpen] = useState([]), [matched,setMatched] = useState([]);
  const [moves,setMoves] = useState(0), [locked,setLocked] = useState(false);
  function flip(card) {
    if (locked || open.includes(card.id) || matched.includes(card.value)) return;
    const next = [...open,card.id]; setOpen(next);
    if (next.length === 2) {
      setMoves(m=>m+1);
      const a=deck[next[0]], b=deck[next[1]];
      if (a.value===b.value) { setMatched(m=>[...m,a.value]); setOpen([]); }
      else { setLocked(true); setTimeout(()=>{setOpen([]);setLocked(false);},750); }
    }
  }
  function restart(){setDeck(makeDeck());setOpen([]);setMatched([]);setMoves(0);setLocked(false);}
  return <div className="memory-game"><small>PAIRS CHALLENGE</small><h2>Memory Match</h2><p>Moves <b>{moves}</b> · Pairs <b>{matched.length}/8</b></p><div className="memory-grid">{deck.map(card=><button key={card.id} className={open.includes(card.id)||matched.includes(card.value)?"memory-card revealed":"memory-card"} onClick={()=>flip(card)}>{open.includes(card.id)||matched.includes(card.value)?card.value:"?"}</button>)}</div>{matched.length===8&&<h3 className="win-note">You found every pair!</h3>}<button className="primary" onClick={restart}><RotateCcw size={15}/> New game</button></div>;
}

function MinesGame() {
  const makeBoard = () => {
    const mines = new Set();
    while(mines.size<10) mines.add(Math.floor(Math.random()*64));
    return Array.from({length:64},(_,i)=>({mine:mines.has(i),near:Array.from({length:64},(_,j)=>j).filter(j=>Math.abs(Math.floor(j/8)-Math.floor(i/8))<=1&&Math.abs(j%8-i%8)<=1&&mines.has(j)).length,revealed:false}));
  };
  const [board,setBoard] = useState(makeBoard), [lost,setLost] = useState(false), [won,setWon] = useState(false);
  function reveal(i) {
    if(lost||won||board[i].revealed)return;
    const next=board.map((c,j)=>j===i?{...c,revealed:true}:c);
    if(next[i].mine)setLost(true);
    else if(next.filter(c=>!c.mine&&!c.revealed).length===0)setWon(true);
    setBoard(next);
  }
  function restart(){setBoard(makeBoard());setLost(false);setWon(false);}
  return <div className="mines-game"><small>LOGIC PUZZLE</small><h2>Minesweeper</h2><p>10 hidden mines · 8 × 8 grid</p><div className="mines-grid">{board.map((c,i)=><button key={i} className={c.revealed?"mine-cell revealed":"mine-cell"} onClick={()=>reveal(i)}>{c.revealed?(c.mine?"💣":c.near||""):""}</button>)}</div>{lost&&<h3 className="game-over">Boom! You hit a mine.</h3>}{won&&<h3 className="win-note">Grid cleared. Nice work!</h3>}<button className="primary" onClick={restart}><RotateCcw size={15}/> New board</button><p className="game-instructions">Reveal every safe square. Numbers show how many mines touch that square.</p></div>;
}

createRoot(document.getElementById("root")).render(<App/>);

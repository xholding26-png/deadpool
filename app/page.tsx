"use client";

import { useState, useEffect } from "react";

const narratives = [
  { id: 1, name: "AI Agents", tag: "AI", staked: 12450, change: 34, hot: true, desc: "Autonomous AI trading, governing, building", color: "#8b5cf6" },
  { id: 2, name: "Memecoins", tag: "MEME", staked: 15300, change: 67, hot: true, desc: "Culture tokens, community plays", color: "#22c55e" },
  { id: 3, name: "RWA", tag: "RWA", staked: 8200, change: 12, hot: false, desc: "Real world assets on-chain", color: "#3b82f6" },
  { id: 4, name: "DePIN", tag: "DEPIN", staked: 6800, change: -5, hot: false, desc: "Decentralized physical infrastructure", color: "#f97316" },
  { id: 5, name: "L2 Wars", tag: "L2", staked: 4100, change: 8, hot: false, desc: "Scaling wars, rollup meta", color: "#ec4899" },
  { id: 6, name: "GameFi Revival", tag: "GAME", staked: 3900, change: -12, hot: false, desc: "Gaming tokens making a comeback", color: "#eab308" },
];

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(current));
    }, duration / steps);
    return () => clearInterval(timer);
  }, [target]);
  return <span>{count.toLocaleString()}{suffix}</span>;
}

function NarrativeBar({ narrative, rank }: { narrative: typeof narratives[0]; rank: number }) {
  const [width, setWidth] = useState(0);
  const maxStaked = Math.max(...narratives.map(n => n.staked));
  const pct = (narrative.staked / maxStaked) * 100;
  
  useEffect(() => {
    const timer = setTimeout(() => setWidth(pct), 100 + rank * 150);
    return () => clearTimeout(timer);
  }, [pct, rank]);

  return (
    <div className="group cursor-pointer">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-0.5 rounded border border-white/10 text-white/40">
            #{rank + 1}
          </span>
          <span className="font-semibold text-white/90 group-hover:text-white transition">
            {narrative.name}
          </span>
          {narrative.hot && (
            <span className="text-[10px] px-1.5 py-0.5 bg-red-500/20 text-red-400 rounded font-medium animate-pulse">
              HOT
            </span>
          )}
          <span className="text-white/30 text-sm hidden md:block">{narrative.desc}</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-white/50 text-sm font-mono">{narrative.staked.toLocaleString()} SOL</span>
          <span className={`text-sm font-mono font-medium ${narrative.change >= 0 ? "text-emerald-400" : "text-red-400"}`}>
            {narrative.change >= 0 ? "+" : ""}{narrative.change}%
          </span>
        </div>
      </div>
      <div className="h-1 bg-white/[0.04] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-[2000ms] ease-out"
          style={{ width: `${width}%`, background: narrative.color }}
        />
      </div>
    </div>
  );
}

function Ticker() {
  const items = [
    "AI AGENTS +34%", "MEMECOINS +67%", "RWA +12%", "DEPIN -5%",
    "L2 WARS +8%", "GAMEFI -12%", "TOTAL STAKED: 50,750 SOL",
    "ACTIVE BETTORS: 2,847", "NEXT SETTLEMENT: 14H 23M",
  ];
  return (
    <div className="overflow-hidden border-y border-white/[0.04] py-2 bg-white/[0.01]">
      <div className="flex animate-scroll whitespace-nowrap">
        {[...items, ...items].map((item, i) => (
          <span key={i} className="mx-8 text-xs font-mono text-white/25">{item}</span>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <main className="min-h-screen bg-[#08080c] text-white selection:bg-purple-500/30">
      <style jsx global>{`
        @keyframes scroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .animate-scroll { animation: scroll 30s linear infinite; }
        @keyframes fade-up { 0% { opacity: 0; transform: translateY(20px); } 100% { opacity: 1; transform: translateY(0); } }
        .fade-up { animation: fade-up 0.8s ease-out forwards; opacity: 0; }
        .fade-up-1 { animation-delay: 0.1s; }
        .fade-up-2 { animation-delay: 0.2s; }
        .fade-up-3 { animation-delay: 0.3s; }
        .fade-up-4 { animation-delay: 0.5s; }
      `}</style>

      {/* Nav — minimal */}
      <nav className="fixed top-0 w-full z-50 bg-[#08080c]/90 backdrop-blur-md">
        <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full bg-purple-500" />
            <span className="text-sm font-semibold tracking-wide">DEADPOOL</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#narratives" className="text-xs text-white/40 hover:text-white/80 transition tracking-wide">NARRATIVES</a>
            <a href="#how" className="text-xs text-white/40 hover:text-white/80 transition tracking-wide">HOW</a>
            <button className="text-xs bg-white text-black px-4 py-1.5 rounded-full font-medium hover:bg-white/90 transition">
              Connect
            </button>
          </div>
        </div>
      </nav>

      <Ticker />

      {/* Hero — typographic, not flashy */}
      <section className="pt-28 pb-16 px-6">
        <div className={`max-w-[1200px] mx-auto ${mounted ? "" : "opacity-0"}`}>
          <div className="fade-up fade-up-1">
            <p className="text-white/30 text-sm font-mono mb-6 tracking-wider">
              THE PREDICTION MARKET FOR NARRATIVES
            </p>
          </div>
          <h1 className="fade-up fade-up-2 text-[clamp(3rem,8vw,7rem)] font-black leading-[0.9] tracking-tight mb-8">
            Don&apos;t trade<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-purple-600">
              the chart.
            </span><br />
            Trade the<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white/80 to-white/40">
              narrative.
            </span>
          </h1>
          <div className="fade-up fade-up-3 flex items-center gap-6">
            <button className="bg-white text-black px-6 py-3 rounded-full font-semibold text-sm hover:bg-white/90 transition">
              Start betting →
            </button>
            <p className="text-white/30 text-sm max-w-xs">
              Stake on which narrative dominates Crypto Twitter this week. Early callers win more.
            </p>
          </div>

          {/* Stats row */}
          <div className="fade-up fade-up-4 grid grid-cols-3 gap-px mt-20 bg-white/[0.06] rounded-lg overflow-hidden max-w-lg">
            {[
              { label: "Total Staked", value: 50750, suffix: " SOL" },
              { label: "Active Bettors", value: 2847, suffix: "" },
              { label: "Settled Pools", value: 142, suffix: "" },
            ].map((s) => (
              <div key={s.label} className="bg-[#08080c] p-5 text-center">
                <div className="text-xl font-bold font-mono">
                  {mounted && <AnimatedCounter target={s.value} suffix={s.suffix} />}
                </div>
                <div className="text-[10px] text-white/30 mt-1 tracking-wider uppercase">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Narratives — the core of the page */}
      <section id="narratives" className="py-16 px-6">
        <div className="max-w-[1200px] mx-auto">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-2xl font-bold mb-1">This week&apos;s narratives</h2>
              <p className="text-white/30 text-sm">Settlement in 14h 23m · 6 active pools</p>
            </div>
            <div className="flex gap-2">
              <button className="text-xs px-3 py-1.5 bg-white/[0.06] rounded-full text-white/60 hover:bg-white/[0.1] transition">Trending</button>
              <button className="text-xs px-3 py-1.5 rounded-full text-white/30 hover:text-white/60 transition">Newest</button>
              <button className="text-xs px-3 py-1.5 rounded-full text-white/30 hover:text-white/60 transition">Ending Soon</button>
            </div>
          </div>
          <div className="space-y-6">
            {narratives
              .sort((a, b) => b.staked - a.staked)
              .map((n, i) => (
                <NarrativeBar key={n.id} narrative={n} rank={i} />
              ))}
          </div>
        </div>
      </section>

      {/* How — no cards, just clear text */}
      <section id="how" className="py-20 px-6 border-t border-white/[0.04]">
        <div className="max-w-[800px] mx-auto">
          <h2 className="text-2xl font-bold mb-12">How it works</h2>
          <div className="space-y-12">
            {[
              {
                num: "01",
                title: "Pick a narrative",
                text: "Each week, we track the dominant narratives on Crypto Twitter — AI, memecoins, RWA, L2s, whatever is moving. You pick which one you think will be the most discussed.",
              },
              {
                num: "02",
                title: "Stake your call",
                text: "Put SOL behind your conviction. The earlier you stake, the better your odds. Pool sizes shift in real-time as more people bet.",
              },
              {
                num: "03",
                title: "Algorithm settles",
                text: "At the end of each week, our algorithm scrapes engagement data across CT — mentions, likes, retweets, mindshare. The narrative with the most real engagement wins.",
              },
              {
                num: "04",
                title: "Winners get paid",
                text: "If you picked the winning narrative, you split the pool proportionally to your stake. Early bettors get a multiplier bonus.",
              },
            ].map((step) => (
              <div key={step.num} className="flex gap-8">
                <span className="text-white/10 font-mono text-sm pt-1 shrink-0">{step.num}</span>
                <div>
                  <h3 className="font-semibold mb-2">{step.title}</h3>
                  <p className="text-white/40 leading-relaxed">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA — understated */}
      <section className="py-20 px-6 border-t border-white/[0.04]">
        <div className="max-w-[600px] mx-auto text-center">
          <p className="text-white/20 text-sm font-mono mb-4">SEASON 12 LIVE NOW</p>
          <h2 className="text-4xl font-black mb-4">Call the meta.</h2>
          <p className="text-white/30 mb-8">The sharpest narrative callers on CT are already here.</p>
          <button className="bg-white text-black px-8 py-3 rounded-full font-semibold hover:bg-white/90 transition">
            Connect wallet →
          </button>
        </div>
      </section>

      {/* Footer — dead simple */}
      <footer className="border-t border-white/[0.04] py-6 px-6">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between text-xs text-white/20">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
            <span>Deadpool © 2026</span>
          </div>
          <div className="flex gap-6">
            <a href="https://x.com" className="hover:text-white/50 transition">X</a>
            <a href="#" className="hover:text-white/50 transition">Docs</a>
            <a href="#" className="hover:text-white/50 transition">GitHub</a>
          </div>
        </div>
      </footer>
    </main>
  );
}

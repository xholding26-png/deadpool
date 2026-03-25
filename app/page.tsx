export default function Home() {
  const narratives = [
    { name: "AI Agents", emoji: "🤖", staked: "12,450 SOL", change: "+34%", hot: true },
    { name: "RWA", emoji: "🏦", staked: "8,200 SOL", change: "+12%", hot: false },
    { name: "DePIN", emoji: "📡", staked: "6,800 SOL", change: "-5%", hot: false },
    { name: "Memecoins", emoji: "🐸", staked: "15,300 SOL", change: "+67%", hot: true },
    { name: "L2s", emoji: "⚡", staked: "4,100 SOL", change: "+8%", hot: false },
    { name: "GameFi", emoji: "🎮", staked: "3,900 SOL", change: "-12%", hot: false },
  ];

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-white">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 border-b border-purple-500/10 bg-[#0a0a0f]/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">💀</span>
            <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
              Deadpool
            </span>
          </div>
          <div className="flex items-center gap-6">
            <a href="https://x.com" target="_blank" className="text-gray-400 hover:text-white transition">𝕏</a>
            <button className="bg-purple-600 hover:bg-purple-500 px-5 py-2 rounded-lg font-medium transition">
              Connect Wallet
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 to-transparent" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px]" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-block px-4 py-1.5 bg-purple-500/10 border border-purple-500/20 rounded-full text-purple-300 text-sm mb-6">
            🔴 Live on Solana Devnet
          </div>
          <h1 className="text-6xl md:text-7xl font-black mb-6 leading-tight">
            Bet on{" "}
            <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 bg-clip-text text-transparent">
              Narratives
            </span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
            Predict which crypto narrative will dominate this week. Stake early, call the meta, earn rewards. The first prediction market for narratives, not prices.
          </p>
          <div className="flex gap-4 justify-center">
            <button className="bg-purple-600 hover:bg-purple-500 px-8 py-3.5 rounded-xl font-semibold text-lg transition shadow-lg shadow-purple-600/25">
              Start Betting
            </button>
            <button className="border border-gray-700 hover:border-gray-500 px-8 py-3.5 rounded-xl font-semibold text-lg transition text-gray-300">
              How It Works
            </button>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-16">
            How It <span className="text-purple-400">Works</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "01", icon: "🎯", title: "Pick a Narrative", desc: "Browse this week's trending narratives — AI, RWA, DePIN, memecoins, and more." },
              { step: "02", icon: "💰", title: "Stake Your Call", desc: "Put SOL behind the narrative you think will dominate Crypto Twitter this week." },
              { step: "03", icon: "🏆", title: "Win the Pool", desc: "An algorithm tracks real engagement data. The winning narrative's stakers split the pool." },
            ].map((item) => (
              <div key={item.step} className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-8 hover:border-purple-500/30 transition group">
                <div className="text-purple-500/40 font-mono text-sm mb-4">{item.step}</div>
                <div className="text-3xl mb-4">{item.icon}</div>
                <h3 className="text-xl font-bold mb-3 group-hover:text-purple-300 transition">{item.title}</h3>
                <p className="text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Narratives */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">
            This Week&apos;s <span className="text-purple-400">Narratives</span>
          </h2>
          <p className="text-gray-500 text-center mb-12">Live pools — stake now before odds shift</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {narratives.map((n) => (
              <div key={n.name} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-6 hover:border-purple-500/30 transition cursor-pointer group relative overflow-hidden">
                {n.hot && (
                  <div className="absolute top-3 right-3 px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded-full font-medium">
                    🔥 HOT
                  </div>
                )}
                <div className="text-3xl mb-3">{n.emoji}</div>
                <h3 className="text-lg font-bold mb-1 group-hover:text-purple-300 transition">{n.name}</h3>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-gray-500 text-sm">{n.staked} staked</span>
                  <span className={`text-sm font-medium ${n.change.startsWith("+") ? "text-green-400" : "text-red-400"}`}>
                    {n.change}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-gradient-to-b from-purple-900/30 to-transparent border border-purple-500/20 rounded-3xl p-12">
            <h2 className="text-4xl font-bold mb-4">Call the Meta. Get Paid.</h2>
            <p className="text-gray-400 mb-8">The sharpest narrative callers on CT are already here.</p>
            <button className="bg-purple-600 hover:bg-purple-500 px-8 py-3.5 rounded-xl font-semibold text-lg transition shadow-lg shadow-purple-600/25">
              Connect Wallet & Start
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] py-8 px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span>💀</span>
            <span className="text-gray-500">Deadpool © 2026</span>
          </div>
          <div className="flex gap-6 text-gray-500">
            <a href="https://x.com" className="hover:text-white transition">𝕏</a>
            <a href="#" className="hover:text-white transition">Docs</a>
          </div>
        </div>
      </footer>
    </main>
  );
}

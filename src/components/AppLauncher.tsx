interface AppLauncherProps {
  restaurantCount: number;
  dishCount: number;
  onLaunch: () => void;
}

export function AppLauncher({
  restaurantCount,
  dishCount,
  onLaunch,
}: AppLauncherProps) {
  return (
    <main className="launcher-stage relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10 text-[#171614]">
      <div className="launcher-glow launcher-glow-one" aria-hidden="true" />
      <div className="launcher-glow launcher-glow-two" aria-hidden="true" />

      <section className="launcher-frame relative z-10 mx-auto w-full max-w-6xl overflow-hidden rounded-[2rem] border border-white/70">
        <img
          src="src/assets/images/hero_culinary_spread_1796560413950.jpg"
          alt="Culinary spread background"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,250,242,.97)_0%,rgba(255,250,242,.88)_46%,rgba(255,250,242,.20)_100%)]" />

        <div className="relative grid min-h-[680px] items-center md:grid-cols-[58%_42%]">
          <div className="launcher-copy px-7 py-14 text-left sm:px-12 lg:px-16">
            <div className="launcher-kicker inline-flex items-center gap-2 rounded-full border border-[#E84A27]/20 bg-white/80 px-4 py-2 text-xs font-bold text-[#B93418] backdrop-blur-sm">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#E84A27]" />
              Your cravings, made unforgettable
            </div>

            <h1 className="mt-6 max-w-xl font-display text-5xl font-black leading-[0.96] text-[#171614] sm:text-6xl lg:text-7xl">
              Every bite deserves a little <span className="launcher-love">love.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-[#625C55] sm:text-lg">
              Explore joyful neighbourhood kitchens, meet fresh flavours, and turn every order into a delicious moment worth sharing.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onLaunch}
                className="launcher-open group inline-flex h-14 items-center gap-3 rounded-2xl bg-[#E84A27] px-7 text-base font-bold text-white shadow-[0_18px_35px_-14px_rgba(232,74,39,.85)] transition-all duration-300 hover:-translate-y-1 hover:scale-[1.03] hover:bg-[#CC3D20] active:scale-95 cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#171614]/20"
              >
                Enter the feast
                <span className="launcher-arrow" aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                onClick={onLaunch}
                className="inline-flex h-14 items-center rounded-2xl border border-white/90 bg-white/75 px-6 text-sm font-bold text-[#171614] backdrop-blur-md transition-all hover:-translate-y-1 hover:bg-white cursor-pointer"
              >
                Quick launch
              </button>
            </div>

            <div className="mt-9 text-sm text-[#625C55]">
              <p><strong className="text-[#171614]">4.9 loved by 12k+</strong><br />happy food explorers</p>
            </div>

            <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-[#777067]">
              {restaurantCount || 14} kitchens · {dishCount || 132} dishes · 5 neighbourhoods
            </p>
          </div>

          <div className="launcher-hero relative hidden h-full md:block" aria-label="Featured dishes">
            <div className="launcher-message launcher-message-three"><strong>4.9 rating</strong></div>
          </div>
        </div>
      </section>
    </main>
  );
}


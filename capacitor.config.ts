import type { CapacitorConfig } from "@capacitor/cli";

// Sowohl die Bundle-ID als auch der sichtbare App-Name sind produktneutral
// ("ClubTermine") — das Icon/App-Label auf dem Homescreen hängt nicht mehr
// an einem bestimmten Verein. Die eigentliche App-Oberfläche (Wordmark,
// Login-Screen etc.) bleibt weiterhin "The Padellers"-gebrandet, da dieser
// Deploy konkret für diesen Verein läuft.
const config: CapacitorConfig = {
  appId: "com.clubtermin.app",
  appName: "ClubTermine",
  webDir: "public",
  server: {
    url: "https://www.clubtermine.online",
    cleartext: false,
  },
  plugins: {
    // The native launch screen stays until the web page has drawn its own
    // intro overlay (LaunchIntro hides it) — no black gap in between.
    // launchShowDuration is only a safety net if the page never loads.
    SplashScreen: {
      launchAutoHide: true,
      launchShowDuration: 6000,
      launchFadeOutDuration: 0,
      backgroundColor: "#14223F",
      showSpinner: false,
    },
  },
  ios: {
    backgroundColor: "#14223F",
    // "never": WKWebView draws full-bleed (no native safe-area inset), so
    // page backgrounds reach the true screen edge. Content-level clearance
    // (status bar/notch/home indicator) is handled by CSS env(safe-area-inset-*)
    // instead — see AppHeader/IntroShell/BottomNav, plus viewport-fit=cover
    // in layout.tsx (required for env() to resolve to non-zero in WebKit).
    contentInset: "never",
  },
};

export default config;

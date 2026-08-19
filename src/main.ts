import { Game } from "@core/Game";

/**
 * main.ts
 * --------
 * Application bootstrap. Per the master spec, this should stay a thin
 * entry point — all real orchestration logic lives in Game.ts.
 */
async function bootstrap(): Promise<void> {
  const container = document.getElementById("app");
  if (!container) throw new Error("Missing #app container in index.html");

  const game = new Game(container);

  try {
    await game.init();
    game.start();
  } catch (error) {
    console.error("[main] Failed to initialize game:", error);
    const statusEl = document.getElementById("loading-status");
    if (statusEl) {
      statusEl.textContent = "Failed to load — check console for details.";
      statusEl.style.color = "#e07a5f";
    }
    return;
  }

  // Expose for debugging in dev builds only.
  if (import.meta.env.DEV) {
    (window as unknown as { __game: Game }).__game = game;
  }

  window.addEventListener("beforeunload", () => {
    game.dispose();
  });
}

bootstrap();

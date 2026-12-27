"use client";

export default function ThemeToggle() {
  function toggle() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("routa-theme", dark ? "dark" : "light");
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Cambiar modo claro u oscuro"
      title="Cambiar modo claro u oscuro"
      className="theme-toggle fixed bottom-4 right-4 z-40 w-11 h-11 rounded-full bg-white border border-gray-200 shadow-lg flex items-center justify-center text-lg"
    >
      <span className="theme-icon-light">🌙</span>
      <span className="theme-icon-dark">☀️</span>
    </button>
  );
}

import Link from "next/link";
import { ManifoldMark } from "./ManifoldMark";
import { ThemeToggle } from "./ThemeToggle";
import { SearchPalette } from "./SearchPalette";

export function Header() {
  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        backdropFilter: "saturate(150%) blur(8px)",
        background: "color-mix(in srgb, var(--paper) 82%, transparent)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div
        style={{
          maxWidth: 1180,
          margin: "0 auto",
          padding: "11px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 14,
        }}
      >
        <Link
          href="/"
          className="site-brand"
          style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", flexShrink: 0 }}
        >
          <ManifoldMark size={30} />
          <span
            className="font-display"
            style={{ fontSize: 20, fontWeight: 500, color: "var(--ink)" }}
          >
            manifold
          </span>
        </Link>

        <nav className="site-nav" style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <Link href="/learn/start-here" style={navLink}>
            Start here
          </Link>
          <Link href="/map" style={navLink}>
            Algorithms
          </Link>
          <Link href="/map#capstones" style={navLink}>
            Capstones
          </Link>
          <Link href="/practice" style={navLink}>
            Practice
          </Link>
          <SearchPalette />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

const navLink: React.CSSProperties = {
  fontSize: 14,
  color: "var(--muted)",
  textDecoration: "none",
};

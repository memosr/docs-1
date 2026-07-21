export function Footer() {
  return (
    <footer className="nava-footer">
      <p>Nava Developer Preview documentation</p>
      <nav aria-label="Documentation footer">
        <a href="/changelog">Changelog</a>
        <a href="/api/guardian">API</a>
        <a href="https://github.com/navalabs-dev">GitHub</a>
      </nav>
    </footer>
  )
}

export function OutlineFooter() {
  return (
    <div className="nava-outline-footer">
      <span>Developer Preview</span>
      <a href="/changelog">What changed?</a>
    </div>
  )
}

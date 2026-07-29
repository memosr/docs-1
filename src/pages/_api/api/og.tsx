import { Handler } from 'vocs/server'

export default function handler(request: Request) {
  return Handler.og(({ title, description }) => (
    <div
      style={{
        alignItems: 'stretch',
        background: '#161413',
        color: '#fffaf8',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Inter',
        height: '100%',
        justifyContent: 'space-between',
        padding: '72px 80px',
        width: '100%',
      }}
    >
      <div style={{ color: '#ff958d', display: 'flex', fontSize: 26, letterSpacing: 2 }}>
        NAVA · DEVELOPER PREVIEW
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div style={{ display: 'flex', fontSize: 66, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05 }}>
          {title}
        </div>
        <div style={{ color: '#c7bdb9', display: 'flex', fontSize: 30, lineHeight: 1.35, maxWidth: 940 }}>
          {description}
        </div>
      </div>
      <div style={{ alignItems: 'center', borderTop: '2px solid #453d3a', display: 'flex', fontSize: 24, justifyContent: 'space-between', paddingTop: 28 }}>
        <span>docs.navalabs.ai</span>
        <span style={{ color: '#ff958d' }}>Deterministic policy verdicts</span>
      </div>
    </div>
  )).fetch(request)
}

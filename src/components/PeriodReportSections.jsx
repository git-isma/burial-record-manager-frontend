import { periodSections, periodTitle } from '../utils/periodReportExport';

const table = { width: '100%', borderCollapse: 'collapse', fontSize: '14px' };
const cell = { padding: '8px 10px', borderBottom: '1px solid var(--border-color, #e5e7eb)', textAlign: 'left', verticalAlign: 'top' };

// On-screen period analysis: narrative + disclosure, age split, financials, voided detail.
export default function PeriodReportSections({ report }) {
  if (!report) return null;
  return (
    <div id="period-report-section" style={{ margin: '24px 0' }}>
      <h2 style={{ marginBottom: '12px' }}>{periodTitle(report)}</h2>

      <div style={{ background: 'var(--bg-card, #fff)', border: '1px solid var(--border-color, #e5e7eb)', borderRadius: '10px', padding: '16px 20px', marginBottom: '20px' }}>
        <h3 style={{ marginTop: 0 }}>Narrative Summary</h3>
        {report.narrative.map((p, i) => (
          <p key={i} style={{ lineHeight: 1.6, margin: '0 0 10px' }}>{p}</p>
        ))}
      </div>

      {periodSections(report).map((s) => (
        <div key={s.key} style={{ background: 'var(--bg-card, #fff)', border: '1px solid var(--border-color, #e5e7eb)', borderRadius: '10px', padding: '16px 20px', marginBottom: '16px', overflowX: 'auto' }}>
          <h3 style={{ marginTop: 0 }}>{s.title}</h3>
          <table style={table}>
            <thead>
              <tr>{s.head.map((h) => <th key={h} style={{ ...cell, fontWeight: 700 }}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {s.rows.map((row, i) => (
                <tr key={i}>{row.map((c, j) => <td key={j} style={cell}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
          {s.note && <p style={{ fontSize: '12px', opacity: 0.7, margin: '8px 0 0' }}>{s.note}</p>}
        </div>
      ))}
    </div>
  );
}

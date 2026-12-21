// Turns the /reports/period payload into plain tables, shared by the on-screen view and the PDF/Excel/CSV exports
// so every output shows identical numbers.
const kes = (n) => `KES ${Math.round(Number(n) || 0).toLocaleString('en-KE')}`;
const pct = (n, d) => (d ? `${Math.round((n / d) * 1000) / 10}%` : '0%');
const fmtDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '-');

export const periodSections = (r) => {
  if (!r) return [];
  const d = r.disclosure;
  const f = r.financial;
  const sections = [];

  sections.push({
    key: 'disclosure',
    title: 'Total Disclosure',
    head: ['Measure', 'Records', '% of total'],
    rows: [
      ['Total records captured', d.total, '100%'],
      ['Processed (verified & finalised)', d.processed, pct(d.processed, d.total)],
      ['Viable (valid & active: processed + awaiting verification)', d.viable, pct(d.viable, d.total)],
      ['   of which awaiting verification', d.pending, pct(d.pending, d.total)],
      ['Voided', d.voided, pct(d.voided, d.total)],
      ['Rejected', d.rejected, pct(d.rejected, d.total)],
    ],
    note: `Reconciliation: ${r.reconciliation.ok ? 'OK' : 'MISMATCH'}. ${r.reconciliation.note}`,
  });

  sections.push({
    key: 'age',
    title: 'Age Category Split',
    head: ['Age category', 'Records', '% of total'],
    rows: [...r.ageCategories.map((a) => [a.category, a.count, `${a.percent}%`]), ['Total', d.total, d.total ? '100%' : '0%']],
  });

  const sponsorText = f.outstandingSponsor.bySponsor.map((s) => `${s.sponsor}: ${kes(s.amount)}`).join('; ');
  sections.push({
    key: 'financial',
    title: 'Financial Rollup (viable records)',
    head: ['Item', 'Amount'],
    rows: [
      ['Total billed (burial & services, excl. waived)', kes(f.billed)],
      ['Total collected', kes(f.collected)],
      ['Outstanding from applicants', kes(f.outstandingSelf)],
      ['Outstanding from sponsoring mosques', `${kes(f.outstandingSponsor.total)}${sponsorText ? ` (${sponsorText})` : ''}`],
      [`Waived burials (${f.waived.count})`, `${kes(f.waived.value)} at standard fees`],
      ['Value of voided records (excluded above)', kes(r.voidedValue)],
    ],
  });
  sections.push({
    key: 'fin-status',
    title: 'Financials by Payment Status',
    head: ['Payment status', 'Records', 'Collected', 'Outstanding'],
    rows: [
      ...f.byPaymentStatus.map((s) => [s.status, s.count, kes(s.collected), kes(s.outstanding)]),
      ['Total', f.byPaymentStatus.reduce((a, s) => a + s.count, 0), kes(f.collected), kes(f.byPaymentStatus.reduce((a, s) => a + s.outstanding, 0))],
    ],
    note: `Record count ties to Viable (${d.viable}).`,
  });
  sections.push({
    key: 'fin-service',
    title: 'Billed by Service Type',
    head: ['Service', 'Records', 'Billed'],
    rows: f.byService.map((s) => [s.service, s.count, kes(s.billed)]),
  });

  sections.push({
    key: 'voided',
    title: 'Voided Records',
    head: ['Record No', 'Name', 'Category', 'Billed', 'Voided on', 'Voided by', 'Reason'],
    rows: r.voided.length
      ? r.voided.map((v) => [v.recordNumber, v.name, v.ageCategory, kes(v.amount), fmtDate(v.voidedAt), v.voidedBy || '-', v.reason])
      : [['No voided records in this period', '', '', '', '', '', '']],
  });
  return sections;
};

export const periodTitle = (r) => `Period Analysis (${r.period.label})`;

export const appendPeriodToCsv = (r) => {
  const q = (c) => `"${String(c ?? '').replace(/"/g, '""')}"`;
  let out = `\n${q(periodTitle(r))}\n`;
  periodSections(r).forEach((s) => {
    out += `\n${q(s.title)}\n${s.head.map(q).join(',')}\n`;
    s.rows.forEach((row) => { out += `${row.map(q).join(',')}\n`; });
    if (s.note) out += `${q(s.note)}\n`;
  });
  out += `\n${q('Narrative Summary')}\n`;
  r.narrative.forEach((p) => { out += `${q(p)}\n`; });
  return out;
};

export const appendPeriodToWorkbook = (XLSX, wb, r) => {
  const aoa = [[periodTitle(r)], []];
  periodSections(r).forEach((s) => {
    aoa.push([s.title], s.head, ...s.rows);
    if (s.note) aoa.push([s.note]);
    aoa.push([]);
  });
  aoa.push(['Narrative Summary'], ...r.narrative.map((p) => [p]));
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = [{ wch: 55 }, { wch: 28 }, { wch: 22 }, { wch: 18 }, { wch: 14 }, { wch: 14 }, { wch: 50 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Period Analysis');
};

// Adds the period analysis to a jsPDF doc starting on a new page. `addHeader` redraws the branded header.
export const appendPeriodToPdf = (pdf, autoTable, r, { margin, startY, brand, addHeader }) => {
  pdf.addPage();
  addHeader(pdf);
  let y = startY;
  const pageH = pdf.internal.pageSize.getHeight();
  const pageW = pdf.internal.pageSize.getWidth();
  const ensure = (need) => { if (y + need > pageH - 20) { pdf.addPage(); addHeader(pdf); y = startY; } };

  pdf.setFont('helvetica', 'bold'); pdf.setFontSize(13); pdf.setTextColor(...brand.primary);
  pdf.text(periodTitle(r), margin, y); y += 7;

  // Narrative first: reads as analysis, not a data dump
  pdf.setFont('helvetica', 'bold'); pdf.setFontSize(11); pdf.setTextColor(...brand.text);
  pdf.text('Narrative Summary', margin, y); y += 5;
  pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9.5);
  r.narrative.forEach((p) => {
    const lines = pdf.splitTextToSize(p, pageW - margin * 2);
    ensure(lines.length * 4.6 + 2);
    pdf.text(lines, margin, y); y += lines.length * 4.6 + 2;
  });
  y += 3;

  periodSections(r).forEach((s) => {
    ensure(30);
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(11); pdf.setTextColor(...brand.text);
    pdf.text(s.title, margin, y);
    autoTable(pdf, {
      startY: y + 2,
      head: [s.head],
      body: s.rows,
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2.2, overflow: 'linebreak', font: 'helvetica' },
      headStyles: { fillColor: brand.primary, textColor: brand.white, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [252, 253, 255] },
      margin: { top: startY, left: margin, right: margin, bottom: 20 },
      didDrawPage: (data) => { if (data.pageNumber > 1) addHeader(pdf); },
    });
    y = pdf.lastAutoTable.finalY + 3;
    if (s.note) {
      pdf.setFont('helvetica', 'italic'); pdf.setFontSize(8); pdf.setTextColor(...brand.subtext);
      pdf.text(s.note, margin, y + 2); y += 4;
    }
    y += 5;
  });
};

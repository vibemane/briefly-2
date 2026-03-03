import type { SummarizeResult } from './summarize';

export function toMarkdown(title: string, res: SummarizeResult) {
  const lines: string[] = [];
  lines.push(`# ${title || 'Briefly export'}`);
  lines.push('');
  lines.push('## Summary');
  for (const b of res.summaryBullets) lines.push(`- ${b}`);
  lines.push('');
  lines.push('## Decisions / Risks / Questions');
  if (res.decisionsAndRisks.length === 0) {
    lines.push('- (none detected)');
  } else {
    for (const d of res.decisionsAndRisks) {
      const tag = d.type === 'decision' ? 'Decision' : d.type === 'risk' ? 'Risk' : 'Question';
      lines.push(`- **${tag}:** ${d.text}`);
    }
  }
  lines.push('');
  lines.push('## Tasks');
  if (res.tasks.length === 0) {
    lines.push('- (none detected)');
  } else {
    for (const t of res.tasks) lines.push(`- [ ] ${t.text} _(confidence: ${t.confidence})_`);
  }
  lines.push('');
  return lines.join('\n');
}

export function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

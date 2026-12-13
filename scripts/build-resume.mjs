// Builds the resume downloads from resume/resume.tex into public/resume/:
//   Dev_Sanghani_Resume.pdf (pdflatex), .docx (pandoc) and .tex (a copy of the source).
//   npm run resume
// Needs pdflatex (MiKTeX or TeX Live) and pandoc on PATH.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const SRC = resolve('resume/resume.tex');
const OUT = resolve('public/resume');
const NAME = 'Dev_Sanghani_Resume';
mkdirSync(OUT, { recursive: true });

const tmp = mkdtempSync(join(tmpdir(), 'resume-'));
try {
  // Two passes so hyperref settles; -no-shell-escape keeps the TeX run from executing commands.
  for (let i = 0; i < 2; i++) {
    execFileSync('pdflatex', ['-interaction=nonstopmode', '-halt-on-error', '-no-shell-escape', `-output-directory=${tmp}`, SRC], { stdio: 'pipe' });
  }
  // TeX wraps log lines at 79 characters, so join them before looking for the page count.
  const log = readFileSync(join(tmp, 'resume.log'), 'latin1').replace(/\r?\n/g, '');
  if (!/Output written on .*\(1 page/.test(log)) throw new Error('Resume is not exactly 1 page. Trim resume/resume.tex.');
  copyFileSync(join(tmp, 'resume.pdf'), join(OUT, `${NAME}.pdf`));

  // Pandoc does not know \hfill or \textbullet, so turn them into separators Word readers can see.
  const tex = readFileSync(SRC, 'utf8').replaceAll('\\hfill', ' · ').replaceAll('\\textbullet{}', ' · ');
  const docxSrc = join(tmp, 'resume-docx.tex');
  writeFileSync(docxSrc, tex);
  // SOURCE_DATE_EPOCH=0 pins the docx dates to 1970 so they reveal nothing about when it was made.
  execFileSync('pandoc', [docxSrc, '-f', 'latex', '-t', 'docx', '-o', join(OUT, `${NAME}.docx`)], {
    stdio: 'pipe',
    env: { ...process.env, SOURCE_DATE_EPOCH: '0' },
  });

  copyFileSync(SRC, join(OUT, `${NAME}.tex`));
  console.log(`wrote ${OUT}/${NAME}.{pdf,docx,tex}`);
} catch (e) {
  if (e.code === 'ENOENT') console.error(`${e.path} is not installed or not on PATH.`);
  throw e;
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

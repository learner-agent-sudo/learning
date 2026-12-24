// Splits a point ("**Label:** First sentence. More. (cite)") into the parts the
// reader shows: a label, one short line, its citation, and the detail behind a
// tap. The words are not changed, only where they appear, except that an opening
// "s.90" is written out as "Section 90" once it starts a line.

import { plainText } from './text';

export interface Sentence {
  text: string;
  // A trailing "(17 U.S.C. § 106)" or "(good practice)", without its full stop.
  cite?: string;
}

export interface Point {
  label?: string;
  first: Sentence;
  rest: string[];
}

// Full stops that end an abbreviation, not a sentence.
const ABBR =
  /(?:^|[\s(."“])(?:v|vs|Inc|Ltd|Co|Corp|Cir|Cal|Ct|Supp|App|Rev|No|Nos|Art|Arts|s|ss|Sch|Pt|Div|Reg|Regs|para|paras|cf|cl|cls|al|Mr|Ms|Mrs|Dr|St|Int'l|Cap|Ch|Gen|Dept|Bros|Assn|Ass'n|Del|Tex|Mass|Ill|Fla|Wash|Super|Civ|Pub|ed|Jr|Sr|approx|incl|e\.g|i\.e|etc|Dist|Bus|Prof|Lab|Fed|Stat|p|pp|art|c|Bankr|Assocs|Tech|Sys|Indus|Labs|Mfg|Natl|Univ|Vol|vol|Ont|Alta|Que|[A-Z]|[A-Z]\.[A-Z]|U\.S\.C|S\.C)\.$/;

// A full stop, its closing marks, then a space and something that starts a sentence.
const BREAK = /[.?!](?:\]\]|["'”’)]|\*\*)*\s+(?=(?:\[\[|["'“‘(]|\*\*)*[A-Z0-9])/g;

const count = (s: string, ch: string) => s.split(ch).length - 1;

export function sentences(text: string): string[] {
  const out: string[] = [];
  let start = 0;
  let m: RegExpExecArray | null;
  const rx = new RegExp(BREAK.source, 'g');
  while ((m = rx.exec(text)) !== null) {
    if (text[m.index] === '.' && ABBR.test(text.slice(start, m.index + 1))) continue;
    const end = m.index + m[0].length;
    const part = text.slice(start, end);
    // Never break inside brackets or a glossary marker.
    if (count(part, '(') > count(part, ')') || count(part, '[[') > count(part, ']]')) continue;
    out.push(part.trim());
    start = end;
  }
  const last = text.slice(start).trim();
  if (last) out.push(last);
  return out;
}

// What makes a closing bracket a source or a status note rather than part of the sentence.
const CITE = /§|\d|\bs\.|\bss\.|reported; check|drafting inference|good practice|full text|Guidelines|Definition|Circular|Code/;

// A bracket set off by a space, so not the "(1)" of "s.4(1)".
const ASIDE = /\s\(((?:[^()]|\([^()]*\))*)\)/g;

/** Takes a closing "(...)" or run of them off a sentence when it is a citation or a status note. */
export function splitCite(sentence: string): Sentence {
  const end = sentence.replace(/[.]$/, '');
  if (!end.endsWith(')')) return { text: sentence };
  let at = end.length;
  const parts: string[] = [];
  while (at > 0 && end[at - 1] === ')') {
    let depth = 0;
    let i = at - 1;
    for (; i >= 0; i--) {
      if (end[i] === ')') depth++;
      else if (end[i] === '(' && --depth === 0) break;
    }
    // "s.13(4)" and "f(x)" belong to the words before them.
    if (i <= 0 || !/\s/.test(end[i - 1])) break;
    const inner = end.slice(i + 1, at - 1);
    if (!CITE.test(inner)) break;
    parts.unshift(inner);
    at = i;
    while (at > 0 && /\s/.test(end[at - 1])) at--;
  }
  const head = end.slice(0, at);
  if (!parts.length || plainText(head).length < 12 || count(head, '**') % 2 || count(head, '[[') !== count(head, ']]')) return { text: sentence };
  // With another source earlier in the sentence, each belongs beside its own words.
  if ([...head.matchAll(ASIDE)].some((m) => CITE.test(m[1]))) return { text: sentence };
  return { text: /[.?!]["'”’)]*$/.test(head) ? head : `${head}.`, cite: parts.join('; ') };
}

const LABEL = /^\*\*((?:\[\[[^\]]+\]\]|[^*])+?)(?::\*\*|\*\*:)\s*/;

/** The label and the sentences of a point, as they stand in the text. */
export function pointParts(raw: string): { label?: string; lines: string[] } {
  const m = LABEL.exec(raw);
  return { label: m?.[1].trim(), lines: sentences(m ? raw.slice(m[0].length) : raw) };
}

/** The label joined to the first sentence, then the rest: what the reading record compares. */
export function pointLines(raw: string): string[] {
  const { label, lines } = pointParts(raw);
  return [[label, lines[0]].filter(Boolean).join(': '), ...lines.slice(1)];
}

/** How a sentence starts when it opens a line of its own. */
function opening(s: string): string {
  const cited = s.replace(/^(ss?)\.(?=\d)/, (_, x: string) => (x === 's' ? 'Section ' : 'Sections '));
  return cited.charAt(0).toUpperCase() + cited.slice(1);
}

export function splitPoint(raw: string): Point {
  const { label, lines } = pointParts(raw);
  const [first = '', ...rest] = lines;
  return { label, first: splitCite(opening(first)), rest };
}

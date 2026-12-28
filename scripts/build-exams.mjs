import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { XMLParser } from 'fast-xml-parser';

const ROOT_DIR = process.cwd();
const DETHI_DIR = path.join(ROOT_DIR, 'dethi');
const OUTPUT_FILE = path.join(ROOT_DIR, 'src', 'generated', 'exams.json');
const MEDIA_OUT_DIR = path.join(ROOT_DIR, 'public', 'exam-media');

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  preserveOrder: true,
  trimValues: false,
});

function toArray(val) {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
}

function getAttr(node, attrName) {
  return node?.[':@']?.[`@_${attrName}`];
}

function getChildNodes(node) {
  if (!node || typeof node !== 'object') return [];
  const key = Object.keys(node).find((k) => k !== ':@');
  return key ? toArray(node[key]) : [];
}

function getTagName(node) {
  if (!node || typeof node !== 'object') return null;
  return Object.keys(node).find((k) => k !== ':@') || null;
}

const SUPERSCRIPT_MAP = {
  '0': '°',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
};

const SUBSCRIPT_MAP = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
};

function formatScriptText(text, vertAlign, prevText) {
  if (vertAlign === 'superscript') {
    // Special case: Vietnamese Geography uses superscript "0" as degree symbol "°" after numbers
    if (text.trim() === '0' && /\d\s*$/.test(prevText)) {
      return '°';
    }
    return text
      .split('')
      .map((ch) => (ch === '0' ? '⁰' : SUPERSCRIPT_MAP[ch] || ch))
      .join('');
  }
  if (vertAlign === 'subscript') {
    return text
      .split('')
      .map((ch) => SUBSCRIPT_MAP[ch] || ch)
      .join('');
  }
  return text;
}

function extractRunInfo(runNode, prevText) {
  const children = getChildNodes(runNode);
  let isUnderlined = false;
  let isHighlighted = false;
  let isColored = false;
  let vertAlign = null;
  let text = '';

  for (const ch of children) {
    const tag = getTagName(ch);
    if (tag === 'w:rPr') {
      for (const prop of getChildNodes(ch)) {
        const pTag = getTagName(prop);
        if (pTag === 'w:u') {
          const val = getAttr(prop, 'w:val');
          if (val !== 'none') isUnderlined = true;
        } else if (pTag === 'w:highlight') {
          const val = getAttr(prop, 'w:val');
          if (val && val !== 'none') isHighlighted = true;
        } else if (pTag === 'w:color') {
          const val = (getAttr(prop, 'w:val') || '').toUpperCase();
          if (val && val !== '000000' && val !== 'AUTO') isColored = true;
        } else if (pTag === 'w:vertAlign') {
          vertAlign = getAttr(prop, 'w:val') || null;
        }
      }
    } else if (tag === 'w:t') {
      for (const tChild of getChildNodes(ch)) {
        if (tChild['#text'] !== undefined) {
          text += String(tChild['#text']);
        }
      }
    } else if (tag === 'w:tab') {
      text += ' ';
    } else if (tag === 'w:br') {
      text += '\n';
    }
  }

  if (vertAlign && text) {
    text = formatScriptText(text, vertAlign, prevText);
  }

  return {
    text,
    marked: isUnderlined || isHighlighted || isColored,
  };
}

function extractParagraph(pNode) {
  const runs = [];
  let fullText = '';

  for (const ch of getChildNodes(pNode)) {
    const tag = getTagName(ch);
    if (tag === 'w:r') {
      const info = extractRunInfo(ch, fullText);
      if (info.text) {
        runs.push(info);
        fullText += info.text;
      }
    } else if (tag === 'w:hyperlink') {
      for (const hChild of getChildNodes(ch)) {
        if (getTagName(hChild) === 'w:r') {
          const info = extractRunInfo(hChild, fullText);
          if (info.text) {
            runs.push(info);
            fullText += info.text;
          }
        }
      }
    }
  }

  return {
    type: 'paragraph',
    text: fullText.replace(/\s+/g, ' ').trim(),
    runs,
  };
}

function extractTable(tblNode) {
  const rows = [];
  for (const ch of getChildNodes(tblNode)) {
    if (getTagName(ch) === 'w:tr') {
      const row = [];
      for (const cell of getChildNodes(ch)) {
        if (getTagName(cell) === 'w:tc') {
          const cellParts = [];
          for (const cellChild of getChildNodes(cell)) {
            if (getTagName(cellChild) === 'w:p') {
              const p = extractParagraph(cellChild);
              if (p.text) cellParts.push(p.text);
            }
          }
          row.push(cellParts.join(' '));
        }
      }
      if (row.length > 0) rows.push(row);
    }
  }
  return { type: 'table', rows };
}

async function parseDocxBlocks(filePath) {
  const buf = fs.readFileSync(filePath);
  const zip = await JSZip.loadAsync(buf);
  const docXml = await zip.file('word/document.xml')?.async('string');
  if (!docXml) throw new Error(`Cannot read word/document.xml in ${filePath}`);

  const parsed = xmlParser.parse(docXml);
  const docNode = parsed.find((n) => getTagName(n) === 'w:document');
  const bodyNode = getChildNodes(docNode).find((n) => getTagName(n) === 'w:body');

  const blocks = [];
  for (const child of getChildNodes(bodyNode)) {
    const tag = getTagName(child);
    if (tag === 'w:p') {
      const p = extractParagraph(child);
      if (p.text) blocks.push(p);
    } else if (tag === 'w:tbl') {
      const tbl = extractTable(child);
      if (tbl.rows.length > 0) blocks.push(tbl);
    }
  }
  return blocks;
}

function splitInlineOptions(paragraph) {
  const text = paragraph.text;
  // Detect markers A. B. C. D. at start or after punctuation/whitespace
  const regex = /(?:^|(?<=[\s.,;:?!]))([A-D])\.\s*/g;
  const matches = [];
  let m;
  while ((m = regex.exec(text)) !== null) {
    matches.push({ label: m[1], index: m.index, contentStart: m.index + m[0].length });
  }
  if (matches.length === 0) return [];

  // Build character-level marked map from runs
  const rawJoined = paragraph.runs.map((r) => r.text).join('');
  const markedOptionLetters = new Set();
  for (const run of paragraph.runs) {
    if (run.marked) {
      const optMatch = run.text.match(/\b([A-D])\./);
      if (optMatch) markedOptionLetters.add(optMatch[1]);
    }
  }

  const options = [];
  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].contentStart;
    const end = i + 1 < matches.length ? matches[i + 1].index : text.length;
    const optionText = text.slice(start, end).trim();
    const isMarked =
      markedOptionLetters.has(matches[i].label) ||
      (matches.length === 1 &&
        rawJoined.trim().length > 0 &&
        paragraph.runs.some((r) => r.marked && r.text.trim().length > 0));
    options.push({
      label: matches[i].label,
      text: optionText,
      autoMarked: isMarked,
    });
  }
  return options;
}

function parseExamFromBlocks(blocks, answersOverlay, fileMeta) {
  let title = fileMeta.fallbackTitle;
  let currentSection = null; // 'mcq' | 'tf' | 'short' | 'essay' | 'answerKey'

  const mcq = [];
  const trueFalse = [];
  const shortAnswer = [];
  const formulas = [];
  const essay = [];

  let currentMcq = null;
  let currentTf = null;
  let currentEssay = null;

  const flushMcq = () => {
    if (currentMcq) {
      const numStr = String(currentMcq.number);
      const overlay = answersOverlay?.mcq?.[numStr];
      if (!currentMcq.answer && overlay?.answer) {
        currentMcq.answer = overlay.answer;
      }
      if (overlay?.explanation) {
        currentMcq.explanation = overlay.explanation;
      }
      mcq.push(currentMcq);
      currentMcq = null;
    }
  };

  const flushTf = () => {
    if (currentTf) {
      const numStr = String(currentTf.number);
      const overlay = answersOverlay?.trueFalse?.[numStr];
      if (overlay) {
        for (const st of currentTf.statements) {
          const stOverlay = overlay[st.label];
          if (stOverlay) {
            if (st.answer === null && typeof stOverlay.answer === 'boolean') {
              st.answer = stOverlay.answer;
            }
            if (stOverlay.explanation) {
              st.explanation = stOverlay.explanation;
            }
          }
        }
      }
      trueFalse.push(currentTf);
      currentTf = null;
    }
  };

  const flushEssay = () => {
    if (currentEssay) {
      essay.push(currentEssay);
      currentEssay = null;
    }
  };

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];

    if (block.type === 'table') {
      if (currentSection === 'essay' && currentEssay) {
        currentEssay.tables.push(block.rows);
      } else if (currentSection === 'mcq' && currentMcq) {
        currentMcq.tables = currentMcq.tables || [];
        currentMcq.tables.push(block.rows);
      } else if (currentSection === 'tf' && currentTf) {
        currentTf.tables = currentTf.tables || [];
        currentTf.tables.push(block.rows);
      }
      continue;
    }

    const text = block.text;
    const upper = text.toUpperCase();

    // Skip decorative end markers
    if (/^[.…\-\s]*HẾT[.…\-\s]*$/i.test(text)) {
      continue;
    }

    // Detect document title before first section
    if (!currentSection && !upper.startsWith('PHẦN ')) {
      if (i === 0) {
        title = text;
      }
      continue;
    }

    // Detect section headers
    if (/^PHẦN\s+I[.\s:–-]/i.test(text) && !/^PHẦN\s+II/i.test(text) && !/^PHẦN\s+III/i.test(text) && !/^PHẦN\s+IV/i.test(text)) {
      flushMcq();
      flushTf();
      flushEssay();
      currentSection = 'mcq';
      continue;
    }
    if (/^PHẦN\s+II[.\s:–-]/i.test(text) && !/^PHẦN\s+III/i.test(text)) {
      flushMcq();
      flushTf();
      flushEssay();
      currentSection = 'tf';
      continue;
    }
    if (/^PHẦN\s+III[.\s:–-]/i.test(text)) {
      flushMcq();
      flushTf();
      flushEssay();
      currentSection = 'short';
      continue;
    }
    if (/^PHẦN\s+IV[.\s:–-]/i.test(text)) {
      flushMcq();
      flushTf();
      flushEssay();
      currentSection = 'essay';
      continue;
    }

    // Parse MCQ section
    if (currentSection === 'mcq') {
      const qMatch = text.match(/^Câu\s+(\d+)\s*[:.]\s*(.*)$/i);
      if (qMatch) {
        flushMcq();
        currentMcq = {
          id: `${fileMeta.examId}-mcq-${qMatch[1]}`,
          number: Number(qMatch[1]),
          prompt: qMatch[2].trim(),
          options: [],
          answer: null,
          explanation: '',
        };
        continue;
      }

      if (currentMcq) {
        const opts = splitInlineOptions(block);
        if (opts.length > 0) {
          for (const opt of opts) {
            currentMcq.options.push({ label: opt.label, text: opt.text });
            if (opt.autoMarked && !currentMcq.answer) {
              currentMcq.answer = opt.label;
            }
          }
        } else if (currentMcq.options.length === 0) {
          currentMcq.prompt = `${currentMcq.prompt}\n${text}`.trim();
        }
      }
      continue;
    }

    // Parse True/False section
    if (currentSection === 'tf') {
      const qMatch = text.match(/^Câu\s+(\d+)\s*[:.]\s*(.*)$/i);
      if (qMatch) {
        flushTf();
        currentTf = {
          id: `${fileMeta.examId}-tf-${qMatch[1]}`,
          number: Number(qMatch[1]),
          prompt: qMatch[2].trim(),
          passage: [],
          statements: [],
        };
        continue;
      }

      if (currentTf) {
        const stMatch = text.match(/^([a-d])\)\s*(.*)$/i);
        if (stMatch) {
          currentTf.statements.push({
            label: stMatch[1].toLowerCase(),
            text: stMatch[2].trim(),
            answer: null,
            explanation: '',
          });
        } else if (currentTf.statements.length === 0) {
          currentTf.passage.push(text);
        }
      }
      continue;
    }

    // Parse Short Answer / Formulas section
    if (currentSection === 'short') {
      const qMatch = text.match(/^Câu\s+(\d+)\s*[:.]\s*(.*)$/i);
      if (qMatch) {
        const numStr = qMatch[1];
        const overlay = answersOverlay?.shortAnswer?.[numStr];
        shortAnswer.push({
          id: `${fileMeta.examId}-sa-${numStr}`,
          number: Number(numStr),
          prompt: qMatch[2].trim(),
          answer: overlay?.answer ?? '',
          explanation: overlay?.explanation ?? '',
        });
      } else if (shortAnswer.length > 0) {
        shortAnswer[shortAnswer.length - 1].prompt += `\n${text}`;
      } else {
        // Formula / study guide note
        const clean = text.replace(/^[-•–]\s*/, '').trim();
        if (clean) formulas.push(clean);
      }
      continue;
    }

    // Parse Essay section
    if (currentSection === 'essay') {
      const qMatch = text.match(/^Câu\s+(\d+)\s*[:.]\s*(.*)$/i);
      if (qMatch) {
        flushEssay();
        currentEssay = {
          id: `${fileMeta.examId}-essay-${qMatch[1]}`,
          number: Number(qMatch[1]),
          prompt: qMatch[2].trim(),
          tableTitle: '',
          tables: [],
          subPrompt: '',
          hints: [],
        };
        continue;
      }

      if (currentEssay) {
        if (/^[-•–]\s+/.test(text)) {
          currentEssay.hints.push(text.replace(/^[-•–]\s+/, '').trim());
        } else if (currentEssay.tables.length > 0 && currentEssay.hints.length === 0) {
          currentEssay.subPrompt = currentEssay.subPrompt
            ? `${currentEssay.subPrompt}\n${text}`
            : text;
        } else if (currentEssay.tables.length === 0 && currentEssay.hints.length === 0) {
          currentEssay.tableTitle = currentEssay.tableTitle
            ? `${currentEssay.tableTitle}\n${text}`
            : text;
        } else {
          currentEssay.hints.push(text);
        }
      }
    }
  }

  flushMcq();
  flushTf();
  flushEssay();

  return {
    id: fileMeta.examId,
    subjectId: fileMeta.subjectId,
    title,
    sourceFile: fileMeta.relativePath,
    defaultDurationMinutes: fileMeta.defaultDurationMinutes,
    mcq,
    trueFalse,
    shortAnswer,
    formulas,
    essay,
    stats: {
      mcqCount: mcq.length,
      trueFalseCount: trueFalse.length,
      shortAnswerCount: shortAnswer.length,
      formulaCount: formulas.length,
      essayCount: essay.length,
      answeredMcqCount: mcq.filter((q) => Boolean(q.answer)).length,
      answeredTfCount: trueFalse.filter((q) => q.statements.every((s) => typeof s.answer === 'boolean')).length,
    },
  };
}

async function main() {
  if (!fs.existsSync(DETHI_DIR)) {
    console.error(`Không tìm thấy thư mục: ${DETHI_DIR}`);
    process.exit(1);
  }

  const subjectsConfigPath = path.join(DETHI_DIR, 'subjects.json');
  const subjectsConfig = fs.existsSync(subjectsConfigPath)
    ? JSON.parse(fs.readFileSync(subjectsConfigPath, 'utf-8'))
    : {};

  const entries = fs.readdirSync(DETHI_DIR, { withFileTypes: true });
  const subjects = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const subjectId = entry.name;
    const subjectDir = path.join(DETHI_DIR, subjectId);
    const meta = subjectsConfig[subjectId] || {
      name: subjectId.toUpperCase(),
      shortName: subjectId,
      description: `Đề cương và đề ôn thi môn ${subjectId} Khối 10.`,
      icon: 'book-open',
      accent: 'blue',
      defaultDurationMinutes: 45,
    };

    const files = fs
      .readdirSync(subjectDir)
      .filter((f) => f.toLowerCase().endsWith('.docx') && !f.startsWith('~$'))
      .sort();

    const exams = [];
    for (const file of files) {
      const fullPath = path.join(subjectDir, file);
      const baseName = file.replace(/\.docx$/i, '');
      const examId = `${subjectId}-${baseName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      const answersPath = path.join(subjectDir, `${baseName}.answers.json`);
      const answersOverlay = fs.existsSync(answersPath)
        ? JSON.parse(fs.readFileSync(answersPath, 'utf-8'))
        : null;

      const blocks = await parseDocxBlocks(fullPath);
      const exam = parseExamFromBlocks(blocks, answersOverlay, {
        examId,
        subjectId,
        fallbackTitle: baseName.replace(/_/g, ' '),
        relativePath: `dethi/${subjectId}/${file}`,
        defaultDurationMinutes: meta.defaultDurationMinutes || 45,
      });

      exams.push(exam);
      console.log(
        `[sync-exams] ${subjectId}/${file}: ${exam.stats.mcqCount} MCQ (${exam.stats.answeredMcqCount} có đáp án), ${exam.stats.trueFalseCount} Đúng/Sai (${exam.stats.answeredTfCount} có đáp án), ${exam.stats.formulaCount} công thức, ${exam.stats.essayCount} tự luận`
      );
    }

    if (exams.length === 0) {
      console.log(`[sync-exams] ${subjectId}: chưa có tệp đề thi (.docx)`);
    }

    subjects.push({
      id: subjectId,
      name: meta.name,
      shortName: meta.shortName,
      description: meta.description,
      icon: meta.icon,
      accent: meta.accent,
      exams,
    });
  }

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.mkdirSync(MEDIA_OUT_DIR, { recursive: true });

  const payload = {
    generatedAt: new Date().toISOString(),
    schoolName: 'Trường THPT Cái Bè',
    grade: 'Khối 10',
    subjects,
  };

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(payload, null, 2), 'utf-8');
  console.log(`[sync-exams] Đã xuất dữ liệu thành công → ${path.relative(ROOT_DIR, OUTPUT_FILE)}`);
}

main().catch((err) => {
  console.error('[sync-exams] Lỗi:', err);
  process.exit(1);
});

export type CsvQuestionRow = {
  id: number;
  title: string;
  tag?: string;
};

const CSV_HEADER = 'id,title,tag';

function escapeCsvCell(value: string): string {
  const needsQuotes = /[",\r\n]/.test(value);
  const escaped = value.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

export function exportQuestionsToCsv(rows: CsvQuestionRow[]): string {
  const lines = [CSV_HEADER];

  for (const row of rows) {
    const line = [
      String(row.id),
      escapeCsvCell(row.title),
      escapeCsvCell(row.tag ?? ''),
    ].join(',');
    lines.push(line);
  }

  return lines.join('\r\n');
}

function splitCsvLines(input: string): string[][] {
  const normalized = input.replace(/^\uFEFF/, '');
  const records: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];

    if (inQuotes) {
      if (ch === '"') {
        if (normalized[i + 1] === '"') {
          currentCell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        currentCell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentCell);
      currentCell = '';
    } else if (ch === '\r') {
      if (normalized[i + 1] === '\n') {
        i++;
      }
      currentRow.push(currentCell);
      records.push(currentRow);
      currentRow = [];
      currentCell = '';
    } else if (ch === '\n') {
      currentRow.push(currentCell);
      records.push(currentRow);
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += ch;
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell);
    records.push(currentRow);
  }

  return records.filter((row) => row.some((cell) => cell.trim() !== ''));
}

export function importQuestionsFromCsv(csvText: string): CsvQuestionRow[] {
  const records = splitCsvLines(csvText);
  if (records.length === 0) return [];

  const [header, ...dataRows] = records;
  const normalizedHeader = header.map((col) => col.trim().toLowerCase());
  const idIdx = normalizedHeader.indexOf('id');
  const titleIdx = normalizedHeader.indexOf('title');
  const tagIdx = normalizedHeader.indexOf('tag');

  if (idIdx === -1 || titleIdx === -1) {
    throw new Error('CSV inválido: faltan las columnas obligatorias id y title.');
  }

  return dataRows.map((cols, index) => {
    const rawId = (cols[idIdx] ?? '').trim();
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error(`Fila ${index + 2}: id inválido "${rawId}".`);
    }

    const title = (cols[titleIdx] ?? '').trim();
    if (!title) {
      throw new Error(`Fila ${index + 2}: title vacío.`);
    }

    const tag = tagIdx >= 0 ? (cols[tagIdx] ?? '').trim() : '';
    return tag ? { id, title, tag } : { id, title };
  });
}
import JSZip from 'jszip';

export interface ExportableFile {
  path: string;
  content: string;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadSingleFile(path: string, content: string): void {
  const filename = path.split('/').pop() || 'arquivo.txt';
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  downloadBlob(blob, filename);
}

export async function downloadZipBundle(
  files: ExportableFile[],
  rootFolderName: string,
  zipFilename: string,
): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder(rootFolderName) || zip;

  for (const file of files) {
    const cleanPath = file.path.replace(/^\/+/, '');
    root.file(cleanPath, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(blob, zipFilename);
}

function getSafeDelimiter(content: string): string {
  let marker = 'AGENDAPRO_EOF';
  while (content.includes(marker)) {
    marker += '_X';
  }
  return marker;
}

export function downloadTermuxScript(
  files: ExportableFile[],
  rootFolderName: string,
  scriptFilename: string,
): void {
  const lines: string[] = [
    '#!/usr/bin/env bash',
    'set -e',
    `ROOT_DIR="${rootFolderName}"`,
    'echo "Criando estrutura do projeto em ./$ROOT_DIR ..."',
    'mkdir -p "$ROOT_DIR"',
    '',
  ];

  for (const file of files) {
    const cleanPath = file.path.replace(/^\/+/, '');
    const parts = cleanPath.split('/');
    if (parts.length > 1) {
      const dir = parts.slice(0, -1).join('/');
      lines.push(`mkdir -p "$ROOT_DIR/${dir}"`);
    }
    const delimiter = getSafeDelimiter(file.content);
    const normalized = file.content.endsWith('\n') ? file.content : `${file.content}\n`;
    lines.push(`cat << '${delimiter}' > "$ROOT_DIR/${cleanPath}"`);
    lines.push(normalized.slice(0, -1));
    lines.push(delimiter);
    lines.push('');
  }

  lines.push(`echo "Concluido! Arquivos criados em ./${rootFolderName}"`);
  lines.push(`echo "Execute: cd ${rootFolderName} && ls -la"`);

  const scriptContent = lines.join('\n');
  const blob = new Blob([scriptContent], { type: 'text/x-shellscript;charset=utf-8' });
  downloadBlob(blob, scriptFilename);
}

import { saveAs } from 'file-saver'
import JSZip from 'jszip'

function toCSV(rows: Record<string, string>[]): string {
  if (rows.length === 0) return ''
  const headers = Object.keys(rows[0])
  return [
    headers.join(','),
    ...rows.map(row =>
      headers
        .map(h => {
          const val = row[h] ?? ''
          const needsQuoting = val.includes(',') || val.includes('"') || val.includes('\n')
          return needsQuoting ? `"${val.replace(/"/g, '""')}"` : val
        })
        .join(','),
    ),
  ].join('\n')
}

export function downloadAsCSV(rows: Record<string, string>[], filename: string): void {
  if (rows.length === 0) return
  const blob = new Blob([toCSV(rows)], { type: 'text/csv;charset=utf-8;' })
  saveAs(blob, filename)
}

export async function downloadChunkedCSV(
  rows: Record<string, string>[],
  baseFilename: string,
  chunkSize: number,
): Promise<void> {
  if (rows.length === 0) return

  if (rows.length <= chunkSize) {
    downloadAsCSV(rows, baseFilename)
    return
  }

  const zip = new JSZip()
  const name = baseFilename.replace(/\.csv$/i, '')
  const totalChunks = Math.ceil(rows.length / chunkSize)

  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize)
    const chunkNum = Math.floor(i / chunkSize) + 1
    zip.file(`${name}_part${chunkNum}_of_${totalChunks}.csv`, toCSV(chunk))
  }

  const blob = await zip.generateAsync({ type: 'blob' })
  saveAs(blob, `${name}_chunked.zip`)
}

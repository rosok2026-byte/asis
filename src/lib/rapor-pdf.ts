export function makeRaporPdf(lines: string[][]) {
  const wrappedLines = lines.flatMap((row) => {
    const text = row.join(' | ').replaceAll('·', ' - ').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replaceAll('\\', '\\\\').replaceAll('(', '\\(').replaceAll(')', '\\)').replace(/[^\x20-\x7E]/g, '?')
    return text.match(/.{1,75}/g) ?? ['']
  })
  const pages: string[] = []
  for (let start = 0; start < Math.max(1, wrappedLines.length); start += 36) {
    let content = 'BT /F1 10 Tf 48 790 Td\n'
    for (const [index, text] of wrappedLines.slice(start, start + 36).entries()) {
      if (index) content += '0 -14 Td\n'
      content += `(${text}) Tj\n`
    }
    content += 'ET'
    pages.push(content)
  }

  const objects: string[] = []
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>'
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  const pageRefs: string[] = []
  for (const [index, content] of pages.entries()) {
    const streamId = 4 + index * 2
    const pageId = streamId + 1
    const length = Buffer.byteLength(content, 'ascii')
    objects[streamId] = `<< /Length ${length} >>\nstream\n${content}\nendstream`
    objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${streamId} 0 R >>`
    pageRefs.push(`${pageId} 0 R`)
  }
  objects[2] = `<< /Type /Pages /Kids [${pageRefs.join(' ')}] /Count ${pageRefs.length} >>`
  let output = '%PDF-1.4\n'
  const offsets = [0]
  for (let id = 1; id < objects.length; id++) {
    offsets[id] = Buffer.byteLength(output, 'ascii')
    output += `${id} 0 obj\n${objects[id]}\nendobj\n`
  }
  const xref = Buffer.byteLength(output, 'ascii')
  output += `xref\n0 ${objects.length}\n0000000000 65535 f \n`
  for (let id = 1; id < objects.length; id++) output += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`
  output += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  return Buffer.from(output, 'ascii')
}

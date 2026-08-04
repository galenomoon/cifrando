import { pdf, Document } from '@react-pdf/renderer'
import { CifraPDFDocument, CifraPDFPages, CoverPage, TocPage, calculatePageMap } from './cifra-document'
import type { CifraPDFData } from './cifra-document'

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export async function downloadCifraPDF(cifra: CifraPDFData, transposeOffset = 0): Promise<void> {
  const blob = await pdf(
    <CifraPDFDocument cifra={cifra} transposeOffset={transposeOffset} />
  ).toBlob()
  triggerDownload(blob, `${cifra.title || 'cifra'}.pdf`)
}

export async function downloadListPDF({
  cifras,
  listName,
  columns,
}: {
  cifras: CifraPDFData[]
  listName: string
  columns: 1 | 2
}): Promise<void> {
  const pageMap = calculatePageMap(cifras, columns)
  const blob = await pdf(
    <Document>
      <CoverPage listName={listName} songCount={cifras.length} />
      <TocPage cifras={cifras} pageMap={pageMap} />
      {cifras.map((cifra, index) => (
        <CifraPDFPages key={index} cifra={cifra} transposeOffset={0} columns={columns} index={index} />
      ))}
    </Document>
  ).toBlob()
  triggerDownload(blob, `${listName || 'lista'}.pdf`)
}

import { pdf, Document } from '@react-pdf/renderer'
import { CifraPDFDocument, CifraPDFPages } from './cifra-document'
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

export async function downloadListPDF(cifras: CifraPDFData[]): Promise<void> {
  const blob = await pdf(
    <Document>
      {cifras.map((cifra, i) => (
        <CifraPDFPages key={i} cifra={cifra} transposeOffset={0} />
      ))}
    </Document>
  ).toBlob()
  triggerDownload(blob, 'cifras.pdf')
}

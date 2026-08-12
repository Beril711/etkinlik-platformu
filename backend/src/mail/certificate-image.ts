import * as path from 'path';
// sharp'ın paket tipleri (ESM/CJS) TS'in module resolution modunda çakışabildiği için
// düz require() ile alınıyor — çalışma zamanında hiçbir fark yaratmıyor.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const sharp = require('sharp');

export interface CertificateImageParams {
  participantName: string;
  eventName: string;
  eventDate: string;
  organizerName: string;
  organizerTitle: string;
}

const TEMPLATE_PATH = path.join(__dirname, 'assets', 'certificate-template.png');

// Beril'in onayladığı 2000x1414 boyutlu boş şablon üzerinde ölçülmüş koordinatlar.
const CANVAS_WIDTH = 2000;
const CANVAS_HEIGHT = 1414;
const CENTER_X = 1000;

const COLORS = {
  wine: '#6B1622',
  ink: '#1B1916',
  graphite: '#57524B',
};

function escapeXml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Verilen font boyutu için yaklaşık karakter genişliğine göre metni satırlara böler.
 * SVG/librsvg gerçek metin ölçümü döndürmediği için serif fontlar için makul bir
 * ortalama karakter genişliği (fontSize'ın ~0.52 katı) kullanılır.
 */
function wrapText(text: string, fontSize: number, maxWidth: number): string[] {
  const avgCharWidth = fontSize * 0.52;
  const maxCharsPerLine = Math.max(10, Math.floor(maxWidth / avgCharWidth));
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxCharsPerLine && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Statik sertifika şablonunun üzerine katılımcı adı, etkinlik/tarih paragrafı ve
 * organizatör bilgisini basıp tek bir PNG buffer olarak döndürür.
 */
export async function generateCertificateBuffer(params: CertificateImageParams): Promise<Buffer> {
  const participantName = escapeXml(params.participantName);
  const organizerName = escapeXml(params.organizerName);
  const organizerTitle = escapeXml(params.organizerTitle.toUpperCase());

  const paragraphText = `${params.eventName} etkinliğine kaydınız başarıyla alınmıştır. Sizi ${params.eventDate} tarihinde aramızda görmekten mutluluk duyacağız.`;
  const paragraphLines = wrapText(paragraphText, 36, 1500).map(escapeXml);
  const paragraphStartY = 830 - (paragraphLines.length - 1) * 27;
  const paragraphLineHeight = 54;

  const paragraphTspans = paragraphLines
    .map((line, i) => `<tspan x="${CENTER_X}" y="${paragraphStartY + i * paragraphLineHeight}">${line}</tspan>`)
    .join('');

  const svg = `
    <svg width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <text x="${CENTER_X}" y="655" text-anchor="middle"
        font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="600"
        font-size="76" fill="${COLORS.wine}">${participantName}</text>

      <text text-anchor="middle" font-family="Georgia, 'Times New Roman', serif"
        font-size="36" fill="${COLORS.ink}" line-height="1.5">${paragraphTspans}</text>

      <text x="${CENTER_X}" y="1245" text-anchor="middle"
        font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="600"
        font-size="48" fill="${COLORS.ink}">${organizerName}</text>

      <text x="${CENTER_X}" y="1300" text-anchor="middle"
        font-family="Arial, Helvetica, sans-serif" font-size="22" letter-spacing="3"
        fill="${COLORS.graphite}">${organizerTitle}</text>
    </svg>
  `;

  return sharp(TEMPLATE_PATH)
    .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
    .png()
    .toBuffer();
}
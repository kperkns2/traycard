import { jsPDF } from 'jspdf'
import QRCode from 'qrcode'
import { getTexture, getLiquid } from './constants'

const CARD_W = 4   // inches
const CARD_H = 6   // inches
const DPI = 96

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return [r, g, b]
}

async function drawCard(doc, resident, facility, xOff, yOff, cropMarks = true, printedAt = null) {
  const W = CARD_W
  const H = CARD_H
  const margin = 0.15

  // Background
  doc.setFillColor(255, 255, 255)
  doc.rect(xOff, yOff, W, H, 'F')

  // Crop marks
  if (cropMarks) {
    doc.setDrawColor(180, 180, 180)
    doc.setLineWidth(0.01)
    const mk = 0.12
    // corners
    const corners = [
      [xOff, yOff], [xOff + W, yOff], [xOff, yOff + H], [xOff + W, yOff + H]
    ]
    corners.forEach(([cx, cy]) => {
      const dx = cx === xOff ? 1 : -1
      const dy = cy === yOff ? 1 : -1
      doc.line(cx + dx * mk, cy, cx + dx * mk * 2.5, cy)
      doc.line(cx, cy + dy * mk, cx, cy + dy * mk * 2.5)
    })
  }

  const dp = resident.diet_profile || {}
  const texture = getTexture(dp.texture_level)
  const liquid = getLiquid(dp.liquid_consistency)

  // Left column: photo placeholder (40% of card width)
  const photoW = W * 0.38
  const photoH = photoW * 1.1
  const photoX = xOff + margin
  const photoY = yOff + margin

  const cx = photoX + photoW / 2

  if (resident.photo) {
    // Draw actual photo, clipped to rounded rect via a white border overlay
    doc.addImage(resident.photo, 'JPEG', photoX, photoY, photoW, photoH)
    // Rounded corner overlay (white corners to simulate rounding — simple approach)
    doc.setDrawColor(255, 255, 255)
    doc.setLineWidth(0.03)
    doc.roundedRect(photoX, photoY, photoW, photoH, 0.08, 0.08, 'S')
  } else {
    // Silhouette placeholder
    doc.setFillColor(230, 230, 230)
    doc.roundedRect(photoX, photoY, photoW, photoH, 0.08, 0.08, 'F')
    const headR = photoW * 0.16
    doc.setFillColor(180, 180, 180)
    doc.circle(cx, photoY + photoH * 0.28, headR, 'F')
    doc.ellipse(cx, photoY + photoH * 0.65, photoW * 0.22, photoH * 0.25, 'F')
    doc.setFontSize(7)
    doc.setTextColor(160, 160, 160)
    doc.text('PHOTO', cx, photoY + photoH + 0.12, { align: 'center' })
  }

  // Right column
  const rightX = xOff + photoW + margin * 2.2
  const rightW = W - photoW - margin * 3
  let curY = yOff + margin + 0.05

  // Name
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.setTextColor(20, 20, 20)
  const fullName = `${resident.first_name} ${resident.last_name}`
  const nameLines = doc.splitTextToSize(fullName, rightW)
  doc.text(nameLines, rightX, curY + 0.22)
  curY += nameLines.length * 0.26

  // Room
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(13)
  doc.setTextColor(90, 90, 90)
  doc.text(`Room ${resident.room_number}`, rightX, curY + 0.17)
  curY += 0.25

  // Divider
  doc.setDrawColor(220, 220, 220)
  doc.setLineWidth(0.015)
  doc.line(rightX, curY, rightX + rightW, curY)
  curY += 0.12

  // Texture badge
  if (texture) {
    const [tr, tg, tb] = hexToRgb(texture.bg)
    const [tr2, tg2, tb2] = hexToRgb(texture.hex)
    doc.setFillColor(tr, tg, tb)
    doc.roundedRect(rightX, curY, rightW, 0.24, 0.04, 0.04, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    doc.setTextColor(tr2, tg2, tb2)
    doc.text(`TEXTURE: ${texture.label.toUpperCase()}`, rightX + 0.08, curY + 0.165)
    curY += 0.3
  }

  // Liquid badge
  if (liquid) {
    const [lr, lg, lb] = hexToRgb(liquid.bg)
    const [lr2, lg2, lb2] = hexToRgb(liquid.hex)
    doc.setFillColor(lr, lg, lb)
    doc.roundedRect(rightX, curY, rightW, 0.24, 0.04, 0.04, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    doc.setTextColor(lr2, lg2, lb2)
    doc.text(`LIQUIDS: ${liquid.label.toUpperCase()}`, rightX + 0.08, curY + 0.165)
    curY += 0.35
  }

  // Allergies — safety critical
  const allergies = dp.allergies || []
  doc.setFillColor(254, 226, 226)
  doc.roundedRect(rightX, curY, rightW, allergies.length > 0 ? 0.32 : 0.24, 0.04, 0.04, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  if (allergies.length > 0) {
    doc.setTextColor(153, 27, 27)
    doc.text('ALLERGIES:', rightX + 0.08, curY + 0.14)
    doc.setFontSize(7.5)
    const allergyText = allergies.join(', ')
    const allergyLines = doc.splitTextToSize(allergyText, rightW - 0.16)
    doc.text(allergyLines, rightX + 0.08, curY + 0.27)
    curY += 0.1 + allergyLines.length * 0.13 + 0.22
  } else {
    doc.setFontSize(7.5)
    doc.setTextColor(153, 27, 27)
    doc.text('No known allergies', rightX + 0.08, curY + 0.165)
    curY += 0.3
  }
  curY += 0.08

  // Intolerances
  const intolerances = dp.intolerances || []
  if (intolerances.length > 0) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7.5)
    doc.setTextColor(50, 50, 50)
    doc.text('Intolerances:', rightX, curY + 0.12)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7)
    doc.setTextColor(80, 80, 80)
    const lines = doc.splitTextToSize(intolerances.join(', '), rightW)
    doc.text(lines, rightX, curY + 0.23)
    curY += 0.14 + lines.length * 0.12
  }

  // Preferences
  const preferences = dp.preferences || []
  if (preferences.length > 0) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7.5)
    doc.setTextColor(50, 50, 50)
    doc.text('Preferences:', rightX, curY + 0.12)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7)
    doc.setTextColor(80, 80, 80)
    const lines = doc.splitTextToSize(preferences.join(', '), rightW)
    doc.text(lines, rightX, curY + 0.23)
    curY += 0.14 + lines.length * 0.12
  }

  // Portion notes
  if (dp.portion_notes) {
    doc.setFont('helvetica', 'bolditalic')
    doc.setFontSize(7)
    doc.setTextColor(60, 60, 60)
    const lines = doc.splitTextToSize(`Notes: ${dp.portion_notes}`, rightW)
    doc.text(lines, rightX, curY + 0.12)
    curY += lines.length * 0.12 + 0.04
  }

  // Special instructions
  if (dp.special_instructions) {
    doc.setFont('helvetica', 'italic')
    doc.setFontSize(7)
    doc.setTextColor(60, 60, 60)
    const lines = doc.splitTextToSize(`Special: ${dp.special_instructions}`, rightW)
    doc.text(lines, rightX, curY + 0.12)
    curY += lines.length * 0.12
  }

  // QR Code (bottom-left, under photo)
  const qrY = photoY + photoH + 0.22
  const qrSize = photoW * 0.7
  try {
    const qrDataUrl = await QRCode.toDataURL(
      `https://traycard.app/r/${resident.id}`,
      { width: 80, margin: 0, color: { dark: '#222222', light: '#ffffff' } }
    )
    doc.addImage(qrDataUrl, 'PNG', photoX + (photoW - qrSize) / 2, qrY, qrSize, qrSize)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(5)
    doc.setTextColor(140, 140, 140)
    doc.text('scan for profile', photoX + photoW / 2, qrY + qrSize + 0.1, { align: 'center' })
  } catch (e) {
    // QR optional
  }

  // Footer strip
  const footerY = yOff + H - 0.22
  doc.setFillColor(245, 245, 245)
  doc.rect(xOff, footerY, W, 0.22, 'F')
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(6)
  doc.setTextColor(120, 120, 120)
  const updatedStr = dp.updated_at
    ? `Updated: ${new Date(dp.updated_at).toLocaleDateString()}`
    : ''
  const printedStr = printedAt
    ? `Printed: ${new Date(printedAt).toLocaleDateString()}`
    : ''
  const centerStr = [updatedStr, printedStr].filter(Boolean).join('  ·  ')
  doc.text(facility?.name || '', xOff + margin, footerY + 0.145)
  doc.text(centerStr, xOff + W / 2, footerY + 0.145, { align: 'center' })
  if (facility?.address) {
    const addr = doc.splitTextToSize(facility.address, W * 0.4)
    doc.text(addr[0], xOff + W - margin, footerY + 0.145, { align: 'right' })
  }
}

// mode: 'save' | 'preview'
export async function generatePDF(residents, facility, filename = 'tray_cards.pdf', mode = 'save') {
  const printedAt = new Date().toISOString()
  const doc = new jsPDF({ unit: 'in', format: 'letter', orientation: 'portrait' })

  for (let i = 0; i < residents.length; i++) {
    const posOnPage = i % 2
    if (posOnPage === 0 && i > 0) doc.addPage()
    const xOff = (8.5 - CARD_W) / 2
    const yOff = posOnPage === 0 ? 0.35 : 0.35 + CARD_H + 0.55
    await drawCard(doc, residents[i], facility, xOff, yOff, true, printedAt)
  }

  if (mode === 'preview') return doc.output('bloburl')
  doc.save(filename)
}

export async function generateSinglePDF(resident, facility, mode = 'save') {
  const printedAt = new Date().toISOString()
  const doc = new jsPDF({ unit: 'in', format: [CARD_W, CARD_H], orientation: 'portrait' })
  await drawCard(doc, resident, facility, 0, 0, false, printedAt)
  if (mode === 'preview') return doc.output('bloburl')
  const name = `${resident.first_name}_${resident.last_name}_tray_card.pdf`
  doc.save(name)
}

import jsPDF from "jspdf";
import { drawCard, loadCardFonts, CARD_W } from "./drawCard";
import { toHindiName } from "./transliterateHindi";

const PAGE_W = 210; // mm
const PRINT_PIXELS = 2480; // A4 width at 300 dpi

export async function createInvitationPdf(guest) {
  const pdfGuest = { ...guest, name: toHindiName(guest.name) };
  await loadCardFonts(`${pdfGuest.name} ${pdfGuest.address || ""}`);
  const scale = PRINT_PIXELS / CARD_W;
  let pdf;
  // 3 pages: cover (guest name), invitation details, programme
  for (let page = 0; page < 3; page++) {
    const card = drawCard(document.createElement("canvas"), pdfGuest, scale, page);
    const cardHeight = (PAGE_W * card.height) / card.width;
    if (page === 0) pdf = new jsPDF({ unit: "mm", format: [PAGE_W, cardHeight], compress: true });
    else pdf.addPage([PAGE_W, cardHeight]);
    pdf.addImage(card.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, PAGE_W, cardHeight, undefined, "FAST");
  }
  return pdf;
}

export function pdfFileName(name) {
  // \p{M} keeps Hindi matras in the file name
  const safe = name.trim().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
  return `Wedding-Invitation-${safe || "Guest"}.pdf`;
}

export async function downloadInvitationPdf(guest) {
  const pdf = await createInvitationPdf(guest);
  pdf.save(pdfFileName(guest.name));
}

// Opens the phone's share sheet with the PDF attached. Returns false if unsupported.
export async function shareInvitationPdf(guest) {
  const pdf = await createInvitationPdf(guest);
  const file = new File([pdf.output("blob")], pdfFileName(guest.name), { type: "application/pdf" });
  if (!navigator.canShare?.({ files: [file] })) {
    pdf.save(file.name);
    return false;
  }
  try {
    await navigator.share({ files: [file], title: "Wedding Invitation" });
  } catch (error) {
    if (error.name === "NotAllowedError") pdf.save(file.name); // tap expired while building
    else if (error.name !== "AbortError") throw error;
  }
  return true;
}

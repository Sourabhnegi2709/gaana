import jsPDF from "jspdf";
import detailsPage from "../assets/1.jpeg";
import invitationPage from "../assets/2.jpeg";
import portraitPage from "../assets/3.jpeg";
import { drawCard, loadCardFonts, CARD_W } from "./drawCard";

export const artworkPages = [detailsPage, invitationPage, portraitPage];

const PAGE_W = 210; // mm
const PRINT_PIXELS = 2480; // A4 width at 300 dpi

async function loadArtwork(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to load invitation page: ${url}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const bitmap = await createImageBitmap(new Blob([bytes], { type: "image/jpeg" }), {
    imageOrientation: "none",
  });
  const size = { bytes, width: bitmap.width, height: bitmap.height };
  bitmap.close();
  return size;
}

function addPage(pdf, width, height) {
  pdf.addPage([PAGE_W, height], height >= PAGE_W ? "portrait" : "landscape");
}

export async function createInvitationPdf(guest) {
  await loadCardFonts(`${guest.name} ${guest.address || ""}`);
  const card = drawCard(document.createElement("canvas"), guest, PRINT_PIXELS / CARD_W);

  const cardHeight = (PAGE_W * card.height) / card.width;
  const pdf = new jsPDF({ unit: "mm", format: [PAGE_W, cardHeight], compress: true });
  pdf.addImage(card.toDataURL("image/png"), "PNG", 0, 0, PAGE_W, cardHeight, undefined, "FAST");

  // The original JPEG bytes go straight into the PDF (no re-compression),
  // and each page takes the picture's own shape (no white borders, no stretching).
  for (const art of await Promise.all(artworkPages.map(loadArtwork))) {
    const height = (PAGE_W * art.height) / art.width;
    addPage(pdf, PAGE_W, height);
    pdf.addImage(art.bytes, "JPEG", 0, 0, PAGE_W, height);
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

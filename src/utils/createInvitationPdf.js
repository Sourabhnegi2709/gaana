import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import detailsPage from "../assets/1.jpeg";
import invitationPage from "../assets/2.jpeg";
import portraitPage from "../assets/3.jpeg";

const artworkPages = [detailsPage, invitationPage, portraitPage];

export async function downloadInvitationPdf(cardElement, guestName) {
  if (!cardElement) {
    throw new Error("Invitation card is not available for PDF generation");
  }

  await document.fonts?.ready;
  await Promise.all(
    Array.from(cardElement.querySelectorAll("img")).map((image) =>
      image.complete
        ? Promise.resolve()
        : new Promise((resolve, reject) => {
            image.onload = resolve;
            image.onerror = () => reject(new Error("Invitation artwork failed to load"));
          }),
    ),
  );

  const cardCanvas = await html2canvas(cardElement, {
    scale: 3,
    useCORS: true,
    allowTaint: false,
    backgroundColor: "#ffffff",
    logging: false,
    windowWidth: cardElement.scrollWidth,
    windowHeight: cardElement.scrollHeight,
  });

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 6;
  const cardImageWidth = cardCanvas.width;
  const cardImageHeight = cardCanvas.height;
  const cardScale = Math.min(
    (pageWidth - margin * 2) / cardImageWidth,
    (pageHeight - margin * 2) / cardImageHeight,
  );
  const cardWidth = cardImageWidth * cardScale;
  const cardHeight = cardImageHeight * cardScale;

  pdf.addImage(
    cardCanvas.toDataURL("image/png"),
    "PNG",
    (pageWidth - cardWidth) / 2,
    (pageHeight - cardHeight) / 2,
    cardWidth,
    cardHeight,
  );

  for (const artworkUrl of artworkPages) {
    const response = await fetch(artworkUrl);
    if (!response.ok) {
      throw new Error(`Failed to load invitation page: ${artworkUrl}`);
    }

    const artworkBytes = new Uint8Array(await response.arrayBuffer());
    const artworkBitmap = await createImageBitmap(
      new Blob([artworkBytes], { type: "image/jpeg" }),
      { imageOrientation: "none" },
    );
    const isPortrait = artworkBitmap.height >= artworkBitmap.width;
    const artworkPixelWidth = artworkBitmap.width;
    const artworkPixelHeight = artworkBitmap.height;
    artworkBitmap.close();

    pdf.addPage("a4", isPortrait ? "portrait" : "landscape");
    const artworkPageWidth = pdf.internal.pageSize.getWidth();
    const artworkPageHeight = pdf.internal.pageSize.getHeight();
    const artworkScale = Math.min(
      artworkPageWidth / artworkPixelWidth,
      artworkPageHeight / artworkPixelHeight,
    );
    const artworkWidth = artworkPixelWidth * artworkScale;
    const artworkHeight = artworkPixelHeight * artworkScale;

    pdf.addImage(
      artworkBytes,
      "JPEG",
      (artworkPageWidth - artworkWidth) / 2,
      (artworkPageHeight - artworkHeight) / 2,
      artworkWidth,
      artworkHeight,
      undefined,
      "NONE",
    );
  }

  const safeName = guestName.trim().replace(/[^\p{L}\p{N}]+/gu, "-") || "Guest";
  pdf.save(`Wedding-Invitation-${safeName}.pdf`);
}

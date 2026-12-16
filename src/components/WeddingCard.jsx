import { useEffect, useRef } from "react";
import { WEDDING_DETAILS as W } from "../constants";
import { drawCard, loadCardFonts } from "../utils/drawCard";

// The preview is drawn by the same code as the PDF, so both always match.
export default function WeddingCard({ name = "Guest", address = "" }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const paint = () => !cancelled && drawCard(canvasRef.current, { name, address }, 1.5);
    paint();
    loadCardFonts(`${name} ${address}`).then(paint);
    return () => {
      cancelled = true;
    };
  }, [name, address]);

  return (
    <canvas
      ref={canvasRef}
      className="inv-card"
      role="img"
      aria-label={`${W.groom} & ${W.bride}, ${W.date}, ${W.time}, ${W.venue}, ${W.city}. आमंत्रित: ${name}`}
    />
  );
}

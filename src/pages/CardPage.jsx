import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import WeddingCard from "../components/WeddingCard";
import { WEDDING_DETAILS as W } from "../constants";
import { artworkPages, downloadInvitationPdf, shareInvitationPdf } from "../utils/createInvitationPdf";
import { downloadIcs, googleCalendarUrl, inviteLink, mapUrl, rsvpUrl, whatsappUrl } from "../utils/invite";

function Countdown() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (now === null) return <p className="inv-heading">शुभ घड़ी में बस</p>;

  const left = Math.floor((new Date(W.startsAt) - now) / 1000);
  if (left <= 0) return <p className="inv-heading">शुभ घड़ी आ गई है! 🎉</p>;

  const parts = [
    [Math.floor(left / 86400), "दिन"],
    [Math.floor(left / 3600) % 24, "घंटे"],
    [Math.floor(left / 60) % 60, "मिनट"],
    [left % 60, "सेकंड"],
  ];
  return (
    <>
      <p className="inv-heading">शुभ घड़ी में बस</p>
      <div className="inv-count">
        {parts.map(([value, label]) => (
          <div key={label}>
            <strong>{String(value).padStart(2, "0")}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function Petals() {
  return (
    <div className="inv-petals" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 57) % 100}%`,
            animationDelay: `${-(i * 1.3)}s`,
            animationDuration: `${9 + (i % 5) * 2}s`,
          }}
        />
      ))}
    </div>
  );
}

function Gallery() {
  const [open, setOpen] = useState(null);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e) => {
      const n = artworkPages.length;
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i + 1) % n);
      if (e.key === "ArrowLeft") setOpen((i) => (i + n - 1) % n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <section className="inv-section">
      <p className="inv-heading">हमारी झलकियाँ</p>
      <div className="inv-gallery">
        {artworkPages.map((src, i) => (
          <button key={src} onClick={() => setOpen(i)} aria-label={`Open photo ${i + 1}`}>
            <img src={src} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      {open !== null && (
        <div className="inv-lightbox" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <img src={artworkPages[open]} alt={`Photo ${open + 1}`} />
          <button aria-label="Close" autoFocus>×</button>
        </div>
      )}
    </section>
  );
}

export default function CardPage() {
  const [searchParams] = useSearchParams();
  const name = searchParams.get("name")?.trim() || "Guest";
  const address = searchParams.get("address") || "";
  const [opened, setOpened] = useState(false);
  const [busy, setBusy] = useState("");

  const run = async (label, task) => {
    setBusy(label);
    try {
      await task({ name, address });
    } catch (error) {
      console.error(error);
      alert("PDF generate नहीं हो पाई। कृपया दोबारा कोशिश करें।");
    } finally {
      setBusy("");
    }
  };

  if (!opened) {
    return (
      <main className="inv-page inv-center">
        <Petals />
        <button className="inv-envelope" onClick={() => setOpened(true)}>
          <span className="inv-flap" />
          <span className="inv-seal">
            {[...W.groom][0]}
            <small>&</small>
            {[...W.bride][0]}
          </span>
          <span className="inv-to">
            <small>सप्रेम</small>
            {name}
          </span>
        </button>
        <p className="inv-hint">निमंत्रण खोलने के लिए छुएँ</p>
      </main>
    );
  }

  return (
    <main className="inv-page">
      <Petals />
      <div className="inv-wrap inv-reveal">
        <WeddingCard name={name} address={address} />

        <div className="inv-actions">
          <button className="inv-btn gold" disabled={!!busy} onClick={() => run("download", downloadInvitationPdf)}>
            {busy === "download" ? "PDF बन रहा है..." : "⬇ Download PDF"}
          </button>
          <button className="inv-btn" disabled={!!busy} onClick={() => run("share", shareInvitationPdf)}>
            {busy === "share" ? "तैयार हो रहा है..." : "Share PDF"}
          </button>
          <a className="inv-btn" href={whatsappUrl(name, inviteLink(name, address))} target="_blank" rel="noreferrer">
            WhatsApp पर भेजें
          </a>
        </div>

        <section className="inv-section">
          <Countdown />
        </section>

        <section className="inv-section">
          <p className="inv-heading">समारोह स्थल</p>
          <p className="inv-place">{W.venue}, {W.city}</p>
          <div className="inv-actions">
            <a className="inv-btn gold" href={mapUrl} target="_blank" rel="noreferrer">📍 रास्ता देखें</a>
            <a className="inv-btn" href={googleCalendarUrl} target="_blank" rel="noreferrer">Google Calendar</a>
            <button className="inv-btn" onClick={downloadIcs}>फ़ोन कैलेंडर</button>
          </div>
        </section>

        <Gallery />

        {W.rsvpPhone && (
          <section className="inv-section">
            <p className="inv-heading">क्या आप आएँगे?</p>
            <div className="inv-actions">
              <a className="inv-btn gold" href={rsvpUrl(name, true)} target="_blank" rel="noreferrer">हाँ, ज़रूर</a>
              <a className="inv-btn" href={rsvpUrl(name, false)} target="_blank" rel="noreferrer">नहीं आ पाएँगे</a>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

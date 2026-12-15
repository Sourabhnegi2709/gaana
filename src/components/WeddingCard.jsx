import { useRef, useState } from "react";
import { WEDDING_DETAILS } from "../constants";
import { downloadInvitationPdf } from "../utils/createInvitationPdf";

export default function WeddingCard({ name = "Guest", address = "", showDownload = true }) {
  const cardRef = useRef(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const downloadPDF = async () => {
    if (!cardRef.current) return;

    setIsGenerating(true);

    try {
      await downloadInvitationPdf(cardRef.current, name);
    } catch (error) {
      console.error("Failed to generate invitation PDF", error);
      alert("PDF generate nahi ho paayi. Kripya dobara koshish karein.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Card */}
      <div
        ref={cardRef}
        className="relative bg-white rounded-3xl shadow-2xl overflow-hidden border border-rose-100"
      >
        {/* Top bar */}
        <div className="h-3 bg-gradient-to-r from-rose-400 via-pink-400 to-amber-300"></div>

        <div className="p-8 text-center devanagari-text">
          <p className="text-rose-500 tracking-[0.25em] text-xs uppercase mb-3">
            Together with their families
          </p>

          <h1 className="text-4xl font-serif text-gray-800">{WEDDING_DETAILS.groom}</h1>
          <p className="text-2xl text-rose-400 font-light my-1">&</p>
          <h1 className="text-4xl font-serif text-gray-800 mb-6">{WEDDING_DETAILS.bride}</h1>

          <div className="w-16 h-px bg-rose-300 mx-auto mb-6"></div>

          <p className="text-gray-600 italic text-[15px]">{WEDDING_DETAILS.message}</p>

          {/* Date & Venue */}
          <div className="bg-rose-50 rounded-2xl p-5 mt-6 mb-6">
            <p className="text-lg font-medium text-gray-800">{WEDDING_DETAILS.date}</p>
            <p className="text-gray-600 mt-1">{WEDDING_DETAILS.time}</p>
            <p className="text-gray-600 mt-3 text-sm leading-relaxed">
              {WEDDING_DETAILS.venue}
              <br />
              {WEDDING_DETAILS.city}
            </p>
          </div>

          {/* Guest Info */}
          <div className="border-t border-dashed border-rose-200 pt-5">
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
              Invited with love
            </p>
            <p className="text-xl font-semibold text-rose-600">{name}</p>
            {address && (
              <p className="text-sm text-gray-600 mt-2 leading-relaxed whitespace-pre-line">
                {address}
              </p>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="h-3 bg-gradient-to-r from-amber-300 via-pink-400 to-rose-400"></div>
      </div>

      {/* Download Button */}
      {showDownload && (
        <button
          onClick={downloadPDF}
          disabled={isGenerating}
          className="mt-6 w-full py-3.5 bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white rounded-xl font-medium transition shadow-lg flex items-center justify-center gap-2"
        >
          {isGenerating ? "PDF बन रहा है..." : "Download PDF Invitation"}
        </button>
      )}
    </div>
  );
}
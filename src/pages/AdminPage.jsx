import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import WeddingCard from "../components/WeddingCard";
import { ADMIN_PASSWORD } from "../constants";
import { downloadInvitationPdf } from "../utils/createInvitationPdf";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const cardRef = useRef(null);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
    } else {
      alert("Incorrect password");
    }
  };

  const generatePDF = async () => {
    if (!name.trim()) {
      alert("Please enter guest name");
      return;
    }

    setIsGenerating(true);

    try {
      await downloadInvitationPdf(cardRef.current, name);
    } catch (err) {
      console.error("Failed to generate invitation PDF", err);
      alert("Failed to generate PDF");
    } finally {
      setIsGenerating(false);
    }
  };

  const generateLink = () => {
    if (!name.trim()) {
      alert("Please enter guest name");
      return;
    }

    const params = new URLSearchParams({
      name: name.trim(),
      address: address.trim(),
    });

    const link = `${window.location.origin}/card?${params.toString()}`;
    setGeneratedLink(link);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(generatedLink);
    alert("Link copied to clipboard!");
  };

  // Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm"
        >
          <h2 className="text-2xl font-bold text-center mb-6">Admin Access</h2>
          <input
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 mb-4 focus:outline-none focus:ring-2 focus:ring-rose-400"
          />
          <button
            type="submit"
            className="w-full bg-rose-500 hover:bg-rose-600 text-white py-3 rounded-lg font-medium"
          >
            Login
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-lg p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800">Generate Invitation</h1>
          <button
            onClick={() => navigate("/")}
            className="text-sm text-rose-500 hover:underline"
          >
            View Card →
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Guest Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Mr. & Mrs. Sharma"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address
            </label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House No, Street, City, Pincode"
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={generatePDF}
              disabled={isGenerating}
              className="flex-1 bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white py-3 rounded-lg font-medium transition"
            >
              {isGenerating ? "Generating..." : "Download PDF"}
            </button>

            <button
              onClick={generateLink}
              className="flex-1 bg-gray-800 hover:bg-gray-900 text-white py-3 rounded-lg font-medium transition"
            >
              Generate Link
            </button>
          </div>

          {/* Generated Link */}
          {generatedLink && (
            <div className="mt-4 p-4 bg-rose-50 rounded-xl border border-rose-200">
              <p className="text-sm text-gray-600 mb-2">Shareable Link:</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={generatedLink}
                  className="flex-1 bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm"
                />
                <button
                  onClick={copyLink}
                  className="bg-gray-800 text-white px-4 rounded-lg text-sm"
                >
                  Copy
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hidden card for PDF generation */}
      <div className="fixed -left-[9999px] top-0 pointer-events-none">
        <div ref={cardRef}>
          <WeddingCard name={name || "Guest"} address={address} showDownload={false} />
        </div>
      </div>
    </div>
  );
}
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import WeddingCard from "../components/WeddingCard";
import { ADMIN_PASSWORD } from "../constants";
import { artworkPages, downloadInvitationPdf } from "../utils/createInvitationPdf";
import { copyText, downloadFile, inviteLink, whatsappUrl } from "../utils/invite";

const STORE = "wedding-guests";

function loadGuests() {
  try {
    return JSON.parse(localStorage.getItem(STORE)) || [];
  } catch {
    return [];
  }
}

// Shows each artwork's real size, so blurry source images are easy to spot
function ArtworkCheck() {
  const [sizes, setSizes] = useState({});
  return (
    <div className="inv-check">
      {artworkPages.map((src, i) => {
        const s = sizes[i];
        return (
          <figure key={src}>
            <img
              src={src}
              alt={`Artwork ${i + 1}`}
              onLoad={({ target }) =>
                setSizes((old) => ({ ...old, [i]: [target.naturalWidth, target.naturalHeight] }))
              }
            />
            <figcaption>
              {i + 1}.jpeg {s && `${s[0]}×${s[1]}`}
              <br />
              {s && (Math.min(...s) >= 1600 ? "✅ Sharp" : "⚠️ Low for print")}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => sessionStorage.getItem("wedding-admin") === "1");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [bulk, setBulk] = useState("");
  const [search, setSearch] = useState("");
  const [guests, setGuests] = useState(loadGuests);
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(guests));
    } catch {
      /* storage blocked: the list lasts until the page closes */
    }
  }, [guests]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(id);
  }, [toast]);

  const addGuests = (list) =>
    setGuests((old) => {
      const key = (g) => `${g.name}|${g.address}`;
      const seen = new Set(old.map(key));
      const fresh = list.filter((g) => !seen.has(key(g)) && seen.add(key(g)));
      return [...fresh, ...old];
    });

  const current = () => {
    const guest = { name: name.trim(), address: address.trim() };
    if (!guest.name) setToast("Please enter guest name");
    return guest.name ? guest : null;
  };

  const download = async (guest) => {
    if (!guest) return;
    setBusy(guest.name);
    try {
      await downloadInvitationPdf(guest);
      addGuests([guest]);
    } catch (error) {
      console.error(error);
      setToast("Failed to generate PDF");
    } finally {
      setBusy("");
    }
  };

  const copyLink = async (guest) => {
    if (!guest) return;
    addGuests([guest]);
    if (await copyText(inviteLink(guest.name, guest.address))) setToast("Link copied");
  };

  const sendWhatsApp = (guest) => {
    if (!guest) return;
    addGuests([guest]);
    window.open(whatsappUrl(guest.name, inviteLink(guest.name, guest.address)), "_blank", "noopener");
  };

  const addBulk = () => {
    const list = bulk
      .split("\n")
      .map((line) => {
        const [n, ...rest] = line.split("|");
        return { name: n.trim(), address: rest.join("|").trim() };
      })
      .filter((g) => g.name);
    addGuests(list);
    setBulk("");
    setToast(`${list.length} guest(s) added`);
  };

  const exportCsv = () => {
    // a leading = + - @ would run as a formula in Excel
    const cell = (v) => `"${v.replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const rows = guests.map((g) => [g.name, g.address, inviteLink(g.name, g.address)].map(cell).join(","));
    downloadFile("﻿" + ["Name,Address,Link", ...rows].join("\r\n"), "text/csv;charset=utf-8", "guests.csv");
  };

  if (!isAuthenticated) {
    return (
      <main className="inv-page inv-center">
        <form
          className="inv-panel inv-login"
          onSubmit={(e) => {
            e.preventDefault();
            if (password !== ADMIN_PASSWORD) return setToast("Incorrect password");
            sessionStorage.setItem("wedding-admin", "1");
            setIsAuthenticated(true);
          }}
        >
          <h2>Admin Access</h2>
          <input type="password" placeholder="Enter Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className="inv-btn gold" type="submit">Login</button>
          {toast && <p role="alert">{toast}</p>}
        </form>
      </main>
    );
  }

  const shown = guests.filter((g) => `${g.name} ${g.address}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <main className="inv-page">
      <div className="inv-admin">
        <div className="inv-panel">
          <div className="inv-row inv-between">
            <h2>Generate Invitation</h2>
            <button className="inv-small" onClick={() => navigate(name.trim() ? inviteLink(name, address).replace(window.location.origin, "") : "/")}>
              View Card →
            </button>
          </div>
          <label>Guest Name *
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. श्री एवं श्रीमती शर्मा" maxLength={60} />
          </label>
          <label>Address
            <textarea rows={3} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House No, Street, City, Pincode" maxLength={160} />
          </label>
          <div className="inv-row">
            <button className="inv-btn gold" disabled={!!busy} onClick={() => download(current())}>
              {busy ? "Generating..." : "Download PDF"}
            </button>
            <button className="inv-btn solid" onClick={() => copyLink(current())}>Copy Link</button>
            <button className="inv-btn solid" onClick={() => sendWhatsApp(current())}>WhatsApp</button>
          </div>

          <h3>Add many guests</h3>
          <textarea rows={4} value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder={"One per line:  Name | Address\nश्री रमेश जोशी | देहरादून\nMr. & Mrs. Verma"} />
          <button className="inv-btn solid" onClick={addBulk} disabled={!bulk.trim()}>Add to list</button>

          <h3>Photo quality</h3>
          <ArtworkCheck />
        </div>

        <div>
          <WeddingCard name={name || "Guest"} address={address} />
        </div>

        <div className="inv-panel inv-full">
          <div className="inv-row inv-between">
            <h3>Guest list ({guests.length})</h3>
            <div className="inv-row">
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search" aria-label="Search guests" />
              <button className="inv-small" onClick={exportCsv} disabled={!guests.length}>Export CSV</button>
            </div>
          </div>
          <p className="inv-note">Saved in this browser only. Export a CSV to keep a copy.</p>
          {shown.map((g) => (
            <div className="inv-guest" key={`${g.name}|${g.address}`}>
              <div>
                <strong>{g.name}</strong>
                <span>{g.address}</span>
              </div>
              <div className="inv-row">
                <button className="inv-small" disabled={!!busy} onClick={() => download(g)}>{busy === g.name ? "..." : "PDF"}</button>
                <button className="inv-small" onClick={() => copyLink(g)}>Link</button>
                <button className="inv-small" onClick={() => sendWhatsApp(g)}>WhatsApp</button>
                <button className="inv-small" aria-label={`Delete ${g.name}`} onClick={() => window.confirm(`Delete ${g.name}?`) && setGuests((old) => old.filter((x) => x !== g))}>✕</button>
              </div>
            </div>
          ))}
        </div>
      </div>
      {toast && <div className="inv-toast" role="status">{toast}</div>}
    </main>
  );
}

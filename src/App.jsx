import { BrowserRouter, Routes, Route } from "react-router-dom";
import CardPage from "./pages/CardPage";
import AdminPage from "./pages/AdminPage";
import "./invitation.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CardPage />} />
        <Route path="/card" element={<CardPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<CardPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

import { useSearchParams } from "react-router-dom";
import WeddingCard from "../components/WeddingCard";

export default function CardPage() {
  const [searchParams] = useSearchParams();

  const name = searchParams.get("name") || "Guest";
  const address = searchParams.get("address") || "";

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-amber-50 flex items-center justify-center p-4">
      <WeddingCard name={name} address={address} />
    </div>
  );
}
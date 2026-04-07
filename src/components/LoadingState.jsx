import { Loader2 } from "lucide-react";
import "./LoadingState.css";

export default function LoadingState({ label = "Chargement..." }) {
  return (
    <div className="loading-state rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <Loader2 className="mx-auto h-6 w-6 animate-spin text-blue-600" />
      <p className="mt-2 text-sm text-slate-500">{label}</p>
    </div>
  );
}

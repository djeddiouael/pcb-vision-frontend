import { AlertCircle } from "lucide-react";
import "./ErrorState.css";

export default function ErrorState({ message = "Une erreur est survenue.", action }) {
  return (
    <div className="error-state rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
      <AlertCircle className="mx-auto h-5 w-5 text-rose-600" />
      <p className="mt-2 text-sm text-rose-700">{message}</p>
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

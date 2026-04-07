import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Upload as UploadIcon, X, Image as ImageIcon, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import api from "../services/api";
import PageShell from "../components/PageShell";
import { getApiErrorMessage } from "../services/auth";

export default function Upload() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const PROCESSING_STEPS = [
    "Pre-traitement de l'image",
    "Detection des zones PCB",
    "Inference du modele IA",
    "Verification des anomalies",
  ];

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  useEffect(() => {
    if (!uploading) return undefined;
    setProcessingStep(0);
    const interval = setInterval(() => {
      setProcessingStep((prev) => (prev < PROCESSING_STEPS.length - 1 ? prev + 1 : prev));
    }, 700);
    return () => clearInterval(interval);
  }, [uploading]);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMessage("Veuillez sélectionner une image valide");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage("L'image ne doit pas dépasser 10MB");
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setSelectedImage(file);
    setPreview(URL.createObjectURL(file));
    setErrorMessage("");
    setUploadStatus(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      if (preview) URL.revokeObjectURL(preview);
      setSelectedImage(file);
      setPreview(URL.createObjectURL(file));
      setErrorMessage("");
      setUploadStatus(null);
    } else {
      setErrorMessage("Veuillez déposer une image valide");
    }
  };

  const handleRemoveImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setSelectedImage(null);
    setPreview(null);
    setUploadStatus(null);
    setErrorMessage("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleUpload = async () => {
    if (!selectedImage) {
      setErrorMessage("Veuillez sélectionner une image");
      return;
    }
    setUploading(true);
    setUploadStatus(null);
    setErrorMessage("");

    const formData = new FormData();
    formData.append("image", selectedImage);

    try {
      const response = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setUploadStatus("success");
      setTimeout(() => navigate(`/result/${response.data.analysisId}`), 1500);
    } catch (error) {
      setUploadStatus("error");
      setErrorMessage(getApiErrorMessage(error, "Erreur lors de l'analyse"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <PageShell
      title="Analyse de PCB"
      subtitle="Importez votre image, lancez l'analyse IA et consultez rapidement le resultat."
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        {/* ===== DROP ZONE ===== */}
        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onDragLeave={() => setIsDragging(false)}
          className={`rounded-2xl border-2 border-dashed p-4 transition sm:p-6 ${
            preview
              ? "border-slate-200 bg-slate-50"
              : isDragging
              ? "border-blue-400 bg-blue-50"
              : "border-slate-300 bg-slate-50/50"
          }`}
        >
          {!preview ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <UploadIcon size={48} className="text-slate-400" />
              <p className="text-base font-medium text-slate-800">Glissez-deposez une image ici</p>
              <p className="text-sm text-slate-500">ou choisissez un fichier depuis votre appareil</p>
              <button
                type="button"
                onClick={() => fileInputRef.current.click()}
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
              >
                Parcourir
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
              />
              <p className="text-xs text-slate-500">Formats supportes : JPG, PNG, BMP (max 10MB)</p>
            </div>
          ) : (
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <img src={preview} alt="Aperçu" className="max-h-[420px] w-full object-contain" />
              <button type="button" onClick={handleRemoveImage} className="absolute right-3 top-3 rounded-full bg-slate-900/70 p-1.5 text-white">
                <X size={16} />
              </button>
            </div>
          )}
        </div>

        {/* ===== ERROR ===== */}
        {errorMessage && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle size={18} />
            {errorMessage}
          </div>
        )}

        {/* ===== SUCCESS ===== */}
        {uploadStatus === "success" && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            <CheckCircle size={18} />
            Analyse terminée ! Redirection vers les résultats...
          </div>
        )}

        {/* ===== ANALYSE BUTTON ===== */}
        {preview && !uploading && uploadStatus !== "success" && (
          <div className="mt-5 flex justify-end">
            <button onClick={handleUpload} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700">
              <ImageIcon size={20} />
              Détecter les défauts
            </button>
          </div>
        )}

        {/* ===== LOADING ===== */}
        {uploading && (
          <div className="mt-5 flex justify-center">
            <div className="w-full max-w-md rounded-xl border border-slate-200 bg-slate-50 px-6 py-5 text-center">
              <Loader2 size={28} className="mx-auto animate-spin text-blue-600" />
              <p className="mt-2 text-sm font-medium text-slate-800">Analyse en cours...</p>
              <p className="text-xs text-slate-500">Le modele IA analyse votre PCB</p>
              <div className="mt-4 space-y-2 text-left">
                {PROCESSING_STEPS.map((step, index) => {
                  const isDone = index < processingStep;
                  const isCurrent = index === processingStep;
                  return (
                    <div key={step} className="flex items-center gap-2 text-xs">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isDone ? "bg-emerald-500" : isCurrent ? "bg-blue-500" : "bg-slate-300"
                        }`}
                      />
                      <span className={isDone || isCurrent ? "text-slate-700" : "text-slate-500"}>{step}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ===== DETECTABLE DEFAUTS ===== */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Defauts detectables</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {["Court-circuit", "Composant manquant", "Mauvaise soudure", "Composant mal placé"].map((defaut) => (
            <div key={defaut} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-500"></span>
              {defaut}
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
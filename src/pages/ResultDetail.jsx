import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Download, RotateCcw, AlertTriangle, CheckCircle, Info, Shield, Wrench } from "lucide-react";
import api from "../services/api";
import { getApiErrorMessage } from "../services/auth";
import LoadingState from "../components/LoadingState";
import ErrorState from "../components/ErrorState";
import './ResultDetail.css';

export default function ResultDetail() {
  const { id } = useParams();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAnalysis();
  }, [id]);

  const fetchAnalysis = async () => {
    try {
      const response = await api.get(`/result/${id}`);
      setAnalysis(response.data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Erreur chargement analyse"));
    } finally {
      setLoading(false);
    }
  };

  const getDefautDetails = (type) => {
    const details = {
      "court-circuit": {
        gravite: "critique",
        icone: <AlertTriangle className="defaut-icon defaut-icon--red" size={20} />,
        couleur: "red",
        explication: "Deux pistes qui doivent être isolées sont connectées, créant un chemin électrique non désiré.",
        solution: "1. Inspecter la zone au microscope\n2. Enlever l'excédent de soudure\n3. Vérifier qu'il n'y a plus de contact",
      },
      "composant manquant": {
        gravite: "critique",
        icone: <AlertTriangle className="defaut-icon defaut-icon--red" size={20} />,
        couleur: "red",
        explication: "Un composant électronique est absent de son emplacement prévu sur la carte.",
        solution: "1. Identifier le composant manquant\n2. Commander la référence exacte\n3. Souder le nouveau composant",
      },
      "mauvaise soudure": {
        gravite: "moyenne",
        icone: <Info className="defaut-icon defaut-icon--yellow" size={20} />,
        couleur: "yellow",
        explication: "La soudure est mal formée (excès, manque, ou pont de soudure).",
        solution: "1. Chauffer la soudure existante\n2. Enlever l'excédent avec une tresse à dessouder\n3. Refaire une soudure propre",
      },
      "composant mal placé": {
        gravite: "moyenne",
        icone: <Info className="defaut-icon defaut-icon--yellow" size={20} />,
        couleur: "yellow",
        explication: "Le composant est positionné au mauvais endroit ou avec une mauvaise orientation.",
        solution: "1. Dessouder le composant\n2. Vérifier l'emplacement sur le schéma\n3. Resouder à la bonne position",
      },
    };
    return details[type?.toLowerCase()] || {
      gravite: "mineure",
      icone: <CheckCircle className="defaut-icon defaut-icon--green" size={20} />,
      couleur: "green",
      explication: "Défaut mineur détecté.",
      solution: "Vérifier la zone manuellement.",
    };
  };

  const getGraviteBadge = (gravite) => {
    const map = {
      critique: "badge--red",
      moyenne:  "badge--yellow",
      mineure:  "badge--green",
    };
    const labels = { critique: "Critique", moyenne: "Moyenne", mineure: "Mineure" };
    return (
      <span className={`badge ${map[gravite] || "badge--green"}`}>
        {labels[gravite] || "Mineure"}
      </span>
    );
  };

  if (loading) {
    return <LoadingState label="Chargement du resultat..." />;
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        action={
          <button
            type="button"
            onClick={fetchAnalysis}
            className="rounded-lg bg-rose-600 px-3 py-2 text-sm text-white hover:bg-rose-700"
          >
            Reessayer
          </button>
        }
      />
    );
  }

  const hasDefauts = analysis?.defauts && analysis.defauts.length > 0;
  const defauts = analysis?.defauts || [];
  const avgConfidence = defauts.length
    ? defauts.reduce((acc, d) => acc + (d.confidence || 0), 0) / defauts.length
    : 0;
  const lowConfidenceCount = defauts.filter((d) => (d.confidence || 0) < 0.6).length;
  const imageQualityScore = analysis?.imageQuality?.score ?? Math.min(98, Math.max(62, Math.round(88 - lowConfidenceCount * 8)));
  const imageQualityLabel = imageQualityScore >= 85 ? "Bonne qualite" : imageQualityScore >= 70 ? "Qualite moyenne" : "Qualite faible";
  const imageQualityTone = imageQualityScore >= 85 ? "emerald" : imageQualityScore >= 70 ? "amber" : "rose";
  const possibleDetectionIssues = lowConfidenceCount > 0
    ? [
        `${lowConfidenceCount} detection(s) ont une confiance faible et peuvent etre des faux positifs.`,
        "Verifier visuellement la zone marquee avant intervention.",
        "Relancer une analyse avec une image mieux eclairee pour confirmer.",
      ]
    : [
        "Aucune anomalie de confiance detectee.",
        "Le niveau de confiance du modele est stable sur cette analyse.",
      ];

  return (
    <div className="result-page">

      {/* ===== HEADER ===== */}
      <div className="result-header">
        <h1 className="result-heading">Résultat d'analyse</h1>
        <div className="result-header-actions">
          <button className="btn btn-outline">
            <Download size={16} />
            PDF
          </button>
          <Link to="/upload" className="btn btn-blue">
            <RotateCcw size={16} />
            Nouvelle analyse
          </Link>
        </div>
      </div>

      {/* ===== GLOBAL STATUS ===== */}
      <div className={`status-banner ${hasDefauts ? "status-banner--error" : "status-banner--success"}`}>
        <div className="status-banner-icon">
          {hasDefauts
            ? <AlertTriangle size={32} />
            : <CheckCircle size={32} />}
        </div>
        <div>
          <h2 className="status-banner-title">
            {hasDefauts ? "Défauts détectés" : "Carte valide"}
          </h2>
          <p className="status-banner-subtitle">
            {hasDefauts
              ? `${analysis.defauts.length} défaut(s) trouvé(s) sur cette carte`
              : "Aucun défaut n'a été détecté sur cette carte PCB"}
          </p>
        </div>
      </div>

      {/* ===== IMAGE CARD ===== */}
      <div className="result-card">
        <div className="card-header">
          <h3 className="card-header-title">Image analysée</h3>
        </div>
        <div className="card-image-body">
          <img src={analysis?.imageUrl} alt="PCB analysé" className="result-image" />
        </div>
        <div className="card-footer">
          <span>Date : {analysis?.date}</span>
          <span>Temps d'analyse : {analysis?.processingTime} ms</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="result-card">
          <div className="card-header">
            <h3 className="card-header-title">Qualite d'entree de la carte</h3>
          </div>
          <div className="p-5">
            <div className="mb-3 flex items-end justify-between">
              <p className="text-sm text-slate-500">Score qualite image</p>
              <p className="text-2xl font-bold text-slate-900">{imageQualityScore}%</p>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full ${
                  imageQualityTone === "emerald"
                    ? "bg-emerald-500"
                    : imageQualityTone === "amber"
                    ? "bg-amber-500"
                    : "bg-rose-500"
                }`}
                style={{ width: `${imageQualityScore}%` }}
              />
            </div>
            <p className="mt-3 text-sm text-slate-600">{imageQualityLabel}</p>
            <p className="mt-2 text-xs text-slate-500">
              Conseil: utilisez une image nette, bien eclairee, sans reflet pour ameliorer la precision.
            </p>
          </div>
        </div>

        <div className="result-card">
          <div className="card-header">
            <h3 className="card-header-title">Qualite detection modele</h3>
          </div>
          <div className="p-5">
            <div className="mb-3 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-[11px] uppercase tracking-wide text-slate-500">Confiance moyenne</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{(avgConfidence * 100).toFixed(1)}%</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-[11px] uppercase tracking-wide text-slate-500">Alertes detection</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{lowConfidenceCount}</p>
              </div>
            </div>
            <ul className="space-y-1.5 text-sm text-slate-600">
              {possibleDetectionIssues.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-slate-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="result-card">
        <div className="card-header">
          <h3 className="card-header-title">Explication du traitement IA</h3>
        </div>
        <div className="p-5">
          <div className="grid gap-3 md:grid-cols-4">
            {[
              { step: "1", title: "Pre-traitement", text: "Normalisation de l'image et nettoyage du bruit." },
              { step: "2", title: "Inference", text: "Le modele detecte les zones suspectes sur la carte." },
              { step: "3", title: "Classification", text: "Chaque zone est classee par type de defaut." },
              { step: "4", title: "Validation", text: "Un score de confiance est calcule pour chaque detection." },
            ].map((phase) => (
              <div key={phase.step} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-semibold text-blue-600">Etape {phase.step}</p>
                <p className="mt-1 text-sm font-medium text-slate-900">{phase.title}</p>
                <p className="mt-1 text-xs text-slate-600">{phase.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===== DEFAUTS LIST ===== */}
      {hasDefauts && (
        <div className="result-card">
          <div className="card-header">
            <h3 className="card-header-title">Détail des défauts</h3>
          </div>
          <div className="defauts-body">
            {analysis.defauts.map((defaut, index) => {
              const details = getDefautDetails(defaut.type);
              return (
                <div key={index} className={`defaut-item defaut-item--${details.couleur}`}>
                  <div className="defaut-item-header">
                    <div className="defaut-item-title">
                      {details.icone}
                      <h4 className="defaut-name">Défaut #{index + 1} : {defaut.type}</h4>
                    </div>
                    {getGraviteBadge(details.gravite)}
                  </div>

                  <div className="defaut-meta">
                    <div>
                      <span className="meta-label">Confiance :</span>
                      <span className="meta-value">{(defaut.confidence * 100).toFixed(1)}%</span>
                    </div>
                    <div>
                      <span className="meta-label">Position :</span>
                      <span className="meta-value">({defaut.x}, {defaut.y})</span>
                    </div>
                  </div>

                  <div className="defaut-section">
                    <div className="defaut-section-title">
                      <Shield size={15} />
                      Explication
                    </div>
                    <p className="defaut-section-text">{details.explication}</p>
                  </div>

                  <div className="defaut-section">
                    <div className="defaut-section-title">
                      <Wrench size={15} />
                      Solution suggérée
                    </div>
                    <p className="defaut-section-text defaut-section-text--pre">{details.solution}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===== BOTTOM ACTIONS ===== */}
      <div className="result-footer">
        <Link to="/history" className="footer-link">← Voir mon historique</Link>
        <button className="footer-report">Signaler une erreur</button>
      </div>
    </div>
  );
}
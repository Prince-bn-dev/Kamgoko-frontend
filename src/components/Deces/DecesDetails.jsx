import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { formatDate, formatDateTime } from "../../utils/formatters";

const DecesDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [deces, setDeces] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showMentionModal, setShowMentionModal] = useState(false);
  const [mentionData, setMentionData] = useState({
    type_mention: "",
    contenu: "",
    date_mention: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    fetchDeces();
  }, [id]);

  const fetchDeces = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/deces/${id}`);
      setDeces(response.data);
    } catch (error) {
      console.error("Error fetching deces:", error);
      setError("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  const handleAddMention = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/deces/${id}/mentions`, mentionData);
      setShowMentionModal(false);
      setMentionData({
        type_mention: "",
        contenu: "",
        date_mention: new Date().toISOString().split("T")[0],
      });
      fetchDeces();
    } catch (error) {
      console.error("Error adding mention:", error);
    }
  };

  const handleAnnulerActe = async () => {
    if (
      window.confirm(
        "Êtes-vous sûr de vouloir annuler cet acte de décès ? Cette action est irréversible.",
      )
    ) {
      try {
        await api.put(`/deces/${id}/annuler`);
        fetchDeces();
      } catch (error) {
        console.error("Error cancelling acte:", error);
      }
    }
  };

  const generatePDF = async () => {
    try {
      const response = await api.get(`/pdf/deces/${id}`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `acte_deces_${deces.numero_acte}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error generating PDF:", error);
    }
  };

  if (loading) {
    return (
      <div className="spinner">
        <div className="spinner__circle"></div>
      </div>
    );
  }

  if (error || !deces) {
    return (
      <div className="card">
        <div
          className="card__body"
          style={{ textAlign: "center", padding: "3rem" }}
        >
          <h3 style={{ color: "#e74c3c", marginBottom: "1rem" }}>Erreur</h3>
          <p>{error || "Acte de décès non trouvé"}</p>
          <button
            className="btn btn-primary"
            onClick={() => navigate("/deces")}
            style={{ marginTop: "1rem" }}
          >
            Retour à la liste
          </button>
        </div>
      </div>
    );
  }

  const calculateAge = () => {
    if (!deces.defunt.date_naissance) return null;
    const birthDate = new Date(deces.defunt.date_naissance);
    const deathDate = new Date(deces.date_deces);
    let age = deathDate.getFullYear() - birthDate.getFullYear();
    const m = deathDate.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && deathDate.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const age = calculateAge();

  return (
    <div>
      <div className="content-wrapper__header">
        <div>
          <h1>Détails de l'Acte de Décès</h1>
          <p style={{ color: "#666", marginTop: "0.5rem" }}>
            N° {deces.numero_acte} | Décès le {formatDate(deces.date_deces)}
          </p>
        </div>
        <div style={{ display: "flex", gap: "1rem" }}>
          <button
            className="btn btn-outline"
            onClick={() => navigate("/deces")}
          >
            ← Retour
          </button>
          {(user.role === "administrateur" || user.role === "superviseur") && (
            <>
              <button className="btn btn-warning" onClick={generatePDF}>
                Générer PDF
              </button>
              <button
                className="btn btn-primary"
                onClick={() => navigate(`/deces/${id}/modifier`)}
              >
                Modifier
              </button>
              {user.role === "administrateur" && deces.statut === "actif" && (
                <button className="btn btn-danger" onClick={handleAnnulerActe}>
                  Annuler l'acte
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <div
        className="card"
        style={{
          marginBottom: "2rem",
          borderLeft: `4px solid ${
            deces.statut === "actif" ? "#2ecc71" : "#e74c3c"
          }`,
        }}
      >
        <div className="card__body">
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <span
              className={`badge badge-${
                deces.statut === "actif" ? "success" : "danger"
              }`}
              style={{ fontSize: "1rem", padding: "0.5rem 1rem" }}
            >
              {deces.statut === "actif" ? "Acte actif" : "Acte annulé"}
            </span>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: "2rem" }}>
        <div className="card__header">
          <h3>Informations du défunt</h3>
        </div>
        <div className="card__body">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "1.5rem",
            }}
          >
            <div>
              <div className="detail-item" style={{ marginBottom: "1rem" }}>
                <label
                  style={{
                    fontWeight: "600",
                    color: "#666",
                    display: "block",
                    marginBottom: "0.25rem",
                  }}
                >
                  Nom complet
                </label>
                <p style={{ fontSize: "1.1rem" }}>
                  <strong>
                    {deces.defunt.prenoms} {deces.defunt.nom}
                  </strong>
                </p>
              </div>
              <div className="detail-item" style={{ marginBottom: "1rem" }}>
                <label
                  style={{
                    fontWeight: "600",
                    color: "#666",
                    display: "block",
                    marginBottom: "0.25rem",
                  }}
                >
                  Sexe
                </label>
                <p>
                  <span
                    className={`badge badge-${deces.defunt.sexe === "M" ? "success" : "warning"}`}
                  >
                    {deces.defunt.sexe === "M" ? "♂ Masculin" : "♀ Féminin"}
                  </span>
                </p>
              </div>
              <div className="detail-item" style={{ marginBottom: "1rem" }}>
                <label
                  style={{
                    fontWeight: "600",
                    color: "#666",
                    display: "block",
                    marginBottom: "0.25rem",
                  }}
                >
                  Nationalité
                </label>
                <p>{deces.defunt.nationalite || "Béninoise"}</p>
              </div>
            </div>
            <div>
              {deces.defunt.date_naissance && (
                <div className="detail-item" style={{ marginBottom: "1rem" }}>
                  <label
                    style={{
                      fontWeight: "600",
                      color: "#666",
                      display: "block",
                      marginBottom: "0.25rem",
                    }}
                  >
                    Date de naissance
                  </label>
                  <p>{formatDate(deces.defunt.date_naissance)}</p>
                  {deces.defunt.lieu_naissance && (
                    <p style={{ color: "#666" }}>
                      à {deces.defunt.lieu_naissance}
                    </p>
                  )}
                </div>
              )}
              {age && (
                <div className="detail-item" style={{ marginBottom: "1rem" }}>
                  <label
                    style={{
                      fontWeight: "600",
                      color: "#666",
                      display: "block",
                      marginBottom: "0.25rem",
                    }}
                  >
                    Âge au décès
                  </label>
                  <p>
                    <strong>{age} ans</strong>
                  </p>
                </div>
              )}
              <div className="detail-item" style={{ marginBottom: "1rem" }}>
                <label
                  style={{
                    fontWeight: "600",
                    color: "#666",
                    display: "block",
                    marginBottom: "0.25rem",
                  }}
                >
                  Profession
                </label>
                <p>{deces.defunt.profession || "Non renseignée"}</p>
              </div>
              {deces.defunt.domicile && (
                <div className="detail-item">
                  <label
                    style={{
                      fontWeight: "600",
                      color: "#666",
                      display: "block",
                      marginBottom: "0.25rem",
                    }}
                  >
                    Domicile
                  </label>
                  <p>{deces.defunt.domicile}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "2rem",
          marginBottom: "2rem",
        }}
      >
        <div className="card">
          <div className="card__header">
            <h3>Père</h3>
          </div>
          <div className="card__body">
            {deces.defunt.pere_nom || deces.defunt.pere_prenoms ? (
              <>
                <p>
                  <strong>
                    {deces.defunt.pere_prenoms} {deces.defunt.pere_nom}
                  </strong>
                </p>
              </>
            ) : (
              <p style={{ color: "#999", fontStyle: "italic" }}>
                Non renseigné
              </p>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card__header">
            <h3>Mère</h3>
          </div>
          <div className="card__body">
            {deces.defunt.mere_nom || deces.defunt.mere_prenoms ? (
              <>
                <p>
                  <strong>
                    {deces.defunt.mere_prenoms} {deces.defunt.mere_nom}
                  </strong>
                </p>
              </>
            ) : (
              <p style={{ color: "#999", fontStyle: "italic" }}>
                Non renseignée
              </p>
            )}
          </div>
        </div>
      </div>

      {deces.defunt.conjoint_nom && (
        <div className="card" style={{ marginBottom: "2rem" }}>
          <div className="card__header">
            <h3>Conjoint(e) survivant(e)</h3>
          </div>
          <div className="card__body">
            <p>
              <strong>
                {deces.defunt.conjoint_prenoms} {deces.defunt.conjoint_nom}
              </strong>
            </p>
          </div>
        </div>
      )}

      <div className="card" style={{ marginBottom: "2rem" }}>
        <div className="card__header">
          <h3>Circonstances du décès</h3>
        </div>
        <div className="card__body">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "1.5rem",
            }}
          >
            <div>
              <div className="detail-item" style={{ marginBottom: "1rem" }}>
                <label
                  style={{
                    fontWeight: "600",
                    color: "#666",
                    display: "block",
                    marginBottom: "0.25rem",
                  }}
                >
                  Date et heure
                </label>
                <p>
                  <strong>{formatDateTime(deces.date_deces)}</strong>
                </p>
                {deces.heure_deces && <p>à {deces.heure_deces}</p>}
              </div>
              <div className="detail-item" style={{ marginBottom: "1rem" }}>
                <label
                  style={{
                    fontWeight: "600",
                    color: "#666",
                    display: "block",
                    marginBottom: "0.25rem",
                  }}
                >
                  Lieu du décès
                </label>
                <p>
                  <strong>{deces.lieu_deces}</strong>
                </p>
                {deces.commune_deces && (
                  <p style={{ color: "#666" }}>
                    Commune: {deces.commune_deces}
                  </p>
                )}
                {deces.arrondissement_deces && (
                  <p style={{ color: "#666" }}>
                    Arr. {deces.arrondissement_deces}
                  </p>
                )}
              </div>
            </div>
            <div>
              <div className="detail-item" style={{ marginBottom: "1rem" }}>
                <label
                  style={{
                    fontWeight: "600",
                    color: "#666",
                    display: "block",
                    marginBottom: "0.25rem",
                  }}
                >
                  Type de décès
                </label>
                <span
                  className={`badge badge-${
                    deces.type_deces === "naturel"
                      ? "success"
                      : deces.type_deces === "accidentel"
                        ? "warning"
                        : deces.type_deces === "violent"
                          ? "danger"
                          : "info"
                  }`}
                >
                  {deces.type_deces}
                </span>
              </div>
              {deces.cause_deces && (
                <div className="detail-item" style={{ marginBottom: "1rem" }}>
                  <label
                    style={{
                      fontWeight: "600",
                      color: "#666",
                      display: "block",
                      marginBottom: "0.25rem",
                    }}
                  >
                    Cause
                  </label>
                  <p>{deces.cause_deces}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {deces.medecin?.nom && (
        <div className="card" style={{ marginBottom: "2rem" }}>
          <div className="card__header">
            <h3>Médecin</h3>
          </div>
          <div className="card__body">
            <p>
              <strong>
                Dr. {deces.medecin.prenom} {deces.medecin.nom}
              </strong>
            </p>
            {deces.medecin.etablissement && (
              <p style={{ color: "#666" }}>{deces.medecin.etablissement}</p>
            )}
          </div>
        </div>
      )}

      <div className="card" style={{ marginBottom: "2rem" }}>
        <div className="card__header">
          <h3>Déclarant</h3>
        </div>
        <div className="card__body">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "1.5rem",
            }}
          >
            <div className="detail-item">
              <label
                style={{
                  fontWeight: "600",
                  color: "#666",
                  display: "block",
                  marginBottom: "0.25rem",
                }}
              >
                Nom complet
              </label>
              <p>
                <strong>
                  {deces.declarant.prenoms} {deces.declarant.nom}
                </strong>
              </p>
            </div>
            {deces.declarant.qualite && (
              <div className="detail-item">
                <label
                  style={{
                    fontWeight: "600",
                    color: "#666",
                    display: "block",
                    marginBottom: "0.25rem",
                  }}
                >
                  Qualité
                </label>
                <p>{deces.declarant.qualite}</p>
              </div>
            )}
            {deces.declarant.domicile && (
              <div className="detail-item">
                <label
                  style={{
                    fontWeight: "600",
                    color: "#666",
                    display: "block",
                    marginBottom: "0.25rem",
                  }}
                >
                  Domicile
                </label>
                <p>{deces.declarant.domicile}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {deces.temoins && deces.temoins.length > 0 && (
        <div className="card" style={{ marginBottom: "2rem" }}>
          <div className="card__header">
            <h3>Témoins</h3>
          </div>
          <div className="card__body">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: "1.5rem",
              }}
            >
              {deces.temoins.map((temoin, index) => (
                <div
                  key={index}
                  style={{
                    padding: "1rem",
                    backgroundColor: "#f8f9fa",
                    borderRadius: "0.5rem",
                  }}
                >
                  <p>
                    <strong>
                      {temoin.prenoms} {temoin.nom}
                    </strong>
                  </p>
                  {temoin.age && (
                    <p style={{ color: "#666" }}>Âge: {temoin.age} ans</p>
                  )}
                  {temoin.profession && (
                    <p style={{ color: "#666" }}>
                      Profession: {temoin.profession}
                    </p>
                  )}
                  {temoin.domicile && (
                    <p style={{ color: "#666" }}>Domicile: {temoin.domicile}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {(deces.acte_naissance_ref || deces.acte_mariage_ref) && (
        <div className="card" style={{ marginBottom: "2rem" }}>
          <div className="card__header">
            <h3>📋 Références</h3>
          </div>
          <div className="card__body">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                gap: "1.5rem",
              }}
            >
              {deces.acte_naissance_ref && (
                <div className="detail-item">
                  <label
                    style={{
                      fontWeight: "600",
                      color: "#666",
                      display: "block",
                      marginBottom: "0.25rem",
                    }}
                  >
                    Acte de naissance N°
                  </label>
                  <p>{deces.acte_naissance_ref}</p>
                </div>
              )}
              {deces.acte_mariage_ref && (
                <div className="detail-item">
                  <label
                    style={{
                      fontWeight: "600",
                      color: "#666",
                      display: "block",
                      marginBottom: "0.25rem",
                    }}
                  >
                    Acte de mariage N°
                  </label>
                  <p>{deces.acte_mariage_ref}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {deces.mentions && deces.mentions.length > 0 && (
        <div className="card" style={{ marginBottom: "2rem" }}>
          <div className="card__header">
            <h3>Mentions Marginales</h3>
          </div>
          <div className="card__body">
            <div
              style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              {deces.mentions.map((mention, index) => (
                <div
                  key={index}
                  style={{
                    padding: "1rem",
                    backgroundColor: "#f8f9fa",
                    borderRadius: "0.5rem",
                    borderLeft: "4px solid #3498db",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: "0.5rem",
                    }}
                  >
                    <span
                      className="badge badge-info"
                      style={{ backgroundColor: "#3498db", color: "white" }}
                    >
                      {mention.type_mention}
                    </span>
                    <span style={{ color: "#666", fontSize: "0.9rem" }}>
                      {formatDate(mention.date_mention)}
                    </span>
                  </div>
                  <p style={{ marginTop: "0.5rem" }}>{mention.contenu}</p>
                </div>
              ))}
            </div>
          </div>
          {(user.role === "administrateur" || user.role === "superviseur") &&
            deces.statut === "actif" && (
              <div className="card__footer">
                <button
                  className="btn btn-outline"
                  onClick={() => setShowMentionModal(true)}
                >
                  + Ajouter une mention
                </button>
              </div>
            )}
        </div>
      )}

      {deces.observations && (
        <div className="card" style={{ marginBottom: "2rem" }}>
          <div className="card__header">
            <h3>Observations</h3>
          </div>
          <div className="card__body">
            <p style={{ fontStyle: "italic", color: "#666" }}>
              {deces.observations}
            </p>
          </div>
        </div>
      )}

      <div
        className="card"
        style={{ marginBottom: "2rem", backgroundColor: "#f8f9fa" }}
      >
        <div className="card__body">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "1rem",
            }}
          >
            <div>
              <label
                style={{
                  fontWeight: "600",
                  color: "#666",
                  display: "block",
                  marginBottom: "0.25rem",
                }}
              >
                Enregistré par
              </label>
              <p>
                {deces.enregistre_par?.prenom} {deces.enregistre_par?.nom}
              </p>
            </div>
            <div>
              <label
                style={{
                  fontWeight: "600",
                  color: "#666",
                  display: "block",
                  marginBottom: "0.25rem",
                }}
              >
                Date d'enregistrement
              </label>
              <p>{formatDateTime(deces.createdAt)}</p>
            </div>
            {deces.modifie_par && (
              <>
                <div>
                  <label
                    style={{
                      fontWeight: "600",
                      color: "#666",
                      display: "block",
                      marginBottom: "0.25rem",
                    }}
                  >
                    Modifié par
                  </label>
                  <p>
                    {deces.modifie_par?.prenom} {deces.modifie_par?.nom}
                  </p>
                </div>
                <div>
                  <label
                    style={{
                      fontWeight: "600",
                      color: "#666",
                      display: "block",
                      marginBottom: "0.25rem",
                    }}
                  >
                    Date de modification
                  </label>
                  <p>{formatDateTime(deces.updatedAt)}</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {showMentionModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowMentionModal(false)}
        >
          <div
            className="modal modal--medium"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal__header">
              <h3>Ajouter une mention marginale</h3>
              <button onClick={() => setShowMentionModal(false)}>×</button>
            </div>
            <form onSubmit={handleAddMention}>
              <div className="modal__body">
                <div className="form-group">
                  <label>Type de mention</label>
                  <select
                    value={mentionData.type_mention}
                    onChange={(e) =>
                      setMentionData({
                        ...mentionData,
                        type_mention: e.target.value,
                      })
                    }
                    required
                  >
                    <option value="">Sélectionner un type</option>
                    <option value="Rectification">Rectification</option>
                    <option value="Annulation">Annulation</option>
                    <option value="Autre">Autre</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Date de la mention</label>
                  <input
                    type="date"
                    value={mentionData.date_mention}
                    onChange={(e) =>
                      setMentionData({
                        ...mentionData,
                        date_mention: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Contenu de la mention</label>
                  <textarea
                    value={mentionData.contenu}
                    onChange={(e) =>
                      setMentionData({
                        ...mentionData,
                        contenu: e.target.value,
                      })
                    }
                    required
                    rows="4"
                    placeholder="Décrivez la mention à ajouter..."
                  />
                </div>
              </div>
              <div className="modal__footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowMentionModal(false)}
                >
                  Annuler
                </button>
                <button type="submit" className="btn btn-primary">
                  Ajouter la mention
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DecesDetails;

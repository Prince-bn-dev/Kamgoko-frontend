import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { formatDate, formatDateTime } from "../../utils/formatters";

const MariageDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [mariage, setMariage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showMentionModal, setShowMentionModal] = useState(false);
  const [mentionData, setMentionData] = useState({
    type_mention: "",
    contenu: "",
    date_mention: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    fetchMariage();
  }, [id]);

  const fetchMariage = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/mariages/${id}`);
      setMariage(response.data);
    } catch (error) {
      console.error("Error fetching mariage:", error);
      setError("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  const handleAddMention = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/mariages/${id}/mentions`, mentionData);
      setShowMentionModal(false);
      setMentionData({
        type_mention: "",
        contenu: "",
        date_mention: new Date().toISOString().split("T")[0],
      });
      fetchMariage();
    } catch (error) {
      console.error("Error adding mention:", error);
    }
  };

  const handleAnnulerActe = async () => {
    if (
      window.confirm(
        "Êtes-vous sûr de vouloir annuler cet acte de mariage ? Cette action est irréversible.",
      )
    ) {
      try {
        await api.put(`/mariages/${id}/annuler`);
        fetchMariage();
      } catch (error) {
        console.error("Error cancelling acte:", error);
      }
    }
  };

  const handleDivorce = async () => {
    if (
      window.confirm(
        "Confirmez-vous la dissolution de ce mariage par divorce ?",
      )
    ) {
      try {
        await api.put(`/mariages/${id}/divorce`);
        fetchMariage();
      } catch (error) {
        console.error("Error recording divorce:", error);
      }
    }
  };

  const generatePDF = async () => {
    try {
      const response = await api.get(`/pdf/mariage/${id}`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `acte_mariage_${mariage.numero_acte}.pdf`);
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

  if (error || !mariage) {
    return (
      <div className="card">
        <div
          className="card__body"
          style={{ textAlign: "center", padding: "3rem" }}
        >
          <h3 style={{ color: "#e74c3c", marginBottom: "1rem" }}>Erreur</h3>
          <p>{error || "Acte de mariage non trouvé"}</p>
          <button
            className="btn btn-primary"
            onClick={() => navigate("/mariages")}
            style={{ marginTop: "1rem" }}
          >
            Retour à la liste
          </button>
        </div>
      </div>
    );
  }

  const getRegimeLabel = (regime) => {
    const labels = {
      communaute_reduite_aux_acquets: "Communauté réduite aux acquêts",
      separation_de_biens: "Séparation de biens",
      communaute_universelle: "Communauté universelle",
      participation_aux_acquets: "Participation aux acquêts",
    };
    return labels[regime] || regime;
  };

  return (
    <div>
      <div className="content-wrapper__header">
        <div>
          <h1>Détails de l'Acte de Mariage</h1>
          <p style={{ color: "#666", marginTop: "0.5rem" }}>
            N° {mariage.numero_acte} | Célébré le{" "}
            {formatDate(mariage.date_mariage)}
          </p>
        </div>
        <div style={{ display: "flex", gap: "1rem" }}>
          <button
            className="btn btn-outline"
            onClick={() => navigate("/mariages")}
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
                onClick={() => navigate(`/mariages/${id}/modifier`)}
              >
                Modifier
              </button>
              {user.role === "administrateur" && mariage.statut === "actif" && (
                <>
                  <button className="btn btn-warning" onClick={handleDivorce}>
                    Enregistrer divorce
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={handleAnnulerActe}
                  >
                    Annuler l'acte
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <div className="card" style={{ marginBottom: "2rem" }}>
        <div className="card__header">
          <h3> Informations du mariage</h3>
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
                  <strong>{formatDateTime(mariage.date_mariage)}</strong>
                </p>
                {mariage.heure_mariage && <p>à {mariage.heure_mariage}</p>}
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
                  Lieu de célébration
                </label>
                <p>
                  <strong>{mariage.lieu_celebration}</strong>
                </p>
                {mariage.arrondissement_celebration && (
                  <p style={{ color: "#666" }}>
                    Arr. {mariage.arrondissement_celebration}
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
                  Régime matrimonial
                </label>
                <p>
                  <strong>{getRegimeLabel(mariage.regime_matrimonial)}</strong>
                </p>
              </div>
              {mariage.notaire_contrat && (
                <div className="detail-item" style={{ marginBottom: "1rem" }}>
                  <label
                    style={{
                      fontWeight: "600",
                      color: "#666",
                      display: "block",
                      marginBottom: "0.25rem",
                    }}
                  >
                    Contrat chez
                  </label>
                  <p>Me {mariage.notaire_contrat}</p>
                  {mariage.date_contrat && (
                    <p style={{ color: "#666" }}>
                      en date du {formatDate(mariage.date_contrat)}
                    </p>
                  )}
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
            <h3> Époux</h3>
          </div>
          <div className="card__body">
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
              <p>
                <strong>
                  {mariage.epoux.prenoms} {mariage.epoux.nom}
                </strong>
              </p>
            </div>
            {mariage.epoux.date_naissance && (
              <div className="detail-item" style={{ marginBottom: "1rem" }}>
                <label
                  style={{
                    fontWeight: "600",
                    color: "#666",
                    display: "block",
                    marginBottom: "0.25rem",
                  }}
                >
                  Né(e) le
                </label>
                <p>{formatDate(mariage.epoux.date_naissance)}</p>
                <p style={{ color: "#666" }}>
                  à {mariage.epoux.lieu_naissance || "Non précisé"}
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
              <p>{mariage.epoux.profession || "Non renseignée"}</p>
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
                Domicile
              </label>
              <p>{mariage.epoux.domicile || "Non renseigné"}</p>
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
                Filiation
              </label>
              <p>
                Père: {mariage.epoux.pere_prenoms}{" "}
                {mariage.epoux.pere_nom || "Non renseigné"}
              </p>
              <p>
                Mère: {mariage.epoux.mere_prenoms}{" "}
                {mariage.epoux.mere_nom || "Non renseignée"}
              </p>
            </div>
            <div className="detail-item">
              <label
                style={{
                  fontWeight: "600",
                  color: "#666",
                  display: "block",
                  marginBottom: "0.25rem",
                }}
              >
                État civil antérieur
              </label>
              <span
                className={`badge badge-${
                  mariage.epoux.etat_civil_anterieur === "celibataire"
                    ? "success"
                    : mariage.epoux.etat_civil_anterieur === "divorce"
                      ? "warning"
                      : "info"
                }`}
              >
                {mariage.epoux.etat_civil_anterieur}
              </span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card__header">
            <h3> Épouse</h3>
          </div>
          <div className="card__body">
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
              <p>
                <strong>
                  {mariage.epouse.prenoms} {mariage.epouse.nom}
                </strong>
              </p>
              {mariage.epouse.nom_naissance &&
                mariage.epouse.nom_naissance !== mariage.epouse.nom && (
                  <p style={{ color: "#666" }}>
                    Née {mariage.epouse.nom_naissance}
                  </p>
                )}
            </div>
            {mariage.epouse.date_naissance && (
              <div className="detail-item" style={{ marginBottom: "1rem" }}>
                <label
                  style={{
                    fontWeight: "600",
                    color: "#666",
                    display: "block",
                    marginBottom: "0.25rem",
                  }}
                >
                  Née le
                </label>
                <p>{formatDate(mariage.epouse.date_naissance)}</p>
                <p style={{ color: "#666" }}>
                  à {mariage.epouse.lieu_naissance || "Non précisé"}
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
              <p>{mariage.epouse.profession || "Non renseignée"}</p>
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
                Domicile
              </label>
              <p>{mariage.epouse.domicile || "Non renseigné"}</p>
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
                Filiation
              </label>
              <p>
                Père: {mariage.epouse.pere_prenoms}{" "}
                {mariage.epouse.pere_nom || "Non renseigné"}
              </p>
              <p>
                Mère: {mariage.epouse.mere_prenoms}{" "}
                {mariage.epouse.mere_nom || "Non renseignée"}
              </p>
            </div>
            <div className="detail-item">
              <label
                style={{
                  fontWeight: "600",
                  color: "#666",
                  display: "block",
                  marginBottom: "0.25rem",
                }}
              >
                État civil antérieur
              </label>
              <span
                className={`badge badge-${
                  mariage.epouse.etat_civil_anterieur === "celibataire"
                    ? "success"
                    : mariage.epouse.etat_civil_anterieur === "divorce"
                      ? "warning"
                      : "info"
                }`}
              >
                {mariage.epouse.etat_civil_anterieur}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Témoins */}
      {(mariage.temoins_epoux?.length > 0 ||
        mariage.temoins_epouse?.length > 0) && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "2rem",
            marginBottom: "2rem",
          }}
        >
          {mariage.temoins_epoux?.length > 0 && (
            <div className="card">
              <div className="card__header">
                <h3> Témoins de l'époux</h3>
              </div>
              <div className="card__body">
                {mariage.temoins_epoux.map((temoin, index) => (
                  <div
                    key={index}
                    style={{
                      padding: "1rem",
                      backgroundColor: "#f8f9fa",
                      borderRadius: "0.5rem",
                      marginBottom:
                        index < mariage.temoins_epoux.length - 1 ? "1rem" : 0,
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
                      <p style={{ color: "#666" }}>
                        Domicile: {temoin.domicile}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {mariage.temoins_epouse?.length > 0 && (
            <div className="card">
              <div className="card__header">
                <h3> Témoins de l'épouse</h3>
              </div>
              <div className="card__body">
                {mariage.temoins_epouse.map((temoin, index) => (
                  <div
                    key={index}
                    style={{
                      padding: "1rem",
                      backgroundColor: "#f8f9fa",
                      borderRadius: "0.5rem",
                      marginBottom:
                        index < mariage.temoins_epouse.length - 1 ? "1rem" : 0,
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
                      <p style={{ color: "#666" }}>
                        Domicile: {temoin.domicile}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {mariage.officier_etat_civil?.nom && (
        <div className="card" style={{ marginBottom: "2rem" }}>
          <div className="card__header">
            <h3> Officier d'état civil</h3>
          </div>
          <div className="card__body">
            <p>
              <strong>{mariage.officier_etat_civil.nom}</strong>
            </p>
            {mariage.officier_etat_civil.titre && (
              <p style={{ color: "#666" }}>
                {mariage.officier_etat_civil.titre}
              </p>
            )}
          </div>
        </div>
      )}

      {mariage.publications && mariage.publications.length > 0 && (
        <div className="card" style={{ marginBottom: "2rem" }}>
          <div className="card__header">
            <h3>Publications</h3>
          </div>
          <div className="card__body">
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
              }}
            >
              {mariage.publications.map((pub, index) => (
                <div
                  key={index}
                  style={{
                    padding: "0.5rem",
                    backgroundColor: "#f8f9fa",
                    borderRadius: "0.25rem",
                  }}
                >
                  <span style={{ fontWeight: "600" }}>
                    {formatDate(pub.date)}
                  </span>{" "}
                  - {pub.lieu}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {mariage.mentions && mariage.mentions.length > 0 && (
        <div className="card" style={{ marginBottom: "2rem" }}>
          <div className="card__header">
            <h3> Mentions Marginales</h3>
          </div>
          <div className="card__body">
            <div
              style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              {mariage.mentions.map((mention, index) => (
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
            mariage.statut === "actif" && (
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

      {mariage.observations && (
        <div className="card" style={{ marginBottom: "2rem" }}>
          <div className="card__header">
            <h3> Observations</h3>
          </div>
          <div className="card__body">
            <p style={{ fontStyle: "italic", color: "#666" }}>
              {mariage.observations}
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
                {mariage.enregistre_par?.prenom} {mariage.enregistre_par?.nom}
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
              <p>{formatDateTime(mariage.createdAt)}</p>
            </div>
            {mariage.modifie_par && (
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
                    {mariage.modifie_par?.prenom} {mariage.modifie_par?.nom}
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
                  <p>{formatDateTime(mariage.updatedAt)}</p>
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
                    <option value="Divorce">Divorce</option>
                    <option value="Annulation">Annulation</option>
                    <option value="Rectification">Rectification</option>
                    <option value="Changement de régime">
                      Changement de régime
                    </option>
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

export default MariageDetails;

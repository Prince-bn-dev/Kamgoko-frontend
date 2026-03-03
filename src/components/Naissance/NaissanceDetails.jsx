import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { formatDate, formatDateTime } from "../../utils/formatters";

const NaissanceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [naissance, setNaissance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showMentionModal, setShowMentionModal] = useState(false);
  const [mentionData, setMentionData] = useState({
    type_mention: "",
    contenu: "",
    date_mention: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    fetchNaissance();
  }, [id]);

  const fetchNaissance = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/naissances/${id}`);
      setNaissance(response.data);
    } catch (error) {
      console.error("Error fetching naissance:", error);
      setError("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  const handleAddMention = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/naissances/${id}/mentions`, mentionData);
      setShowMentionModal(false);
      setMentionData({
        type_mention: "",
        contenu: "",
        date_mention: new Date().toISOString().split("T")[0],
      });
      fetchNaissance();
    } catch (error) {
      console.error("Error adding mention:", error);
    }
  };

  const handleAnnulerActe = async () => {
    if (
      window.confirm(
        "Êtes-vous sûr de vouloir annuler cet acte de naissance ? Cette action est irréversible.",
      )
    ) {
      try {
        await api.put(`/naissances/${id}/annuler`);
        fetchNaissance();
      } catch (error) {
        console.error("Error cancelling acte:", error);
      }
    }
  };

  const generatePDF = async () => {
    try {
      const response = await api.get(`/pdf/naissance/${id}`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `acte_naissance_${naissance.numero_acte}.pdf`,
      );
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

  if (error || !naissance) {
    return (
      <div className="card">
        <div
          className="card__body"
          style={{ textAlign: "center", padding: "3rem" }}
        >
          <h3 style={{ color: "#e74c3c", marginBottom: "1rem" }}>Erreur</h3>
          <p>{error || "Acte de naissance non trouvé"}</p>
          <button
            className="btn btn-primary"
            onClick={() => navigate("/naissances")}
            style={{ marginTop: "1rem" }}
          >
            Retour à la liste
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="content-wrapper__header">
        <div>
          <h1>Détails de l'Acte de Naissance</h1>
          <p style={{ color: "#666", marginTop: "0.5rem" }}>
            N° {naissance.numero_acte} | Enregistré le{" "}
            {formatDate(naissance.createdAt)}
          </p>
        </div>
        <div style={{ display: "flex", gap: "1rem" }}>
          <button
            className="btn btn-outline"
            onClick={() => navigate("/naissances")}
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
                onClick={() => navigate(`/naissances/${id}/modifier`)}
              >
                Modifier
              </button>
              {user.role === "administrateur" &&
                naissance.statut === "actif" && (
                  <button
                    className="btn btn-danger"
                    onClick={handleAnnulerActe}
                  >
                    Annuler l'acte
                  </button>
                )}
            </>
          )}
        </div>
      </div>

      <div className="card" style={{ marginBottom: "2rem" }}>
        <div className="card__header">
          <h3> Informations de l'enfant</h3>
        </div>
        <div className="card__body">
          <div
            className="details-grid"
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
                    {naissance.enfant.prenoms} {naissance.enfant.nom}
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
                    className={`badge badge-${naissance.enfant.sexe === "M" ? "success" : "warning"}`}
                  >
                    {naissance.enfant.sexe === "M" ? "♂ Masculin" : "♀ Féminin"}
                  </span>
                </p>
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
                  Date et heure de naissance
                </label>
                <p>{formatDateTime(naissance.enfant.date_naissance)}</p>
                {naissance.enfant.heure_naissance && (
                  <p style={{ color: "#666" }}>
                    à {naissance.enfant.heure_naissance}
                  </p>
                )}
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
                  Lieu de naissance
                </label>
                <p>
                  {naissance.enfant.lieu_naissance}
                  {naissance.enfant.arrondissement_naissance && (
                    <span style={{ color: "#666" }}>
                      {" "}
                      - Arr. {naissance.enfant.arrondissement_naissance}
                    </span>
                  )}
                </p>
                <p style={{ color: "#666" }}>
                  {naissance.enfant.commune_naissance},{" "}
                  {naissance.enfant.departement_naissance}
                  {naissance.enfant.pays_naissance !== "Bénin" &&
                    `, ${naissance.enfant.pays_naissance}`}
                </p>
              </div>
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
            <h3> Père</h3>
          </div>
          <div className="card__body">
            {naissance.pere?.nom ? (
              <>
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
                      {naissance.pere.prenoms} {naissance.pere.nom}
                    </strong>
                  </p>
                </div>
                {naissance.pere.date_naissance && (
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
                    <p>{formatDate(naissance.pere.date_naissance)}</p>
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
                  <p>{naissance.pere.profession || "Non renseignée"}</p>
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
                  <p>{naissance.pere.nationalite || "Béninoise"}</p>
                </div>
                {naissance.pere.domicile && (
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
                    <p>{naissance.pere.domicile}</p>
                  </div>
                )}
                {naissance.pere.numero_piece_identite && (
                  <div className="detail-item">
                    <label
                      style={{
                        fontWeight: "600",
                        color: "#666",
                        display: "block",
                        marginBottom: "0.25rem",
                      }}
                    >
                      Pièce d'identité
                    </label>
                    <p>
                      {naissance.pere.type_piece || "CNI"}:{" "}
                      {naissance.pere.numero_piece_identite}
                    </p>
                  </div>
                )}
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
                  {naissance.mere.prenoms} {naissance.mere.nom}
                </strong>
              </p>
            </div>
            {naissance.mere.date_naissance && (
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
                <p>{formatDate(naissance.mere.date_naissance)}</p>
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
              <p>{naissance.mere.profession || "Non renseignée"}</p>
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
              <p>{naissance.mere.nationalite || "Béninoise"}</p>
            </div>
            {naissance.mere.domicile && (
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
                <p>{naissance.mere.domicile}</p>
              </div>
            )}
            {naissance.mere.numero_piece_identite && (
              <div className="detail-item">
                <label
                  style={{
                    fontWeight: "600",
                    color: "#666",
                    display: "block",
                    marginBottom: "0.25rem",
                  }}
                >
                  Pièce d'identité
                </label>
                <p>
                  {naissance.mere.type_piece || "CNI"}:{" "}
                  {naissance.mere.numero_piece_identite}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {naissance.declarant?.nom && (
        <div className="card" style={{ marginBottom: "2rem" }}>
          <div className="card__header">
            <h3> Déclarant</h3>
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
                    {naissance.declarant.prenoms} {naissance.declarant.nom}
                  </strong>
                </p>
              </div>
              {naissance.declarant.qualite && (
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
                  <p>{naissance.declarant.qualite}</p>
                </div>
              )}
              {naissance.declarant.domicile && (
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
                  <p>{naissance.declarant.domicile}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {naissance.temoins && naissance.temoins.length > 0 && (
        <div className="card" style={{ marginBottom: "2rem" }}>
          <div className="card__header">
            <h3> Témoins</h3>
          </div>
          <div className="card__body">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: "1.5rem",
              }}
            >
              {naissance.temoins.map((temoin, index) => (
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

      {naissance.jugement_suppletif && (
        <div
          className="card"
          style={{ marginBottom: "2rem", borderLeft: "4px solid #f39c12" }}
        >
          <div className="card__header">
            <h3> Jugement Supplétif</h3>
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
                  Numéro du jugement
                </label>
                <p>
                  <strong>{naissance.jugement_suppletif.numero}</strong>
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
                  Date du jugement
                </label>
                <p>{formatDate(naissance.jugement_suppletif.date)}</p>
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
                  Tribunal
                </label>
                <p>{naissance.jugement_suppletif.tribunal}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {naissance.mentions && naissance.mentions.length > 0 && (
        <div className="card" style={{ marginBottom: "2rem" }}>
          <div className="card__header">
            <h3> Mentions Marginales</h3>
          </div>
          <div className="card__body">
            <div
              style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              {naissance.mentions.map((mention, index) => (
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
            naissance.statut === "actif" && (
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

      {naissance.observations && (
        <div className="card" style={{ marginBottom: "2rem" }}>
          <div className="card__header">
            <h3> Observations</h3>
          </div>
          <div className="card__body">
            <p style={{ fontStyle: "italic", color: "#666" }}>
              {naissance.observations}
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
                {naissance.enregistre_par?.prenom}{" "}
                {naissance.enregistre_par?.nom}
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
              <p>{formatDateTime(naissance.createdAt)}</p>
            </div>
            {naissance.modifie_par && (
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
                    {naissance.modifie_par?.prenom} {naissance.modifie_par?.nom}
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
                  <p>{formatDateTime(naissance.updatedAt)}</p>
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
                    <option value="Reconnaissance">Reconnaissance</option>
                    <option value="Adoption">Adoption</option>
                    <option value="Légitimation">Légitimation</option>
                    <option value="Changement de nom">Changement de nom</option>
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

export default NaissanceDetails;

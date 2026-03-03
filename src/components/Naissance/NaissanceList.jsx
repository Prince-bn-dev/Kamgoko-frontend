import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { formatDate } from "../../utils/formatters";

const NaissanceList = () => {
  const [naissances, setNaissances] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    pages: 0,
    limit: 10,
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState({
    annee: new Date().getFullYear(),
    statut: "actif",
    page: 1,
    limit: 10,
  });

  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    fetchNaissances();
  }, [filter.annee, filter.statut, filter.page, filter.limit]);

  const fetchNaissances = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        annee: filter.annee,
        statut: filter.statut,
        page: filter.page,
        limit: filter.limit,
        search: searchTerm,
      });

      const response = await api.get(`/naissances?`);
      console.log(response);

      // Vérifier la structure de la réponse
      if (response.data && Array.isArray(response.data.data)) {
        setNaissances(response.data.data);
        setPagination({
          total: response.data.total || 0,
          page: response.data.page || 1,
          pages: response.data.pages || 0,
          limit: filter.limit,
        });
      } else if (Array.isArray(response.data)) {
        // Si la réponse est directement un tableau
        setNaissances(response.data);
        setPagination({
          total: response.data.length,
          page: 1,
          pages: 1,
          limit: response.data.length,
        });
      } else {
        console.error("Format de réponse inattendu:", response.data);
        setNaissances([]);
      }
    } catch (error) {
      console.error("Error fetching naissances:", error);
      setNaissances([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilter({ ...filter, page: 1 }); // Revenir à la page 1 lors d'une recherche
    fetchNaissances();
  };

  const handlePageChange = (newPage) => {
    setFilter({ ...filter, page: newPage });
  };

  const handleDelete = async (id) => {
    if (
      window.confirm("Êtes-vous sûr de vouloir annuler cet acte de naissance ?")
    ) {
      try {
        await api.delete(`/naissances/${id}`);
        fetchNaissances();
      } catch (error) {
        console.error("Error deleting naissance:", error);
      }
    }
  };

  const generatePDF = async (id) => {
    try {
      const response = await api.get(`/pdf/naissance/${id}`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `acte_naissance_${id}.pdf`);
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

  return (
    <div>
      <div className="content-wrapper__header">
        <h1>Gestion des Naissances</h1>
        {(user.role === "administrateur" || user.role === "superviseur") && (
          <button
            className="btn btn-primary"
            onClick={() => navigate("/naissances/nouveau")}
          >
            + Nouvel Acte de Naissance
          </button>
        )}
      </div>

      <div className="card" style={{ marginBottom: "2rem" }}>
        <div className="card__body">
          <form onSubmit={handleSearch} className="form-row">
            <div className="form-group">
              <label>Recherche</label>
              <input
                type="text"
                placeholder="Nom, prénom..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Année</label>
              <select
                value={filter.annee}
                onChange={(e) =>
                  setFilter({ ...filter, annee: e.target.value, page: 1 })
                }
              >
                {[2026, 2025, 2024, 2023, 2022, 2021, 2020].map((annee) => (
                  <option key={annee} value={annee}>
                    {annee}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Statut</label>
              <select
                value={filter.statut}
                onChange={(e) =>
                  setFilter({ ...filter, statut: e.target.value, page: 1 })
                }
              >
                <option value="actif">Actif</option>
                <option value="annule">Annulé</option>
                <option value="rectifie">Rectifié</option>
                <option value="">Tous</option>
              </select>
            </div>
            <div className="form-group" style={{ alignSelf: "flex-end" }}>
              <button type="submit" className="btn btn-primary">
                Rechercher
              </button>
            </div>
          </form>
        </div>
      </div>

      {naissances.length === 0 ? (
        <div className="card">
          <div
            className="card__body"
            style={{ textAlign: "center", padding: "3rem" }}
          >
            <p style={{ color: "#999", fontSize: "1.1rem" }}>
              Aucun acte de naissance trouvé
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>N° Acte</th>
                  <th>Date</th>
                  <th>Enfant</th>
                  <th>Parents</th>
                  <th>Lieu</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {naissances.map((naissance) => (
                  <tr key={naissance._id}>
                    <td>{naissance.numero_acte || "N/A"}</td>
                    <td>
                      {naissance.enfant?.date_naissance
                        ? formatDate(naissance.enfant.date_naissance)
                        : "N/A"}
                    </td>
                    <td>
                      <strong>
                        {naissance.enfant?.prenoms || ""}{" "}
                        {naissance.enfant?.nom || ""}
                      </strong>
                      <br />
                      <small>
                        {naissance.enfant?.sexe === "M"
                          ? "Masculin"
                          : "Féminin"}
                      </small>
                    </td>
                    <td>
                      <div>
                        Père: {naissance.pere?.prenoms || ""}{" "}
                        {naissance.pere?.nom || ""}
                      </div>
                      <div>
                        Mère: {naissance.mere?.prenoms || ""}{" "}
                        {naissance.mere?.nom || ""}
                      </div>
                    </td>
                    <td>{naissance.enfant?.lieu_naissance || "N/A"}</td>
                    <td>
                      <span
                        className={`badge badge-${
                          naissance.statut === "actif"
                            ? "success"
                            : naissance.statut === "annule"
                              ? "danger"
                              : "warning"
                        }`}
                      >
                        {naissance.statut || "actif"}
                      </span>
                    </td>
                    <td className="actions">
                      <button
                        className="btn btn-outline btn-small"
                        onClick={() => navigate(`/naissances/${naissance._id}`)}
                      >
                        Voir
                      </button>
                      {(user.role === "administrateur" ||
                        user.role === "superviseur") && (
                        <>
                          <button
                            className="btn btn-outline btn-small"
                            onClick={() =>
                              navigate(`/naissances/${naissance._id}/modifier`)
                            }
                          >
                            Modifier
                          </button>
                          <button
                            className="btn btn-warning btn-small"
                            onClick={() => generatePDF(naissance._id)}
                          >
                            PDF
                          </button>
                          {user.role === "administrateur" &&
                            naissance.statut === "actif" && (
                              <button
                                className="btn btn-danger btn-small"
                                onClick={() => handleDelete(naissance._id)}
                              >
                                Annuler
                              </button>
                            )}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "0.5rem",
                marginTop: "2rem",
              }}
            >
              <button
                className="btn btn-outline btn-small"
                onClick={() => handlePageChange(filter.page - 1)}
                disabled={filter.page === 1}
              >
                ← Précédent
              </button>

              {[...Array(pagination.pages)].map((_, i) => (
                <button
                  key={i + 1}
                  className={`btn btn-${filter.page === i + 1 ? "primary" : "outline"} btn-small`}
                  onClick={() => handlePageChange(i + 1)}
                >
                  {i + 1}
                </button>
              ))}

              <button
                className="btn btn-outline btn-small"
                onClick={() => handlePageChange(filter.page + 1)}
                disabled={filter.page === pagination.pages}
              >
                Suivant →
              </button>
            </div>
          )}

          <div style={{ textAlign: "right", marginTop: "1rem", color: "#666" }}>
            Total: {pagination.total} acte(s) - Page {filter.page} sur{" "}
            {pagination.pages}
          </div>
        </>
      )}
    </div>
  );
};

export default NaissanceList;

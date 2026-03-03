import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { formatDate } from "../../utils/formatters";

const MariageList = () => {
  const [mariages, setMariages] = useState([]);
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
    fetchMariages();
  }, [filter.annee, filter.statut, filter.page, filter.limit]);

  const fetchMariages = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        annee: filter.annee,
        statut: filter.statut,
        page: filter.page,
        limit: filter.limit,
      });

      if (searchTerm) {
        params.append("search", searchTerm);
      }

      const response = await api.get(`/mariages`);

      if (response.data && typeof response.data === "object") {
        if (Array.isArray(response.data.data)) {
          setMariages(response.data.data);
          setPagination({
            total: response.data.total || 0,
            page: response.data.page || 1,
            pages: response.data.pages || 0,
            limit: filter.limit,
          });
        } else if (Array.isArray(response.data)) {
          setMariages(response.data);
          setPagination({
            total: response.data.length,
            page: 1,
            pages: 1,
            limit: response.data.length,
          });
        } else {
          const data = response.data.data || [];
          setMariages(Array.isArray(data) ? data : []);
          setPagination({
            total: response.data.total || 0,
            page: response.data.page || 1,
            pages: response.data.pages || 0,
            limit: filter.limit,
          });
        }
      } else {
        setMariages([]);
      }
    } catch (error) {
      console.error("Error fetching mariages:", error);
      setMariages([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilter({ ...filter, page: 1 });
    fetchMariages();
  };

  const handlePageChange = (newPage) => {
    setFilter({ ...filter, page: newPage });
  };

  const handleDelete = async (id) => {
    if (
      window.confirm("Êtes-vous sûr de vouloir annuler cet acte de mariage ?")
    ) {
      try {
        await api.delete(`/mariages/${id}`);
        fetchMariages();
      } catch (error) {
        console.error("Error deleting mariage:", error);
      }
    }
  };

  const generatePDF = async (id) => {
    try {
      const response = await api.get(`/pdf/mariage/${id}`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `acte_mariage_${id}.pdf`);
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
        <h1>Gestion des Mariages</h1>
        {(user.role === "administrateur" || user.role === "superviseur") && (
          <button
            className="btn btn-primary"
            onClick={() => navigate("/mariages/nouveau")}
          >
            + Nouvel Acte de Mariage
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
                placeholder="Nom des époux..."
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
                <option value="divorce">Divorcé</option>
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

      {mariages.length === 0 ? (
        <div className="card">
          <div
            className="card__body"
            style={{ textAlign: "center", padding: "3rem" }}
          >
            <p style={{ color: "#999", fontSize: "1.1rem" }}>
              Aucun acte de mariage trouvé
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
                  <th>Époux</th>
                  <th>Épouse</th>
                  <th>Lieu</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {mariages.map((mariage) => (
                  <tr key={mariage._id}>
                    <td>{mariage.numero_acte || "N/A"}</td>
                    <td>
                      {mariage.date_mariage
                        ? formatDate(mariage.date_mariage)
                        : "N/A"}
                    </td>
                    <td>
                      <strong>
                        {mariage.epoux?.prenoms || ""}{" "}
                        {mariage.epoux?.nom || ""}
                      </strong>
                      <br />
                      <small>
                        {mariage.epoux?.profession ||
                          "Profession non renseignée"}
                      </small>
                    </td>
                    <td>
                      <strong>
                        {mariage.epouse?.prenoms || ""}{" "}
                        {mariage.epouse?.nom || ""}
                      </strong>
                      <br />
                      <small>
                        {mariage.epouse?.profession ||
                          "Profession non renseignée"}
                      </small>
                    </td>
                    <td>{mariage.lieu_celebration || "N/A"}</td>
                    <td>
                      <span
                        className={`badge badge-${
                          mariage.statut === "actif"
                            ? "success"
                            : mariage.statut === "annule"
                              ? "danger"
                              : mariage.statut === "divorce"
                                ? "warning"
                                : "secondary"
                        }`}
                      >
                        {mariage.statut === "actif"
                          ? "Marié"
                          : mariage.statut === "annule"
                            ? "Annulé"
                            : mariage.statut === "divorce"
                              ? "Divorcé"
                              : mariage.statut || "actif"}
                      </span>
                    </td>
                    <td className="actions">
                      <button
                        className="btn btn-outline btn-small"
                        onClick={() => navigate(`/mariages/${mariage._id}`)}
                      >
                        Voir
                      </button>
                      {(user.role === "administrateur" ||
                        user.role === "superviseur") && (
                        <>
                          <button
                            className="btn btn-outline btn-small"
                            onClick={() =>
                              navigate(`/mariages/${mariage._id}/modifier`)
                            }
                          >
                            Modifier
                          </button>
                          <button
                            className="btn btn-warning btn-small"
                            onClick={() => generatePDF(mariage._id)}
                          >
                            PDF
                          </button>
                          {user.role === "administrateur" &&
                            mariage.statut === "actif" && (
                              <button
                                className="btn btn-danger btn-small"
                                onClick={() => handleDelete(mariage._id)}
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
            {pagination.pages || 1}
          </div>
        </>
      )}
    </div>
  );
};

export default MariageList;

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { formatDate } from "../../utils/formatters";

const DecesList = () => {
  const [deces, setDeces] = useState([]);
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
    fetchDeces();
  }, [filter.annee, filter.statut, filter.page, filter.limit]);

  const fetchDeces = async () => {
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

      const response = await api.get(`/deces`);

      if (response.data && typeof response.data === "object") {
        if (response.data.data && Array.isArray(response.data.data)) {
          setDeces(response.data.data);
          setPagination({
            total: response.data.total || 0,
            page: response.data.page || 1,
            pages: response.data.pages || 0,
            limit: filter.limit,
          });
        } else if (Array.isArray(response.data)) {
          setDeces(response.data);
          setPagination({
            total: response.data.length,
            page: 1,
            pages: 1,
            limit: response.data.length,
          });
        } else {
          console.warn("Format de réponse inattendu:", response.data);
          setDeces([]);
          setPagination({
            total: 0,
            page: 1,
            pages: 0,
            limit: filter.limit,
          });
        }
      } else {
        setDeces([]);
      }
    } catch (error) {
      console.error("Error fetching deces:", error);
      setDeces([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilter({ ...filter, page: 1 });
    fetchDeces();
  };

  const handlePageChange = (newPage) => {
    setFilter({ ...filter, page: newPage });
  };

  const handleDelete = async (id) => {
    if (
      window.confirm("Êtes-vous sûr de vouloir annuler cet acte de décès ?")
    ) {
      try {
        await api.delete(`/deces/${id}`);
        fetchDeces();
      } catch (error) {
        console.error("Error deleting deces:", error);
      }
    }
  };

  const generatePDF = async (id) => {
    try {
      const response = await api.get(`/pdf/deces/${id}`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `acte_deces_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error generating PDF:", error);
    }
  };

  const calculateAge = (dateNaissance, dateDeces) => {
    if (!dateNaissance || !dateDeces) return null;
    const birth = new Date(dateNaissance);
    const death = new Date(dateDeces);
    let age = death.getFullYear() - birth.getFullYear();
    const m = death.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && death.getDate() < birth.getDate())) {
      age--;
    }
    return age;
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
        <h1>Gestion des Décès</h1>
        {(user.role === "administrateur" || user.role === "superviseur") && (
          <button
            className="btn btn-primary"
            onClick={() => navigate("/deces/nouveau")}
          >
            + Nouvel Acte de Décès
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
                placeholder="Nom du défunt..."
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

      {deces.length === 0 ? (
        <div className="card">
          <div
            className="card__body"
            style={{ textAlign: "center", padding: "3rem" }}
          >
            <p style={{ color: "#999", fontSize: "1.1rem" }}>
              Aucun acte de décès trouvé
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
                  <th>Date décès</th>
                  <th>Défunt</th>
                  <th>Âge</th>
                  <th>Lieu</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {deces.map((item) => {
                  const age = calculateAge(
                    item.defunt?.date_naissance,
                    item.date_deces,
                  );

                  return (
                    <tr key={item._id}>
                      <td>{item.numero_acte || "N/A"}</td>
                      <td>
                        {item.date_deces ? formatDate(item.date_deces) : "N/A"}
                      </td>
                      <td>
                        <strong>
                          {item.defunt?.prenoms || ""} {item.defunt?.nom || ""}
                        </strong>
                        <br />
                        <small>
                          {item.defunt?.sexe === "M" ? "♂ Homme" : "♀ Femme"}
                        </small>
                      </td>
                      <td>{age ? `${age} ans` : "Non renseigné"}</td>
                      <td>{item.lieu_deces || "N/A"}</td>
                      <td>
                        <span
                          className={`badge badge-${
                            item.statut === "actif" ? "success" : "danger"
                          }`}
                        >
                          {item.statut === "actif" ? "Actif" : "Annulé"}
                        </span>
                      </td>
                      <td className="actions">
                        <button
                          className="btn btn-outline btn-small"
                          onClick={() => navigate(`/deces/${item._id}`)}
                        >
                          Voir
                        </button>
                        {(user.role === "administrateur" ||
                          user.role === "superviseur") && (
                          <>
                            <button
                              className="btn btn-outline btn-small"
                              onClick={() =>
                                navigate(`/deces/${item._id}/modifier`)
                              }
                            >
                              Modifier
                            </button>
                            <button
                              className="btn btn-warning btn-small"
                              onClick={() => generatePDF(item._id)}
                            >
                              PDF
                            </button>
                            {user.role === "administrateur" &&
                              item.statut === "actif" && (
                                <button
                                  className="btn btn-danger btn-small"
                                  onClick={() => handleDelete(item._id)}
                                >
                                  Annuler
                                </button>
                              )}
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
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

export default DecesList;

import React, { useState, useEffect } from "react";
import api from "../../services/api";

const ArrondissementList = () => {
  const [arrondissements, setArrondissements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    nom: "",
    code: "",
    chef_lieu: "",
  });

  useEffect(() => {
    fetchArrondissements();
  }, []);

  const fetchArrondissements = async () => {
    try {
      setLoading(true);
      const response = await api.get("/auth/arrondissements");
      setArrondissements(response.data);
      fetchStats();
    } catch (error) {
      console.error("Error fetching arrondissements:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get("/stats/par-arrondissement");
      console.log("Stats reçues:", response.data);

      const statsData = {};

      if (Array.isArray(response.data.naissances)) {
        response.data.naissances.forEach((item) => {
          if (!statsData[item._id]) {
            statsData[item._id] = {
              naissances: 0,
              mariages: 0,
              deces: 0,
              total: 0,
              nom: item.nom,
              numero: item.numero,
            };
          }
          statsData[item._id].naissances = item.count || 0;
          statsData[item._id].total += item.count || 0;
        });
      }

      if (Array.isArray(response.data.mariages)) {
        response.data.mariages.forEach((item) => {
          if (!statsData[item._id]) {
            statsData[item._id] = {
              naissances: 0,
              mariages: 0,
              deces: 0,
              total: 0,
              nom: item.nom,
              numero: item.numero,
            };
          }
          statsData[item._id].mariages = item.count || 0;
          statsData[item._id].total += item.count || 0;
        });
      }

      if (Array.isArray(response.data.deces)) {
        response.data.deces.forEach((item) => {
          if (!statsData[item._id]) {
            statsData[item._id] = {
              naissances: 0,
              mariages: 0,
              deces: 0,
              total: 0,
              nom: item.nom,
              numero: item.numero,
            };
          }
          statsData[item._id].deces = item.count || 0;
          statsData[item._id].total += item.count || 0;
        });
      }

      setStats(statsData);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const handleToggleActif = async (id) => {
    try {
      await api.put(`/arrondissements/${id}/toggle-actif`);
      fetchArrondissements();
    } catch (error) {
      console.error("Error toggling arrondissement status:", error);
    }
  };

  const handleEdit = (arr) => {
    setEditingId(arr._id);
    setEditForm({
      nom: arr.nom,
      code: arr.code,
      chef_lieu: arr.chef_lieu || "",
    });
  };

  const handleUpdate = async (id) => {
    try {
      await api.put(`/arrondissements/${id}`, editForm);
      setEditingId(null);
      fetchArrondissements();
    } catch (error) {
      console.error("Error updating arrondissement:", error);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditForm({
      nom: "",
      code: "",
      chef_lieu: "",
    });
  };

  if (loading) {
    return (
      <div className="spinner">
        <div className="spinner__circle"></div>
      </div>
    );
  }

  const totalActes = Object.values(stats).reduce(
    (acc, s) => acc + (s.total || 0),
    0,
  );

  return (
    <div>
      <div className="content-wrapper__header">
        <h1>Gestion des Arrondissements</h1>
      </div>

      <div className="stats-grid" style={{ marginBottom: "2rem" }}>
        <div className="stat-card" style={{ borderLeftColor: "#3498db" }}>
          <div className="stat-card__title">Total Arrondissements</div>
          <div className="stat-card__value">{arrondissements.length}</div>
        </div>
        <div className="stat-card" style={{ borderLeftColor: "#2ecc71" }}>
          <div className="stat-card__title">Arrondissements actifs</div>
          <div className="stat-card__value">
            {arrondissements.filter((a) => a.actif).length}
          </div>
        </div>
        <div className="stat-card" style={{ borderLeftColor: "#e74c3c" }}>
          <div className="stat-card__title">Total actes</div>
          <div className="stat-card__value">{totalActes}</div>
        </div>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>N°</th>
              <th>Nom</th>
              <th>Code</th>
              <th>Chef-lieu</th>
              <th>Statistiques</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {arrondissements.map((arr) => {
              const arrStats = stats[arr._id] || {
                naissances: 0,
                mariages: 0,
                deces: 0,
                total: 0,
              };

              return (
                <tr key={arr._id} className="form-group">
                  <td>
                    <strong>{arr.numero}</strong>
                  </td>
                  <td>
                    {editingId === arr._id ? (
                      <input
                        type="text"
                        value={editForm.nom}
                        onChange={(e) =>
                          setEditForm({ ...editForm, nom: e.target.value })
                        }
                        style={{ width: "100%" }}
                      />
                    ) : (
                      arr.nom
                    )}
                  </td>
                  <td>
                    {editingId === arr._id ? (
                      <input
                        type="text"
                        value={editForm.code}
                        onChange={(e) =>
                          setEditForm({ ...editForm, code: e.target.value })
                        }
                        style={{ width: "100%" }}
                      />
                    ) : (
                      arr.code
                    )}
                  </td>
                  <td>
                    {editingId === arr._id ? (
                      <input
                        type="text"
                        value={editForm.chef_lieu}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            chef_lieu: e.target.value,
                          })
                        }
                        style={{ width: "100%" }}
                      />
                    ) : (
                      arr.chef_lieu || "-"
                    )}
                  </td>
                  <td>
                    <div
                      style={{
                        display: "flex",
                        gap: "1rem",
                        fontSize: "0.9rem",
                        flexWrap: "wrap",
                      }}
                    >
                      <span style={{ color: "#2ecc71", fontWeight: "600" }}>
                        N {arrStats.naissances}
                      </span>
                      <span style={{ color: "#f39c12", fontWeight: "600" }}>
                        M {arrStats.mariages}
                      </span>
                      <span style={{ color: "#e74c3c", fontWeight: "600" }}>
                        D {arrStats.deces}
                      </span>
                      <span style={{ fontWeight: "600", color: "#3498db" }}>
                        G {arrStats.total}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span
                      className={`badge badge-${arr.actif ? "success" : "danger"}`}
                    >
                      {arr.actif ? " Actif" : " Inactif"}
                    </span>
                  </td>
                  <td className="actions">
                    {editingId === arr._id ? (
                      <>
                        <button
                          className="btn btn-success btn-small"
                          onClick={() => handleUpdate(arr._id)}
                        >
                          ✓ Valider
                        </button>
                        <button
                          className="btn btn-outline btn-small"
                          onClick={handleCancel}
                        >
                          ✗ Annuler
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="btn btn-outline btn-small"
                          onClick={() => handleEdit(arr)}
                        >
                          Modifier
                        </button>
                        <button
                          className={`btn btn-${arr.actif ? "warning" : "success"} btn-small`}
                          onClick={() => handleToggleActif(arr._id, arr.actif)}
                        >
                          {arr.actif ? "Désactiver" : "Activer"}
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ marginTop: "2rem" }}>
        <div className="card__header">
          <h3>Résumé des statistiques</h3>
        </div>
        <div className="card__body">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "2rem",
              textAlign: "center",
            }}
          >
            <div>
              <div style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
                {Object.values(stats).reduce(
                  (acc, s) => acc + (s.naissances || 0),
                  0,
                )}
              </div>
              <div style={{ color: "#666" }}>Total Naissances</div>
            </div>
            <div>
              <div style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
                {Object.values(stats).reduce(
                  (acc, s) => acc + (s.mariages || 0),
                  0,
                )}
              </div>
              <div style={{ color: "#666" }}>Total Mariages</div>
            </div>
            <div>
              <div style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
                {Object.values(stats).reduce(
                  (acc, s) => acc + (s.deces || 0),
                  0,
                )}
              </div>
              <div style={{ color: "#666" }}>Total Décès</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArrondissementList;

import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { formatDate } from "../../utils/formatters";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    total: { naissances: 0, mariages: 0, deces: 0, global: 0 },
    annee: {
      annee: new Date().getFullYear(),
      naissances: 0,
      mariages: 0,
      deces: 0,
    },
    mois: [],
  });
  const [recentActs, setRecentActs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const navigate = useNavigate();

  const navigateToAct = (type, id, action = "") => {
    const basePath = type === "deces" ? "deces" : `${type}s`;
    const path = action ? `/${basePath}/${id}/${action}` : `/${basePath}/${id}`;
    navigate(path);
  };

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [overviewRes, moisRes] = await Promise.all([
        api.get("/stats/overview", { params: { annee: selectedYear } }),
        api.get("/stats/par-mois", { params: { annee: selectedYear } }),
      ]);

      setStats({
        total: overviewRes.data.total || {
          naissances: 0,
          mariages: 0,
          deces: 0,
          global: 0,
        },
        annee: overviewRes.data.annee || {
          annee: selectedYear,
          naissances: 0,
          mariages: 0,
          deces: 0,
        },
        mois: Array.isArray(moisRes.data) ? moisRes.data : [],
      });
    } catch (err) {
      console.error("Erreur fetchStats:", err);
      setError("Erreur lors du chargement des statistiques");
    } finally {
      setLoading(false);
    }
  }, [selectedYear]);

  const fetchRecentActs = useCallback(async () => {
    try {
      const res = await api.get("/stats/recent");
      setRecentActs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Erreur fetchRecentActs:", err);
      setRecentActs([]);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchRecentActs();
  }, [fetchRecentActs]);

  const getMonthName = (monthNumber) => {
    const months = [
      "Janvier",
      "Février",
      "Mars",
      "Avril",
      "Mai",
      "Juin",
      "Juillet",
      "Août",
      "Septembre",
      "Octobre",
      "Novembre",
      "Décembre",
    ];
    return months[monthNumber - 1] || `Mois ${monthNumber}`;
  };

  const getDisplayName = (act) => {
    if (act.type === "naissance" && act.enfant)
      return `${act.enfant.prenoms || ""} ${act.enfant.nom || ""}`.trim();
    if (act.type === "mariage") {
      const epoux =
        `${act.epoux?.prenoms || ""} ${act.epoux?.nom || ""}`.trim();
      const epouse =
        `${act.epouse?.prenoms || ""} ${act.epouse?.nom || ""}`.trim();
      return epoux && epouse
        ? `${epoux} & ${epouse}`
        : epoux || epouse || "Non renseigné";
    }
    if (act.type === "deces" && act.defunt)
      return `${act.defunt.prenoms || ""} ${act.defunt.nom || ""}`.trim();
    return "Non renseigné";
  };

  const getActeDate = (act) => {
    const d =
      act.enfant?.date_naissance ||
      act.date_mariage ||
      act.date_deces ||
      act.createdAt;
    return d ? formatDate(d) : "—";
  };

  if (loading) {
    return (
      <div className="spinner">
        <div className="spinner__circle"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div
          className="card__body"
          style={{ textAlign: "center", padding: "3rem" }}
        >
          <h3 style={{ color: "#e74c3c", marginBottom: "1rem" }}>Erreur</h3>
          <p>{error}</p>
          <button
            className="btn btn-primary"
            onClick={() => {
              setError(null);
              fetchStats();
            }}
            style={{ marginTop: "1rem" }}
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Naissances",
      value: stats.total.naissances,
      color: "#2ecc71",
      bgColor: "rgba(46,204,113,0.1)",
    },
    {
      title: "Mariages",
      value: stats.total.mariages,
      color: "#f39c12",
      bgColor: "rgba(243,156,18,0.1)",
    },
    {
      title: "Décès",
      value: stats.total.deces,
      color: "#e74c3c",
      bgColor: "rgba(231,76,60,0.1)",
    },
    {
      title: "Total Actes",
      value: stats.total.global,
      color: "#3498db",
      bgColor: "rgba(52,152,219,0.1)",
    },
  ];

  return (
    <div>
      <div className="content-wrapper__header">
        <div>
          <h1>Tableau de Bord</h1>
          <p style={{ color: "#666", marginTop: "0.5rem" }}>
            Bienvenue, {user.prenom} {user.nom}
          </p>
        </div>
        <div className="date" style={{ color: "#666" }}>
          {new Date().toLocaleDateString("fr-FR", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </div>
      </div>

      <div className="stats-grid">
        {statCards.map((card, index) => (
          <div
            key={index}
            className="stat-card"
            style={{
              backgroundColor: card.bgColor,
              borderLeft: 0,
            }}
          >
            <div className="stat-card__title">{card.title}</div>
            <div className="stat-card__value" style={{ color: card.color }}>
              {(card.value || 0).toLocaleString()}
            </div>
            <div className="stat-card__change">Total général</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: "2rem" }}>
        <div className="card__header">
          <h3>Statistiques {selectedYear}</h3>
          <div style={{ display: "flex", gap: "1rem" }}>
            <button
              className="btn btn-outline btn-small"
              onClick={() => setSelectedYear((y) => y - 1)}
            >
              ← Année précédente
            </button>
            <button
              className="btn btn-outline btn-small"
              onClick={() => setSelectedYear((y) => y + 1)}
            >
              Année suivante →
            </button>
          </div>
        </div>
        <div className="card__body">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: "2rem",
              textAlign: "center",
              marginBottom: "2rem",
            }}
          >
            <div>
              <div style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
                {stats.annee.naissances}
              </div>
              <div style={{ color: "#666" }}>Naissances</div>
            </div>
            <div>
              <div style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
                {stats.annee.mariages}
              </div>
              <div style={{ color: "#666" }}>Mariages</div>
            </div>
            <div>
              <div style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
                {stats.annee.deces}
              </div>
              <div style={{ color: "#666" }}>Décès</div>
            </div>
          </div>

          {stats.mois.length > 0 && (
            <div>
              <h4 style={{ marginBottom: "1rem" }}>Évolution mensuelle</h4>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit,minmax(60px,1fr))",
                  gap: "0.5rem",
                  alignItems: "end",
                }}
              >
                {stats.mois.map((mois, index) => {
                  const max = Math.max(
                    ...stats.mois.map((m) =>
                      Math.max(m.naissances, m.mariages, m.deces),
                    ),
                    1,
                  );
                  const height = (mois.naissances / max) * 100;
                  return (
                    <div key={index} style={{ textAlign: "center" }}>
                      <div style={{ fontSize: "0.8rem", color: "#666" }}>
                        {mois.naissances}
                      </div>
                      <div
                        style={{
                          height: `${Math.max(height, 5)}px`,
                          width: "100%",
                          backgroundColor: "#2ecc71",
                          borderRadius: "4px 4px 0 0",
                          marginBottom: "0.5rem",
                        }}
                      />
                      <div style={{ fontSize: "0.8rem", fontWeight: "bold" }}>
                        {getMonthName(mois.mois).substring(0, 3)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card__header">
          <h3>Actes Récents</h3>
        </div>
        <div className="card__body">
          {recentActs.length === 0 ? (
            <p style={{ textAlign: "center", color: "#999", padding: "2rem" }}>
              Aucun acte récent à afficher
            </p>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Numéro</th>
                    <th>Nom / Parties</th>
                    <th>Date</th>
                    <th>Arrondissement</th>
                    <th>Enregistré par</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentActs.map((act) => (
                    <tr key={act._id}>
                      <td>
                        <span
                          className={`badge badge-${act.type === "naissance" ? "success" : act.type === "mariage" ? "warning" : "danger"}`}
                        >
                          {act.type === "naissance" && " Naissance"}
                          {act.type === "mariage" && " Mariage"}
                          {act.type === "deces" && " Décès"}
                        </span>
                      </td>
                      <td>{act.numero_acte || "N/A"}</td>
                      <td>
                        <strong>{getDisplayName(act)}</strong>
                      </td>
                      <td>{getActeDate(act)}</td>
                      <td>{act.arrondissement?.nom || "—"}</td>
                      <td>
                        {act.enregistre_par
                          ? `${act.enregistre_par.prenom} ${act.enregistre_par.nom}`
                          : "—"}
                      </td>
                      <td>
                        <span
                          className={`badge badge-${act.statut === "actif" ? "success" : "danger"}`}
                        >
                          {act.statut || "actif"}
                        </span>
                      </td>
                      <td className="actions">
                        <button
                          className="btn"
                          onClick={() => navigateToAct(act.type, act._id)}
                        >
                          Voir
                        </button>
                        {(user.role === "administrateur" ||
                          user.role === "superviseur") && (
                          <button
                            className="btn btn-outline btn-small"
                            onClick={() =>
                              navigateToAct(act.type, act._id, "modifier")
                            }
                          >
                            Modifier
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

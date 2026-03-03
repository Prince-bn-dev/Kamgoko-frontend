import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const Statistiques = () => {
  const [stats, setStats] = useState({
    total: { naissances: 0, mariages: 0, deces: 0, global: 0 },
    annee: {
      annee: new Date().getFullYear(),
      naissances: 0,
      mariages: 0,
      deces: 0,
    },
  });
  const [monthlyStats, setMonthlyStats] = useState([]);
  const [arrStats, setArrStats] = useState({
    naissances: [],
    mariages: [],
    deces: [],
  });
  const [userStats, setUserStats] = useState({
    naissances: [],
    mariages: [],
    deces: [],
  });
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [activeTab, setActiveTab] = useState("global");
  const { user } = useAuth();

  useEffect(() => {
    fetchAllStats();
  }, [selectedYear]);

  const fetchAllStats = async () => {
    setLoading(true);
    try {
      const [overviewRes, monthlyRes, arrRes, userRes] = await Promise.all([
        api.get(`/stats/overview?annee=${selectedYear}`),
        api.get(`/stats/par-mois?annee=${selectedYear}`),
        api.get("/stats/par-arrondissement").catch((err) => {
          console.log("Accès aux stats par arrondissement non autorisé", err);
          return { data: { naissances: [], mariages: [], deces: [] } };
        }),
        api.get("/stats/par-utilisateur").catch((err) => {
          console.log("Accès aux stats par utilisateur non autorisé", err);
          return { data: { naissances: [], mariages: [], deces: [] } };
        }),
      ]);

      setStats(overviewRes.data);
      setMonthlyStats(monthlyRes.data);

      if (arrRes.data) setArrStats(arrRes.data);
      if (userRes.data) setUserStats(userRes.data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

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
    return months[monthNumber - 1];
  };

  const mergeArrStats = () => {
    const allArr = new Map();

    arrStats.naissances.forEach((item) => {
      allArr.set(item._id, {
        _id: item._id,
        nom: item.nom,
        numero: item.numero,
        naissances: item.count,
        mariages: 0,
        deces: 0,
      });
    });

    arrStats.mariages.forEach((item) => {
      const existing = allArr.get(item._id) || {
        _id: item._id,
        nom: item.nom,
        numero: item.numero,
        naissances: 0,
        mariages: item.count,
        deces: 0,
      };
      existing.mariages = item.count;
      allArr.set(item._id, existing);
    });

    arrStats.deces.forEach((item) => {
      const existing = allArr.get(item._id) || {
        _id: item._id,
        nom: item.nom,
        numero: item.numero,
        naissances: 0,
        mariages: 0,
        deces: item.count,
      };
      existing.deces = item.count;
      allArr.set(item._id, existing);
    });

    return Array.from(allArr.values()).sort((a, b) => a.numero - b.numero);
  };

  const mergeUserStats = () => {
    const allUsers = new Map();

    userStats.naissances.forEach((item) => {
      allUsers.set(item._id, {
        _id: item._id,
        nom: item.nom,
        prenom: item.prenom,
        naissances: item.count,
        mariages: 0,
        deces: 0,
      });
    });

    userStats.mariages.forEach((item) => {
      const existing = allUsers.get(item._id) || {
        _id: item._id,
        nom: item.nom,
        prenom: item.prenom,
        naissances: 0,
        mariages: item.count,
        deces: 0,
      };
      existing.mariages = item.count;
      allUsers.set(item._id, existing);
    });

    userStats.deces.forEach((item) => {
      const existing = allUsers.get(item._id) || {
        _id: item._id,
        nom: item.nom,
        prenom: item.prenom,
        naissances: 0,
        mariages: 0,
        deces: item.count,
      };
      existing.deces = item.count;
      allUsers.set(item._id, existing);
    });

    return Array.from(allUsers.values());
  };

  if (loading) {
    return (
      <div className="spinner">
        <div className="spinner__circle"></div>
      </div>
    );
  }

  const mergedArrStats = mergeArrStats();
  const mergedUserStats = mergeUserStats();

  return (
    <div>
      <div className="content-wrapper__header">
        <h1>Statistiques</h1>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="form-control"
            style={{ width: "120px" }}
          >
            {[2026, 2025, 2024, 2023, 2022, 2021, 2020].map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "2rem" }}>
        <button
          className={`btn btn-${activeTab === "global" ? "primary" : "outline"}`}
          onClick={() => setActiveTab("global")}
        >
          Vue d'ensemble
        </button>
        <button
          className={`btn btn-${activeTab === "monthly" ? "primary" : "outline"}`}
          onClick={() => setActiveTab("monthly")}
        >
          Par mois
        </button>
        {user.role === "administrateur" && (
          <>
            <button
              className={`btn btn-${activeTab === "arr" ? "primary" : "outline"}`}
              onClick={() => setActiveTab("arr")}
            >
              Par arrondissement
            </button>
            <button
              className={`btn btn-${activeTab === "users" ? "primary" : "outline"}`}
              onClick={() => setActiveTab("users")}
            >
              Par utilisateur
            </button>
          </>
        )}
      </div>

      {activeTab === "global" && (
        <>
          <div className="stats-grid">
            <div className="stat-card" style={{ border: 0 }}>
              <div className="stat-card__title"> Total Général</div>
              <div className="stat-card__value">{stats.total.global}</div>
              <div className="stat-card__change">Tous les actes</div>
            </div>

            <div className="stat-card" style={{ border: 0 }}>
              <div className="stat-card__title"> Naissances</div>
              <div className="stat-card__value">{stats.total.naissances}</div>
              <div className="stat-card__change">Total</div>
            </div>

            <div className="stat-card" style={{ border: 0 }}>
              <div className="stat-card__title"> Mariages</div>
              <div className="stat-card__value">{stats.total.mariages}</div>
              <div className="stat-card__change">Total</div>
            </div>

            <div className="stat-card" style={{ border: 0 }}>
              <div className="stat-card__title">Décès</div>
              <div className="stat-card__value">{stats.total.deces}</div>
              <div className="stat-card__change">Total</div>
            </div>
          </div>

          <div className="card">
            <div className="card__header">
              <h3>Statistiques {selectedYear}</h3>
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
            </div>
          </div>
        </>
      )}

      {activeTab === "monthly" && (
        <div className="card">
          <div className="card__header">
            <h3>Répartition mensuelle {selectedYear}</h3>
          </div>
          <div className="card__body">
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Mois</th>
                    <th>Naissances</th>
                    <th>Mariages</th>
                    <th>Décès</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyStats.map((month) => (
                    <tr key={month.mois}>
                      <td>
                        <strong>{getMonthName(month.mois)}</strong>
                      </td>
                      <td style={{ color: "#2ecc71", fontWeight: "600" }}>
                        {month.naissances}
                      </td>
                      <td style={{ color: "#f39c12", fontWeight: "600" }}>
                        {month.mariages}
                      </td>
                      <td style={{ color: "#e74c3c", fontWeight: "600" }}>
                        {month.deces}
                      </td>
                      <td style={{ fontWeight: "600" }}>
                        {month.naissances + month.mariages + month.deces}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === "arr" && mergedArrStats.length > 0 && (
        <div className="card">
          <div className="card__header">
            <h3>Répartition par Arrondissement</h3>
          </div>
          <div className="card__body">
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Arrondissement</th>
                    <th>Naissances</th>
                    <th>Mariages</th>
                    <th>Décès</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {mergedArrStats.map((arr) => (
                    <tr key={arr._id}>
                      <td>
                        <strong>Arrondissement {arr.numero}</strong>
                        <br />
                        <small style={{ color: "#666" }}>{arr.nom}</small>
                      </td>
                      <td style={{ color: "#2ecc71", fontWeight: "600" }}>
                        {arr.naissances}
                      </td>
                      <td style={{ color: "#f39c12", fontWeight: "600" }}>
                        {arr.mariages}
                      </td>
                      <td style={{ color: "#e74c3c", fontWeight: "600" }}>
                        {arr.deces}
                      </td>
                      <td style={{ fontWeight: "600" }}>
                        {arr.naissances + arr.mariages + arr.deces}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === "users" && mergedUserStats.length > 0 && (
        <div className="card">
          <div className="card__header">
            <h3>Statistiques par Utilisateur</h3>
          </div>
          <div className="card__body">
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Utilisateur</th>
                    <th>Naissances</th>
                    <th>Mariages</th>
                    <th>Décès</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {mergedUserStats.map((user) => (
                    <tr key={user._id}>
                      <td>
                        <strong>
                          {user.prenom} {user.nom}
                        </strong>
                      </td>
                      <td style={{ color: "#2ecc71", fontWeight: "600" }}>
                        {user.naissances}
                      </td>
                      <td style={{ color: "#f39c12", fontWeight: "600" }}>
                        {user.mariages}
                      </td>
                      <td style={{ color: "#e74c3c", fontWeight: "600" }}>
                        {user.deces}
                      </td>
                      <td style={{ fontWeight: "600" }}>
                        {user.naissances + user.mariages + user.deces}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Statistiques;

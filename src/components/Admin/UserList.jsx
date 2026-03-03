import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { formatDate } from "../../utils/formatters";

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    role: "",
    actif: "",
  });

  const navigate = useNavigate();
  const { user: currentUser } = useAuth();

  useEffect(() => {
    fetchUsers();
  }, [filter]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams(filter);
      const response = await api.get(`/users?${params}`);
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActif = async (id) => {
    try {
      await api.put(`/users/${id}/toggle-actif`);
      fetchUsers();
    } catch (error) {
      console.error("Error toggling user status:", error);
    }
  };

  const handleDelete = async (id) => {
    if (
      window.confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")
    ) {
      try {
        await api.delete(`/users/${id}`);
        fetchUsers();
      } catch (error) {
        console.error("Error deleting user:", error);
      }
    }
  };

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case "administrateur":
        return "badge-danger";
      case "superviseur":
        return "badge-warning";
      case "analytics":
        return "badge-success";
      default:
        return "badge-secondary";
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case "administrateur":
        return "Administrateur";
      case "superviseur":
        return "Superviseur";
      case "analytics":
        return "Analytics";
      default:
        return role;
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
        <h1>Gestion des Utilisateurs</h1>
        <button
          className="btn btn-primary"
          onClick={() => navigate("/admin/users/nouveau")}
        >
          + Nouvel Utilisateur
        </button>
      </div>

      <div className="card" style={{ marginBottom: "2rem" }}>
        <div className="card__body">
          <div className="form-row">
            <div className="form-group">
              <label>Rôle</label>
              <select
                value={filter.role}
                onChange={(e) => setFilter({ ...filter, role: e.target.value })}
              >
                <option value="">Tous les rôles</option>
                <option value="administrateur">Administrateur</option>
                <option value="superviseur">Superviseur</option>
                <option value="analytics">Analytics</option>
              </select>
            </div>
            <div className="form-group">
              <label>Statut</label>
              <select
                value={filter.actif}
                onChange={(e) =>
                  setFilter({ ...filter, actif: e.target.value })
                }
              >
                <option value="">Tous</option>
                <option value="true">Actifs</option>
                <option value="false">Inactifs</option>
              </select>
            </div>
            <div className="form-group" style={{ alignSelf: "flex-end" }}>
              <button className="btn btn-primary" onClick={fetchUsers}>
                Filtrer
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Utilisateur</th>
              <th>Contact</th>
              <th>Rôle</th>
              <th>Arrondissement</th>
              <th>Statut</th>
              <th>Dernière connexion</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>
                  <strong>
                    {user.prenom} {user.nom}
                  </strong>
                  <br />
                  <small style={{ color: "#666" }}>{user.email}</small>
                </td>
                <td>{user.telephone || "Non renseigné"}</td>
                <td>
                  <span className={`badge ${getRoleBadgeClass(user.role)}`}>
                    {getRoleLabel(user.role)}
                  </span>
                </td>
                <td>
                  {user.arrondissement?.nom || (
                    <span style={{ color: "#999", fontStyle: "italic" }}>
                      {user.role === "administrateur" ? "Tous" : "Non assigné"}
                    </span>
                  )}
                </td>
                <td>
                  <span
                    className={`badge badge-${user.actif ? "success" : "danger"}`}
                  >
                    {user.actif ? "Actif" : "Inactif"}
                  </span>
                </td>
                <td>
                  {user.derniere_connexion
                    ? formatDate(user.derniere_connexion)
                    : "Jamais"}
                </td>
                <td className="actions">
                  <button
                    className="btn btn-outline btn-small"
                    onClick={() =>
                      navigate(`/admin/users/${user._id}/modifier`)
                    }
                  >
                    Modifier
                  </button>
                  {user._id !== currentUser._id && (
                    <>
                      <button
                        className={`btn btn-${user.actif ? "warning" : "success"} btn-small`}
                        onClick={() => handleToggleActif(user._id, user.actif)}
                      >
                        {user.actif ? "Désactiver" : "Activer"}
                      </button>
                      <button
                        className="btn btn-danger btn-small"
                        onClick={() => handleDelete(user._id)}
                      >
                        Supprimer
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserList;

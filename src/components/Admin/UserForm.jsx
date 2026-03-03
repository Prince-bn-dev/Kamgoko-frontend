import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

const UserForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [arrondissements, setArrondissements] = useState([]);
  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    password: "",
    role: "superviseur",
    arrondissement: "",
    actif: true,
  });

  useEffect(() => {
    fetchArrondissements();
    if (id) {
      fetchUser();
    }
  }, [id]);

  const fetchArrondissements = async () => {
    try {
      const response = await api.get("/auth/arrondissements");
      setArrondissements(response.data);
    } catch (error) {
      console.error("Error fetching arrondissements:", error);
    }
  };

  const fetchUser = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/users/${id}`);
      const userData = response.data;
      // Ne pas afficher le mot de passe
      delete userData.password;
      setFormData(userData);
    } catch (error) {
      console.error("Error fetching user:", error);
      setError("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (id) {
        await api.put(`/users/${id}`, formData);
      } else {
        await api.post("/users", formData);
      }
      navigate("/admin/users");
    } catch (error) {
      console.error("Error saving user:", error);
      setError(
        error.response?.data?.message || "Erreur lors de l'enregistrement",
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading && id) {
    return (
      <div className="spinner">
        <div className="spinner__circle"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="content-wrapper__header">
        <h1>{id ? "Modifier" : "Nouvel"} Utilisateur</h1>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          {error && (
            <div
              className="alert alert-danger"
              style={{ marginBottom: "1rem" }}
            >
              {error}
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label>Nom *</label>
              <input
                type="text"
                name="nom"
                value={formData.nom}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Prénom *</label>
              <input
                type="text"
                name="prenom"
                value={formData.prenom}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Téléphone</label>
              <input
                type="tel"
                name="telephone"
                value={formData.telephone}
                onChange={handleChange}
              />
            </div>
          </div>

          {!id && (
            <div className="form-group">
              <label>Mot de passe *</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required={!id}
                minLength="6"
              />
              <small style={{ color: "#666" }}>Minimum 6 caractères</small>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label>Rôle *</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
              >
                <option value="administrateur">Administrateur</option>
                <option value="superviseur">Superviseur</option>
                <option value="analytics">Analytics</option>
              </select>
            </div>

            {formData.role !== "administrateur" && (
              <div className="form-group">
                <label>Arrondissement *</label>
                <select
                  name="arrondissement"
                  value={formData.arrondissement}
                  onChange={handleChange}
                  required={formData.role !== "administrateur"}
                >
                  <option value="">Sélectionner un arrondissement</option>
                  {arrondissements.map((arr) => (
                    <option key={arr._id} value={arr._id}>
                      {arr.nom} (Arr. {arr.numero})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {id && (
            <div style={{ display: "flex", gap: "2px" }}>
              <input
                type="checkbox"
                name="actif"
                checked={formData.actif}
                onChange={handleChange}
              />
              <label
                style={{
                  display: "flex",
                }}
              >
                Compte actif
              </label>
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate("/admin/users")}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserForm;

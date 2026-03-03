import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

const NaissanceForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    enfant: {
      nom: "",
      prenoms: "",
      sexe: "",
      date_naissance: "",
      heure_naissance: "",
      lieu_naissance: "",
      arrondissement_naissance: "",
      commune_naissance: "Cotonou",
      departement_naissance: "Littoral",
      pays_naissance: "Bénin",
    },
    pere: {
      nom: "",
      prenoms: "",
      date_naissance: "",
      lieu_naissance: "",
      profession: "",
      nationalite: "Béninoise",
      domicile: "",
      numero_piece_identite: "",
      type_piece: "",
    },
    mere: {
      nom: "",
      prenoms: "",
      date_naissance: "",
      lieu_naissance: "",
      profession: "",
      nationalite: "Béninoise",
      domicile: "",
      numero_piece_identite: "",
      type_piece: "",
    },
    declarant: {
      nom: "",
      prenoms: "",
      qualite: "",
      domicile: "",
    },
    temoins: [
      {
        nom: "",
        prenoms: "",
        age: "",
        profession: "",
        domicile: "",
      },
    ],
    observations: "",
  });

  useEffect(() => {
    if (id) {
      fetchNaissance();
    }
  }, [id]);

  const fetchNaissance = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/naissances/${id}`);
      setFormData(response.data);
    } catch (error) {
      console.error("Error fetching naissance:", error);
      setError("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const handleTemoinChange = (index, field, value) => {
    const updatedTemoins = [...formData.temoins];
    updatedTemoins[index] = {
      ...updatedTemoins[index],
      [field]: value,
    };
    setFormData((prev) => ({
      ...prev,
      temoins: updatedTemoins,
    }));
  };

  const addTemoin = () => {
    setFormData((prev) => ({
      ...prev,
      temoins: [
        ...prev.temoins,
        {
          nom: "",
          prenoms: "",
          age: "",
          profession: "",
          domicile: "",
        },
      ],
    }));
  };

  const removeTemoin = (index) => {
    setFormData((prev) => ({
      ...prev,
      temoins: prev.temoins.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (id) {
        await api.put(`/naissances/${id}`, formData);
      } else {
        await api.post("/naissances", formData);
      }
      navigate("/naissances");
    } catch (error) {
      console.error("Error saving naissance:", error);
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
        <h1>{id ? "Modifier" : "Nouvel"} Acte de Naissance</h1>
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

          <h3>Informations de l'Enfant</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Nom *</label>
              <input
                type="text"
                value={formData.enfant.nom}
                onChange={(e) => handleChange("enfant", "nom", e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Prénoms *</label>
              <input
                type="text"
                value={formData.enfant.prenoms}
                onChange={(e) =>
                  handleChange("enfant", "prenoms", e.target.value)
                }
                required
              />
            </div>
            <div className="form-group">
              <label>Sexe *</label>
              <select
                value={formData.enfant.sexe}
                onChange={(e) => handleChange("enfant", "sexe", e.target.value)}
                required
              >
                <option value="">Sélectionner</option>
                <option value="M">Masculin</option>
                <option value="F">Féminin</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Date de naissance *</label>
              <input
                type="date"
                value={formData.enfant.date_naissance}
                onChange={(e) =>
                  handleChange("enfant", "date_naissance", e.target.value)
                }
                required
              />
            </div>
            <div className="form-group">
              <label>Heure de naissance</label>
              <input
                type="time"
                value={formData.enfant.heure_naissance}
                onChange={(e) =>
                  handleChange("enfant", "heure_naissance", e.target.value)
                }
              />
            </div>
            <div className="form-group">
              <label>Lieu de naissance *</label>
              <input
                type="text"
                value={formData.enfant.lieu_naissance}
                onChange={(e) =>
                  handleChange("enfant", "lieu_naissance", e.target.value)
                }
                required
              />
            </div>
          </div>

          <h3>Informations du Père</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Nom</label>
              <input
                type="text"
                value={formData.pere.nom}
                onChange={(e) => handleChange("pere", "nom", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Prénoms</label>
              <input
                type="text"
                value={formData.pere.prenoms}
                onChange={(e) =>
                  handleChange("pere", "prenoms", e.target.value)
                }
              />
            </div>
            <div className="form-group">
              <label>Date de naissance</label>
              <input
                type="date"
                value={formData.pere.date_naissance}
                onChange={(e) =>
                  handleChange("pere", "date_naissance", e.target.value)
                }
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Lieu de naissance</label>
              <input
                type="text"
                value={formData.pere.lieu_naissance}
                onChange={(e) =>
                  handleChange("pere", "lieu_naissance", e.target.value)
                }
              />
            </div>
            <div className="form-group">
              <label>Profession</label>
              <input
                type="text"
                value={formData.pere.profession}
                onChange={(e) =>
                  handleChange("pere", "profession", e.target.value)
                }
              />
            </div>
            <div className="form-group">
              <label>Nationalité</label>
              <input
                type="text"
                value={formData.pere.nationalite}
                onChange={(e) =>
                  handleChange("pere", "nationalite", e.target.value)
                }
              />
            </div>
          </div>

          <h3>Informations de la Mère</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Nom *</label>
              <input
                type="text"
                value={formData.mere.nom}
                onChange={(e) => handleChange("mere", "nom", e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Prénoms *</label>
              <input
                type="text"
                value={formData.mere.prenoms}
                onChange={(e) =>
                  handleChange("mere", "prenoms", e.target.value)
                }
                required
              />
            </div>
            <div className="form-group">
              <label>Date de naissance</label>
              <input
                type="date"
                value={formData.mere.date_naissance}
                onChange={(e) =>
                  handleChange("mere", "date_naissance", e.target.value)
                }
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Lieu de naissance</label>
              <input
                type="text"
                value={formData.mere.lieu_naissance}
                onChange={(e) =>
                  handleChange("mere", "lieu_naissance", e.target.value)
                }
              />
            </div>
            <div className="form-group">
              <label>Profession</label>
              <input
                type="text"
                value={formData.mere.profession}
                onChange={(e) =>
                  handleChange("mere", "profession", e.target.value)
                }
              />
            </div>
            <div className="form-group">
              <label>Nationalité</label>
              <input
                type="text"
                value={formData.mere.nationalite}
                onChange={(e) =>
                  handleChange("mere", "nationalite", e.target.value)
                }
              />
            </div>
          </div>

          <h3>Déclarant</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Nom</label>
              <input
                type="text"
                value={formData.declarant.nom}
                onChange={(e) =>
                  handleChange("declarant", "nom", e.target.value)
                }
              />
            </div>
            <div className="form-group">
              <label>Prénoms</label>
              <input
                type="text"
                value={formData.declarant.prenoms}
                onChange={(e) =>
                  handleChange("declarant", "prenoms", e.target.value)
                }
              />
            </div>
            <div className="form-group">
              <label>Qualité</label>
              <input
                type="text"
                value={formData.declarant.qualite}
                onChange={(e) =>
                  handleChange("declarant", "qualite", e.target.value)
                }
              />
            </div>
          </div>

          <h3>Témoins</h3>
          {formData.temoins.map((temoin, index) => (
            <div key={index} className="card" style={{ marginBottom: "1rem" }}>
              <div className="card__header">
                <h4>Témoin {index + 1}</h4>
                <button
                  type="button"
                  className="btn btn-danger btn-small"
                  onClick={() => removeTemoin(index)}
                >
                  Supprimer
                </button>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Nom</label>
                  <input
                    type="text"
                    value={temoin.nom}
                    onChange={(e) =>
                      handleTemoinChange(index, "nom", e.target.value)
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Prénoms</label>
                  <input
                    type="text"
                    value={temoin.prenoms}
                    onChange={(e) =>
                      handleTemoinChange(index, "prenoms", e.target.value)
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Âge</label>
                  <input
                    type="number"
                    value={temoin.age}
                    onChange={(e) =>
                      handleTemoinChange(index, "age", e.target.value)
                    }
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Profession</label>
                  <input
                    type="text"
                    value={temoin.profession}
                    onChange={(e) =>
                      handleTemoinChange(index, "profession", e.target.value)
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Domicile</label>
                  <input
                    type="text"
                    value={temoin.domicile}
                    onChange={(e) =>
                      handleTemoinChange(index, "domicile", e.target.value)
                    }
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            className="btn btn-outline"
            onClick={addTemoin}
            style={{ marginBottom: "1rem" }}
          >
            + Ajouter un témoin
          </button>

          <div className="form-group">
            <label>Observations</label>
            <textarea
              value={formData.observations}
              onChange={(e) =>
                setFormData({ ...formData, observations: e.target.value })
              }
              rows="4"
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate("/naissances")}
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

export default NaissanceForm;

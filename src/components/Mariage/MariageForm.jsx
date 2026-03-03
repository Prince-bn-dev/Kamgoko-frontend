import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

const MariageForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    numero_acte: "",
    annee: new Date().getFullYear(),
    date_mariage: "",
    heure_mariage: "",
    lieu_celebration: "",
    arrondissement_celebration: "",

    epoux: {
      nom: "",
      prenoms: "",
      date_naissance: "",
      lieu_naissance: "",
      commune_naissance: "",
      departement_naissance: "",
      pays_naissance: "Bénin",
      profession: "",
      domicile: "",
      nationalite: "Béninoise",
      numero_piece_identite: "",
      type_piece: "CNI",
      etat_civil_anterieur: "celibataire",
      pere_nom: "",
      pere_prenoms: "",
      mere_nom: "",
      mere_prenoms: "",
    },

    epouse: {
      nom: "",
      prenoms: "",
      nom_naissance: "",
      date_naissance: "",
      lieu_naissance: "",
      commune_naissance: "",
      departement_naissance: "",
      pays_naissance: "Bénin",
      profession: "",
      domicile: "",
      nationalite: "Béninoise",
      numero_piece_identite: "",
      type_piece: "CNI",
      etat_civil_anterieur: "celibataire",
      pere_nom: "",
      pere_prenoms: "",
      mere_nom: "",
      mere_prenoms: "",
    },

    regime_matrimonial: "communaute_reduite_aux_acquets",
    notaire_contrat: "",
    date_contrat: "",

    temoins_epoux: [
      {
        nom: "",
        prenoms: "",
        age: "",
        profession: "",
        domicile: "",
      },
    ],

    temoins_epouse: [
      {
        nom: "",
        prenoms: "",
        age: "",
        profession: "",
        domicile: "",
      },
    ],

    officier_etat_civil: {
      nom: "",
      titre: "",
    },

    publications: [],
    observations: "",
  });

  useEffect(() => {
    if (id) {
      fetchMariage();
    }
  }, [id]);

  const fetchMariage = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/mariages/${id}`);
      setFormData(response.data);
    } catch (error) {
      console.error("Error fetching mariage:", error);
      setError("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  const handleEpouxChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      epoux: {
        ...prev.epoux,
        [field]: value,
      },
    }));
  };

  const handleEpouseChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      epouse: {
        ...prev.epouse,
        [field]: value,
      },
    }));
  };

  const handleTemoinChange = (type, index, field, value) => {
    const updatedTemoins = [...formData[type]];
    updatedTemoins[index] = {
      ...updatedTemoins[index],
      [field]: value,
    };
    setFormData((prev) => ({
      ...prev,
      [type]: updatedTemoins,
    }));
  };

  const addTemoin = (type) => {
    setFormData((prev) => ({
      ...prev,
      [type]: [
        ...prev[type],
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

  const removeTemoin = (type, index) => {
    setFormData((prev) => ({
      ...prev,
      [type]: prev[type].filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (id) {
        await api.put(`/mariages/${id}`, formData);
      } else {
        await api.post("/mariages", formData);
      }
      navigate("/mariages");
    } catch (error) {
      console.error("Error saving mariage:", error);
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
        <h1>{id ? "Modifier" : "Nouvel"} Acte de Mariage</h1>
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

          <h3>Informations du Mariage</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Date du mariage *</label>
              <input
                type="date"
                value={formData.date_mariage}
                onChange={(e) =>
                  setFormData({ ...formData, date_mariage: e.target.value })
                }
                required
              />
            </div>
            <div className="form-group">
              <label>Heure du mariage</label>
              <input
                type="time"
                value={formData.heure_mariage}
                onChange={(e) =>
                  setFormData({ ...formData, heure_mariage: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>Lieu de célébration *</label>
              <input
                type="text"
                value={formData.lieu_celebration}
                onChange={(e) =>
                  setFormData({ ...formData, lieu_celebration: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Régime matrimonial</label>
              <select
                value={formData.regime_matrimonial}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    regime_matrimonial: e.target.value,
                  })
                }
              >
                <option value="communaute_reduite_aux_acquets">
                  Communauté réduite aux acquêts
                </option>
                <option value="separation_de_biens">Séparation de biens</option>
                <option value="communaute_universelle">
                  Communauté universelle
                </option>
                <option value="participation_aux_acquets">
                  Participation aux acquêts
                </option>
              </select>
            </div>
            <div className="form-group">
              <label>Notaire (contrat)</label>
              <input
                type="text"
                value={formData.notaire_contrat}
                onChange={(e) =>
                  setFormData({ ...formData, notaire_contrat: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>Date du contrat</label>
              <input
                type="date"
                value={formData.date_contrat}
                onChange={(e) =>
                  setFormData({ ...formData, date_contrat: e.target.value })
                }
              />
            </div>
          </div>

          <h3 style={{ marginTop: "2rem" }}>Époux</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Nom *</label>
              <input
                type="text"
                value={formData.epoux.nom}
                onChange={(e) => handleEpouxChange("nom", e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Prénoms *</label>
              <input
                type="text"
                value={formData.epoux.prenoms}
                onChange={(e) => handleEpouxChange("prenoms", e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Date de naissance</label>
              <input
                type="date"
                value={formData.epoux.date_naissance}
                onChange={(e) =>
                  handleEpouxChange("date_naissance", e.target.value)
                }
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Lieu de naissance</label>
              <input
                type="text"
                value={formData.epoux.lieu_naissance}
                onChange={(e) =>
                  handleEpouxChange("lieu_naissance", e.target.value)
                }
              />
            </div>
            <div className="form-group">
              <label>Profession</label>
              <input
                type="text"
                value={formData.epoux.profession}
                onChange={(e) =>
                  handleEpouxChange("profession", e.target.value)
                }
              />
            </div>
            <div className="form-group">
              <label>Nationalité</label>
              <input
                type="text"
                value={formData.epoux.nationalite}
                onChange={(e) =>
                  handleEpouxChange("nationalite", e.target.value)
                }
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>État civil antérieur</label>
              <select
                value={formData.epoux.etat_civil_anterieur}
                onChange={(e) =>
                  handleEpouxChange("etat_civil_anterieur", e.target.value)
                }
              >
                <option value="celibataire">Célibataire</option>
                <option value="divorce">Divorcé</option>
                <option value="veuf">Veuf</option>
              </select>
            </div>
            <div className="form-group">
              <label>Pièce d'identité</label>
              <input
                type="text"
                value={formData.epoux.numero_piece_identite}
                onChange={(e) =>
                  handleEpouxChange("numero_piece_identite", e.target.value)
                }
              />
            </div>
            <div className="form-group">
              <label>Type de pièce</label>
              <select
                value={formData.epoux.type_piece}
                onChange={(e) =>
                  handleEpouxChange("type_piece", e.target.value)
                }
              >
                <option value="CNI">CNI</option>
                <option value="Passeport">Passeport</option>
                <option value="Autre">Autre</option>
              </select>
            </div>
          </div>

          <h3 style={{ marginTop: "2rem" }}>Épouse</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Nom *</label>
              <input
                type="text"
                value={formData.epouse.nom}
                onChange={(e) => handleEpouseChange("nom", e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Nom de naissance</label>
              <input
                type="text"
                value={formData.epouse.nom_naissance}
                onChange={(e) =>
                  handleEpouseChange("nom_naissance", e.target.value)
                }
              />
            </div>
            <div className="form-group">
              <label>Prénoms *</label>
              <input
                type="text"
                value={formData.epouse.prenoms}
                onChange={(e) => handleEpouseChange("prenoms", e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Date de naissance</label>
              <input
                type="date"
                value={formData.epouse.date_naissance}
                onChange={(e) =>
                  handleEpouseChange("date_naissance", e.target.value)
                }
              />
            </div>
            <div className="form-group">
              <label>Lieu de naissance</label>
              <input
                type="text"
                value={formData.epouse.lieu_naissance}
                onChange={(e) =>
                  handleEpouseChange("lieu_naissance", e.target.value)
                }
              />
            </div>
            <div className="form-group">
              <label>Profession</label>
              <input
                type="text"
                value={formData.epouse.profession}
                onChange={(e) =>
                  handleEpouseChange("profession", e.target.value)
                }
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>État civil antérieur</label>
              <select
                value={formData.epouse.etat_civil_anterieur}
                onChange={(e) =>
                  handleEpouseChange("etat_civil_anterieur", e.target.value)
                }
              >
                <option value="celibataire">Célibataire</option>
                <option value="divorce">Divorcée</option>
                <option value="veuf">Veuve</option>
              </select>
            </div>
            <div className="form-group">
              <label>Pièce d'identité</label>
              <input
                type="text"
                value={formData.epouse.numero_piece_identite}
                onChange={(e) =>
                  handleEpouseChange("numero_piece_identite", e.target.value)
                }
              />
            </div>
            <div className="form-group">
              <label>Type de pièce</label>
              <select
                value={formData.epouse.type_piece}
                onChange={(e) =>
                  handleEpouseChange("type_piece", e.target.value)
                }
              >
                <option value="CNI">CNI</option>
                <option value="Passeport">Passeport</option>
                <option value="Autre">Autre</option>
              </select>
            </div>
          </div>

          <h3 style={{ marginTop: "2rem" }}>Témoins de l'époux</h3>
          {formData.temoins_epoux.map((temoin, index) => (
            <div
              key={`epoux-${index}`}
              className="card"
              style={{ marginBottom: "1rem" }}
            >
              <div className="card__header">
                <h4>Témoin {index + 1}</h4>
                <button
                  type="button"
                  className="btn btn-danger btn-small"
                  onClick={() => removeTemoin("temoins_epoux", index)}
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
                      handleTemoinChange(
                        "temoins_epoux",
                        index,
                        "nom",
                        e.target.value,
                      )
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Prénoms</label>
                  <input
                    type="text"
                    value={temoin.prenoms}
                    onChange={(e) =>
                      handleTemoinChange(
                        "temoins_epoux",
                        index,
                        "prenoms",
                        e.target.value,
                      )
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Âge</label>
                  <input
                    type="number"
                    value={temoin.age}
                    onChange={(e) =>
                      handleTemoinChange(
                        "temoins_epoux",
                        index,
                        "age",
                        e.target.value,
                      )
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
                      handleTemoinChange(
                        "temoins_epoux",
                        index,
                        "profession",
                        e.target.value,
                      )
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Domicile</label>
                  <input
                    type="text"
                    value={temoin.domicile}
                    onChange={(e) =>
                      handleTemoinChange(
                        "temoins_epoux",
                        index,
                        "domicile",
                        e.target.value,
                      )
                    }
                  />
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => addTemoin("temoins_epoux")}
            style={{ marginBottom: "2rem" }}
          >
            + Ajouter un témoin (époux)
          </button>

          <h3>Témoins de l'épouse</h3>
          {formData.temoins_epouse.map((temoin, index) => (
            <div
              key={`epouse-${index}`}
              className="card"
              style={{ marginBottom: "1rem" }}
            >
              <div className="card__header">
                <h4>Témoin {index + 1}</h4>
                <button
                  type="button"
                  className="btn btn-danger btn-small"
                  onClick={() => removeTemoin("temoins_epouse", index)}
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
                      handleTemoinChange(
                        "temoins_epouse",
                        index,
                        "nom",
                        e.target.value,
                      )
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Prénoms</label>
                  <input
                    type="text"
                    value={temoin.prenoms}
                    onChange={(e) =>
                      handleTemoinChange(
                        "temoins_epouse",
                        index,
                        "prenoms",
                        e.target.value,
                      )
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Âge</label>
                  <input
                    type="number"
                    value={temoin.age}
                    onChange={(e) =>
                      handleTemoinChange(
                        "temoins_epouse",
                        index,
                        "age",
                        e.target.value,
                      )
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
                      handleTemoinChange(
                        "temoins_epouse",
                        index,
                        "profession",
                        e.target.value,
                      )
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Domicile</label>
                  <input
                    type="text"
                    value={temoin.domicile}
                    onChange={(e) =>
                      handleTemoinChange(
                        "temoins_epouse",
                        index,
                        "domicile",
                        e.target.value,
                      )
                    }
                  />
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => addTemoin("temoins_epouse")}
            style={{ marginBottom: "2rem" }}
          >
            + Ajouter un témoin (épouse)
          </button>

          <h3>Officier d'état civil</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Nom</label>
              <input
                type="text"
                value={formData.officier_etat_civil.nom}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    officier_etat_civil: {
                      ...formData.officier_etat_civil,
                      nom: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div className="form-group">
              <label>Titre</label>
              <input
                type="text"
                value={formData.officier_etat_civil.titre}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    officier_etat_civil: {
                      ...formData.officier_etat_civil,
                      titre: e.target.value,
                    },
                  })
                }
              />
            </div>
          </div>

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
              onClick={() => navigate("/mariages")}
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

export default MariageForm;

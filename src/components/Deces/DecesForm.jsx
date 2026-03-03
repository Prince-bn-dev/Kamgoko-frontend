import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

const DecesForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    numero_acte: "",
    annee: new Date().getFullYear(),

    defunt: {
      nom: "",
      prenoms: "",
      sexe: "",
      date_naissance: "",
      lieu_naissance: "",
      commune_naissance: "",
      departement_naissance: "",
      pays_naissance: "Bénin",
      nationalite: "Béninoise",
      profession: "",
      domicile: "",
      situation_matrimoniale: "",
      numero_piece_identite: "",
      pere_nom: "",
      pere_prenoms: "",
      mere_nom: "",
      mere_prenoms: "",
      conjoint_nom: "",
      conjoint_prenoms: "",
    },

    date_deces: "",
    heure_deces: "",
    lieu_deces: "",
    commune_deces: "",
    arrondissement_deces: "",
    cause_deces: "",
    type_deces: "naturel",

    medecin: {
      nom: "",
      prenom: "",
      etablissement: "",
    },

    declarant: {
      nom: "",
      prenoms: "",
      qualite: "",
      domicile: "",
      numero_piece_identite: "",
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

    acte_naissance_ref: "",
    acte_mariage_ref: "",
    observations: "",
  });

  useEffect(() => {
    if (id) {
      fetchDeces();
    }
  }, [id]);

  const fetchDeces = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/deces/${id}`);
      setFormData(response.data);
    } catch (error) {
      console.error("Error fetching deces:", error);
      setError("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  const handleDefuntChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      defunt: {
        ...prev.defunt,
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
        await api.put(`/deces/${id}`, formData);
      } else {
        await api.post("/deces", formData);
      }
      navigate("/deces");
    } catch (error) {
      console.error("Error saving deces:", error);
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
        <h1>{id ? "Modifier" : "Nouvel"} Acte de Décès</h1>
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

          <h3>Informations du défunt</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Nom *</label>
              <input
                type="text"
                value={formData.defunt.nom}
                onChange={(e) => handleDefuntChange("nom", e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Prénoms *</label>
              <input
                type="text"
                value={formData.defunt.prenoms}
                onChange={(e) => handleDefuntChange("prenoms", e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Sexe *</label>
              <select
                value={formData.defunt.sexe}
                onChange={(e) => handleDefuntChange("sexe", e.target.value)}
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
              <label>Date de naissance</label>
              <input
                type="date"
                value={formData.defunt.date_naissance}
                onChange={(e) =>
                  handleDefuntChange("date_naissance", e.target.value)
                }
              />
            </div>
            <div className="form-group">
              <label>Lieu de naissance</label>
              <input
                type="text"
                value={formData.defunt.lieu_naissance}
                onChange={(e) =>
                  handleDefuntChange("lieu_naissance", e.target.value)
                }
              />
            </div>
            <div className="form-group">
              <label>Nationalité</label>
              <input
                type="text"
                value={formData.defunt.nationalite}
                onChange={(e) =>
                  handleDefuntChange("nationalite", e.target.value)
                }
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Profession</label>
              <input
                type="text"
                value={formData.defunt.profession}
                onChange={(e) =>
                  handleDefuntChange("profession", e.target.value)
                }
              />
            </div>
            <div className="form-group">
              <label>Domicile</label>
              <input
                type="text"
                value={formData.defunt.domicile}
                onChange={(e) => handleDefuntChange("domicile", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Situation matrimoniale</label>
              <select
                value={formData.defunt.situation_matrimoniale}
                onChange={(e) =>
                  handleDefuntChange("situation_matrimoniale", e.target.value)
                }
              >
                <option value="">Sélectionner</option>
                <option value="celibataire">Célibataire</option>
                <option value="marie">Marié(e)</option>
                <option value="divorce">Divorcé(e)</option>
                <option value="veuf">Veuf(ve)</option>
              </select>
            </div>
          </div>

          <h3>Filiation</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Nom du père</label>
              <input
                type="text"
                value={formData.defunt.pere_nom}
                onChange={(e) => handleDefuntChange("pere_nom", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Prénoms du père</label>
              <input
                type="text"
                value={formData.defunt.pere_prenoms}
                onChange={(e) =>
                  handleDefuntChange("pere_prenoms", e.target.value)
                }
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Nom de la mère</label>
              <input
                type="text"
                value={formData.defunt.mere_nom}
                onChange={(e) => handleDefuntChange("mere_nom", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Prénoms de la mère</label>
              <input
                type="text"
                value={formData.defunt.mere_prenoms}
                onChange={(e) =>
                  handleDefuntChange("mere_prenoms", e.target.value)
                }
              />
            </div>
          </div>

          {formData.defunt.situation_matrimoniale === "marie" && (
            <div className="form-row">
              <div className="form-group">
                <label>Nom du conjoint</label>
                <input
                  type="text"
                  value={formData.defunt.conjoint_nom}
                  onChange={(e) =>
                    handleDefuntChange("conjoint_nom", e.target.value)
                  }
                />
              </div>
              <div className="form-group">
                <label>Prénoms du conjoint</label>
                <input
                  type="text"
                  value={formData.defunt.conjoint_prenoms}
                  onChange={(e) =>
                    handleDefuntChange("conjoint_prenoms", e.target.value)
                  }
                />
              </div>
            </div>
          )}

          <h3 style={{ marginTop: "2rem" }}> Informations du décès</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Date du décès *</label>
              <input
                type="date"
                value={formData.date_deces}
                onChange={(e) =>
                  setFormData({ ...formData, date_deces: e.target.value })
                }
                required
              />
            </div>
            <div className="form-group">
              <label>Heure du décès</label>
              <input
                type="time"
                value={formData.heure_deces}
                onChange={(e) =>
                  setFormData({ ...formData, heure_deces: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>Lieu du décès *</label>
              <input
                type="text"
                value={formData.lieu_deces}
                onChange={(e) =>
                  setFormData({ ...formData, lieu_deces: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Commune</label>
              <input
                type="text"
                value={formData.commune_deces}
                onChange={(e) =>
                  setFormData({ ...formData, commune_deces: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>Arrondissement</label>
              <input
                type="text"
                value={formData.arrondissement_deces}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    arrondissement_deces: e.target.value,
                  })
                }
              />
            </div>
            <div className="form-group">
              <label>Type de décès</label>
              <select
                value={formData.type_deces}
                onChange={(e) =>
                  setFormData({ ...formData, type_deces: e.target.value })
                }
              >
                <option value="naturel">Naturel</option>
                <option value="accidentel">Accidentel</option>
                <option value="violent">Violent</option>
                <option value="indetermine">Indéterminé</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Cause du décès</label>
            <textarea
              value={formData.cause_deces}
              onChange={(e) =>
                setFormData({ ...formData, cause_deces: e.target.value })
              }
              rows="3"
            />
          </div>

          <h3>Médecin</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Nom</label>
              <input
                type="text"
                value={formData.medecin.nom}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    medecin: { ...formData.medecin, nom: e.target.value },
                  })
                }
              />
            </div>
            <div className="form-group">
              <label>Prénom</label>
              <input
                type="text"
                value={formData.medecin.prenom}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    medecin: { ...formData.medecin, prenom: e.target.value },
                  })
                }
              />
            </div>
            <div className="form-group">
              <label>Établissement</label>
              <input
                type="text"
                value={formData.medecin.etablissement}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    medecin: {
                      ...formData.medecin,
                      etablissement: e.target.value,
                    },
                  })
                }
              />
            </div>
          </div>

          <h3> Déclarant</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Nom *</label>
              <input
                type="text"
                value={formData.declarant.nom}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    declarant: { ...formData.declarant, nom: e.target.value },
                  })
                }
                required
              />
            </div>
            <div className="form-group">
              <label>Prénoms</label>
              <input
                type="text"
                value={formData.declarant.prenoms}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    declarant: {
                      ...formData.declarant,
                      prenoms: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div className="form-group">
              <label>Qualité</label>
              <input
                type="text"
                value={formData.declarant.qualite}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    declarant: {
                      ...formData.declarant,
                      qualite: e.target.value,
                    },
                  })
                }
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Domicile</label>
              <input
                type="text"
                value={formData.declarant.domicile}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    declarant: {
                      ...formData.declarant,
                      domicile: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div className="form-group">
              <label>N° pièce d'identité</label>
              <input
                type="text"
                value={formData.declarant.numero_piece_identite}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    declarant: {
                      ...formData.declarant,
                      numero_piece_identite: e.target.value,
                    },
                  })
                }
              />
            </div>
          </div>

          <h3> Témoins</h3>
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
            style={{ marginBottom: "2rem" }}
          >
            + Ajouter un témoin
          </button>

          <h3>Références</h3>
          <div className="form-row">
            <div className="form-group">
              <label>N° acte de naissance</label>
              <input
                type="text"
                value={formData.acte_naissance_ref}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    acte_naissance_ref: e.target.value,
                  })
                }
              />
            </div>
            <div className="form-group">
              <label>N° acte de mariage</label>
              <input
                type="text"
                value={formData.acte_mariage_ref}
                onChange={(e) =>
                  setFormData({ ...formData, acte_mariage_ref: e.target.value })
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
              onClick={() => navigate("/deces")}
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

export default DecesForm;

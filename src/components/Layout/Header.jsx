import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/recherche?q=${encodeURIComponent(searchTerm)}`);
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case "administrateur":
        return "Administrateur";
      case "superviseur":
        return "Superviseur";
      case "analytics":
        return "Analyste";
      default:
        return role;
    }
  };

  const getInitials = () => {
    return `${user.prenom?.[0] || ""}${user.nom?.[0] || ""}`.toUpperCase();
  };

  return (
    <header className="header">
      <form onSubmit={handleSearch} className="header__search">
        <input
          type="text"
          placeholder="Rechercher un acte (nom, prénom...)"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </form>

      <div className="header__right">
        <div className="header__user">
          <div className="header__user-info">
            <div className="name">
              {user.prenom} {user.nom}
            </div>
            <div className="role">{getRoleLabel(user.role)}</div>
          </div>
          <div className="header__user-avatar">{getInitials()}</div>
        </div>
      </div>
    </header>
  );
};

export default Header;

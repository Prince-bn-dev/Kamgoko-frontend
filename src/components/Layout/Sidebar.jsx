import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Sidebar = () => {
  const { user, logout } = useAuth();

  const menuItems = [
    {
      title: "Dashboard",
      path: "/dashboard",
      roles: ["administrateur", "superviseur", "analytics"],
    },
    {
      title: "Naissances",
      path: "/naissances",
      roles: ["administrateur", "superviseur"],
    },
    {
      title: "Mariages",
      path: "/mariages",
      roles: ["administrateur", "superviseur"],
    },
    {
      title: "Décès",
      path: "/deces",
      roles: ["administrateur", "superviseur"],
    },
    {
      title: "Statistiques",
      path: "/statistiques",
      roles: ["administrateur", "superviseur", "analytics"],
    },
    {
      title: "Arrondissements",
      path: "/arrondissements",
      roles: ["administrateur"],
    },
    {
      title: "Administration",
      path: "/admin",
      roles: ["administrateur"],
    },
  ];

  const filteredMenu = menuItems.filter((item) =>
    item.roles.includes(user.role),
  );

  return (
    <div className="sidebar">
      <div className="sidebar__logo">
        <h2>
          Mairie <span>Cotonou</span>
        </h2>
        <p>État Civil</p>
      </div>

      <nav className="sidebar__nav">
        <ul className="sidebar__menu">
          {filteredMenu.map((item) => (
            <li key={item.path} className="sidebar__menu-item">
              <NavLink
                to={item.path}
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                {item.title}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__menu-item">
          <button
            onClick={logout}
            className="btn btn-danger"
            style={{
              width: "100%",
              backgroundColor: "#c0392b",
              color: "white",
            }}
          >
            Déconnexion
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

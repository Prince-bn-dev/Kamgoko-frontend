import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./components/Auth/Login";
import Layout from "./components/Layout/Layout";
import Dashboard from "./components/Dashboard/Dashboard";
import NaissanceList from "./components/Naissance/NaissanceList";
import NaissanceForm from "./components/Naissance/NaissanceForm";
import NaissanceDetails from "./components/Naissance/NaissanceDetails";
import MariageList from "./components/Mariage/MariageList";
import MariageForm from "./components/Mariage/MariageForm";
import MariageDetails from "./components/Mariage/MariageDetails";
import DecesList from "./components/Deces/DecesList";
import DecesForm from "./components/Deces/DecesForm";
import DecesDetails from "./components/Deces/DecesDetails";
import Statistiques from "./components/Statistiques/Statistiques";
import UserList from "./components/Admin/UserList";
import UserForm from "./components/Admin/UserForm";
import ArrondissementList from "./components/Admin/ArrondissementList";

import "./styles/main.scss";

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="spinner">
        <div className="spinner__circle"></div>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" />;
};

const RoleRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();

  if (!allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/"
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" />} />
            <Route path="dashboard" element={<Dashboard />} />

            <Route path="naissances">
              <Route index element={<NaissanceList />} />
              <Route
                path="nouveau"
                element={
                  <RoleRoute allowedRoles={["administrateur", "superviseur"]}>
                    <NaissanceForm />
                  </RoleRoute>
                }
              />
              <Route path=":id" element={<NaissanceDetails />} />
              <Route
                path=":id/modifier"
                element={
                  <RoleRoute allowedRoles={["administrateur", "superviseur"]}>
                    <NaissanceForm />
                  </RoleRoute>
                }
              />
            </Route>

            <Route path="mariages">
              <Route index element={<MariageList />} />
              <Route
                path="nouveau"
                element={
                  <RoleRoute allowedRoles={["administrateur", "superviseur"]}>
                    <MariageForm />
                  </RoleRoute>
                }
              />
              <Route path=":id" element={<MariageDetails />} />
              <Route
                path=":id/modifier"
                element={
                  <RoleRoute allowedRoles={["administrateur", "superviseur"]}>
                    <MariageForm />
                  </RoleRoute>
                }
              />
            </Route>

            <Route path="deces">
              <Route index element={<DecesList />} />
              <Route
                path="nouveau"
                element={
                  <RoleRoute allowedRoles={["administrateur", "superviseur"]}>
                    <DecesForm />
                  </RoleRoute>
                }
              />
              <Route path=":id" element={<DecesDetails />} />
              <Route
                path=":id/modifier"
                element={
                  <RoleRoute allowedRoles={["administrateur", "superviseur"]}>
                    <DecesForm />
                  </RoleRoute>
                }
              />
            </Route>

            <Route
              path="statistiques"
              element={
                <RoleRoute
                  allowedRoles={["administrateur", "superviseur", "analytics"]}
                >
                  <Statistiques />
                </RoleRoute>
              }
            />
            <Route path="arrondissements">
              <Route
                index
                element={
                  <RoleRoute allowedRoles={["administrateur"]}>
                    <ArrondissementList />
                  </RoleRoute>
                }
              />
            </Route>

            <Route path="admin">
              <Route
                index
                element={
                  <RoleRoute allowedRoles={["administrateur"]}>
                    <UserList />
                  </RoleRoute>
                }
              />
              <Route path="users">
                <Route
                  index
                  element={
                    <RoleRoute allowedRoles={["administrateur"]}>
                      <UserList />
                    </RoleRoute>
                  }
                />
                <Route
                  path="nouveau"
                  element={
                    <RoleRoute allowedRoles={["administrateur"]}>
                      <UserForm />
                    </RoleRoute>
                  }
                />
                <Route
                  path=":id/modifier"
                  element={
                    <RoleRoute allowedRoles={["administrateur"]}>
                      <UserForm />
                    </RoleRoute>
                  }
                />
              </Route>
              <Route
                path="arrondissements"
                element={
                  <RoleRoute allowedRoles={["administrateur"]}>
                    <ArrondissementList />
                  </RoleRoute>
                }
              />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

import React, { useState } from "react";
import { AuthProvider } from "./context/AuthContext";
import { StoreProvider } from "./store/TouristStore";
import NavBar from "./components/NavBar";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegistrationPage from "./pages/RegistrationPage";
import DashboardPage from "./pages/DashboardPage";
import AlertsPage from "./pages/AlertsPage";
import IncidentsPage from "./pages/IncidentsPage";

const PAGES = {
  landing:    LandingPage,
  login:      LoginPage,
  register:   RegistrationPage,
  dashboard:  DashboardPage,
  alerts:     AlertsPage,
  incidents:  IncidentsPage,
};

const NO_NAV = ["login","dashboard"];

export default function App() {
  const [page, setPage] = useState("landing");
  const PageComponent   = PAGES[page] || LandingPage;
  const showNav         = !NO_NAV.includes(page);

  return (
    <AuthProvider>
      <StoreProvider>
        <div className="min-h-screen font-sans antialiased bg-slate-50">
          {showNav && <NavBar page={page} setPage={setPage}/>}
          <PageComponent setPage={setPage}/>
        </div>
      </StoreProvider>
    </AuthProvider>
  );
}

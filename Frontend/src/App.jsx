import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Hello from "./pages/Hello";
import AdminDash from "./pages/AdminDash";
import ContactAdmin from "./pages/ContactAdmin";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import GestionCompte from "./pages/GestionCompte";
import EspaceUser from "./pages/EspaceUser";
import ListeUtilisateurs from "./pages/ListeUtilisateurs";
import ModifierUtilisateur from "./pages/ModifierUtilisateur";
import CreerProjet from "./pages/GestionProjet";
import ListeProjets from "./pages/ListeProjet";
import ModifierProjet from "./pages/ModifierProjet";
import PPLDashboard from "./pages/PPLDash";
import DetailProjet from "./pages/DetailProjet";
import ImportGammePage from "./pages/importgamme";
import GammeImporte from "./pages/GammeImporte";
import VisualiserExcel from "./components/VisualiserExcel";
import BesoinTech from "./pages/BesoinTech";
import ValideurDashboard from "./pages/ValideurDash";
import VueSimplifiee from "./pages/ExtractGamme";
import GammeImporteValideur from "./pages/GammeImporteValideur";
import CreateConfiguration from  "./pages/Createconfig"
import ListeConfiguration from "./pages/Listconfig";
import EditConfigurationPage from  "./pages/ModifierConfig";
import Gestionprojet from "./pages/ProjetGV";

function Logout() {
    localStorage.clear();
    return <Navigate to="/login" />;
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/hello" element={<Hello />} />
                <Route path="/ContactAdmin" element={<ContactAdmin />} />
                <Route path="/EspaceUser" element={<EspaceUser />} />
                <Route path="/GestionCompte" element={<GestionCompte />} />
                <Route path="/listeUser" element={<ListeUtilisateurs />} />
                <Route path="/ModifUser" element={<ModifierUtilisateur />} />
                <Route path="/CreerProjet" element={<CreerProjet />} />
                <Route path="/listeProjet" element={<ListeProjets />} />
                <Route path="/Modifprojet" element={<ModifierProjet />} />
                <Route path="/ppldash" element={<PPLDashboard />} />
                <Route path="/AdminDash" element={<AdminDash />} />
                <Route path="/DetailProjet/:id" element={<DetailProjet />} />
                <Route path="/ImportGamme/:id" element={<ImportGammePage />} />
                <Route path="/GammeImporte/:id" element={<GammeImporte />} />
                <Route path="/visualiser/:gammeId" element={<VisualiserExcel />} />
                <Route path="/BesoinTech/:gammeId" element={<BesoinTech />} />
                <Route path="/valideurdash" element={<ValideurDashboard />} />
                <Route path="/newgamme/:gammeId" element={<VueSimplifiee />} />
                <Route path="/GammeImporteValideur/:id" element={<GammeImporteValideur />} />
                <Route path="/createconfig" element={<CreateConfiguration />} />
                <Route path="/listconfig" element={<ListeConfiguration />} />
                <Route path="/modifconfig" element={<EditConfigurationPage />} />
                <Route path="/gestionprojet" element={<Gestionprojet />} />
                <Route path="*" element={<NotFound />} />
               
            </Routes>
        </BrowserRouter>
    );
}

export default App;

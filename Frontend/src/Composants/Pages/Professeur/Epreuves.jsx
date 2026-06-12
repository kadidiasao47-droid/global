import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { epreuvesService, authService } from "../../../api/api";
import { FolderOpen, LogOut, ChevronLeft, ChevronRight, GraduationCap, Plus, CheckCircle2, AlertCircle, XCircle } from "lucide-react";

function SidebarProf({ collapsed, setCollapsed, onLogout }) {
  return (
    <div style={{ width: collapsed ? 68 : 230, minHeight: "100vh", background: "linear-gradient(180deg, #1E3A8A 0%, #1E40AF 100%)", display: "flex", flexDirection: "column", transition: "width 0.25s ease", position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 100, overflowX: "hidden" }}>
      <div style={{ padding: collapsed ? "20px 0" : "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.1)", display: "flex", alignItems: "center", gap: 10 }}>
        <GraduationCap size={24} color="#FCD34D" style={{ marginLeft: collapsed ? 18 : 0, flexShrink: 0 }} />
        {!collapsed && <div><div style={{ color: "white", fontWeight: 800, fontSize: 15 }}>EduConnect</div><div style={{ color: "rgba(255,255,255,0.5)", fontSize: 10, textTransform: "uppercase" }}>Professeur</div></div>}
      </div>
      <nav style={{ flex: 1, padding: "12px 0" }}>
        {[
          { label: "Tableau de bord", icon: "📊", path: "/dashboard/professeur" },
          { label: "Mes Classes", icon: "🏫", path: "/professeur/classes" },
          { label: "Saisie des Notes", icon: "📝", path: "/professeur/notes" },
          { label: "Observations", icon: "💬", path: "/professeur/observations" },
          { label: "Mes Épreuves", icon: "📚", path: "/professeur/epreuves" },
          { label: "Emploi du temps", icon: "📅", path: "/professeur/emploi-du-temps" },
        ].map(item => (
          <a key={item.path} href={item.path} style={{ display: "flex", alignItems: "center", gap: 12, padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start", background: window.location.pathname === item.path ? "rgba(255,255,255,0.15)" : "transparent", borderLeft: window.location.pathname === item.path ? "3px solid #FCD34D" : "3px solid transparent", color: window.location.pathname === item.path ? "white" : "rgba(255,255,255,0.65)", textDecoration: "none", fontSize: 13, fontWeight: window.location.pathname === item.path ? 700 : 400 }}>
            <span>{item.icon}</span>{!collapsed && <span>{item.label}</span>}
          </a>
        ))}
        <button onClick={onLogout} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start", background: "transparent", border: "none", cursor: "pointer", color: "#FCA5A5", borderLeft: "3px solid transparent" }}>
          <LogOut size={18} />{!collapsed && <span style={{ fontSize: 13, fontWeight: 600 }}>Déconnexion</span>}
        </button>
      </nav>
      <button onClick={() => setCollapsed(!collapsed)} style={{ margin: "12px auto", background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 8, color: "white", cursor: "pointer", padding: "8px 12px", display: "flex", alignItems: "center" }}>
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </div>
  );
}

export default function Epreuves() {
  const [epreuves, setEpreuves] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [titre, setTitre] = useState("");
  const [type, setType] = useState("composition");
  const [annee, setAnnee] = useState(new Date().getFullYear());
  const [matiereId, setMatiereId] = useState("");
  const [classeId, setClasseId] = useState("");
  const [fichier, setFichier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const charger = async () => {
      try {
        const r = await epreuvesService.getEpreuves();
        setEpreuves(r.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    charger();
  }, []);

  const handleLogout = async () => {
    try { await authService.deconnexion(localStorage.getItem('refresh_token')); }
    catch (err) { console.error(err); }
    finally { deconnexion(); navigate('/connexion'); }
  };

  const handleDeposer = async () => {
    if (!titre || !matiereId || !classeId || !fichier) {
      alert("Veuillez remplir tous les champs et joindre un PDF.");
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("titre", titre);
      formData.append("type", type);
      formData.append("annee", annee);
      formData.append("matiere", matiereId);
      formData.append("classe", classeId);
      formData.append("fichier_pdf", fichier);
      const r = await epreuvesService.deposerEpreuve(formData);
      setEpreuves(prev => [r.data, ...prev]);
      setTitre(""); setMatiereId(""); setClasseId(""); setFichier(null);
      setShowForm(false);
    } catch (err) {
      alert("Erreur lors du dépôt.");
    } finally {
      setSubmitting(false);
    }
  };

  const statutColor = { validee: "#059669", en_attente: "#D97706", rejetee: "#EF4444" };
  const statutBg = { validee: "#ECFDF5", en_attente: "#FFFBEB", rejetee: "#FEF2F2" };
  const statutLabel = { validee: "Validée", en_attente: "En attente", rejetee: "Rejetée" };

  return (
    <div style={{ minHeight: "100vh", background: "#F1F5F9", fontFamily: "'Segoe UI', sans-serif" }}>
      <SidebarProf collapsed={collapsed} setCollapsed={setCollapsed} onLogout={handleLogout} />
      <div style={{ marginLeft: collapsed ? 68 : 230, transition: "margin-left 0.25s ease" }}>
        <div style={{ background: "white", padding: "0 28px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", position: "sticky", top: 0, zIndex: 50 }}>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0F172A" }}>Mes Épreuves</h1>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{utilisateur?.prenom} {utilisateur?.nom}</div>
        </div>

        <div style={{ padding: 28 }}>
          <div style={{ background: "white", borderRadius: 16, padding: 28, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <FolderOpen size={20} color="#1E3A8A" />
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0F172A" }}>Épreuves déposées</h3>
              </div>
              <button onClick={() => setShowForm(!showForm)} style={{ padding: "10px 18px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#1E3A8A,#2563EB)", color: "white", fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                <Plus size={16} /> Déposer une épreuve
              </button>
            </div>

            {showForm && (
              <div style={{ background: "#F8FAFC", borderRadius: 14, padding: 20, marginBottom: 24, border: "1px solid #E2E8F0" }}>
                <h4 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 700, color: "#0F172A" }}>Nouvelle épreuve</h4>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  <input value={titre} onChange={e => setTitre(e.target.value)} placeholder="Titre de l'épreuve" style={{ flex: 2, minWidth: 200, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13 }} />
                  <select value={type} onChange={e => setType(e.target.value)} style={{ flex: 1, minWidth: 140, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, background: "white" }}>
                    <option value="composition">Composition</option>
                    <option value="td">TD</option>
                    <option value="examen_blanc">Examen Blanc</option>
                    <option value="interrogation">Interrogation</option>
                  </select>
                  <input type="number" value={annee} onChange={e => setAnnee(e.target.value)} placeholder="Année" style={{ flex: 1, minWidth: 100, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13 }} />
                  <input type="number" value={matiereId} onChange={e => setMatiereId(e.target.value)} placeholder="ID Matière" style={{ flex: 1, minWidth: 100, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13 }} />
                  <input type="number" value={classeId} onChange={e => setClasseId(e.target.value)} placeholder="ID Classe" style={{ flex: 1, minWidth: 100, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13 }} />
                  <label style={{ flex: 1, minWidth: 160, padding: "10px 12px", borderRadius: 10, border: "1.5px dashed #CBD5E1", fontSize: 13, color: fichier ? "#059669" : "#94A3B8", textAlign: "center", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {fichier ? `✅ ${fichier.name}` : "📎 Joindre un PDF"}
                    <input type="file" accept=".pdf" onChange={e => setFichier(e.target.files[0])} style={{ display: "none" }} />
                  </label>
                  <button onClick={handleDeposer} disabled={submitting} style={{ padding: "10px 20px", borderRadius: 10, border: "none", background: submitting ? "#94A3B8" : "#059669", color: "white", fontWeight: 700, fontSize: 13, cursor: submitting ? "not-allowed" : "pointer" }}>
                    {submitting ? "Envoi..." : "Envoyer"}
                  </button>
                </div>
              </div>
            )}

            {loading ? <p style={{ color: "#94A3B8", textAlign: "center" }}>Chargement...</p> : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#F8FAFC" }}>
                    {["Titre", "Type", "Classe", "Matière", "Année", "Statut"].map(h => (
                      <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0", textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {epreuves.map((e, i) => (
                    <tr key={e.id} style={{ background: i % 2 === 0 ? "white" : "#FAFAFA" }}>
                      <td style={{ padding: "13px 14px", fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{e.titre}</td>
                      <td style={{ padding: "13px 14px", fontSize: 13, color: "#64748B" }}>{e.type}</td>
                      <td style={{ padding: "13px 14px", fontSize: 13, color: "#64748B" }}>{e.classe_nom}</td>
                      <td style={{ padding: "13px 14px", fontSize: 13, color: "#64748B" }}>{e.matiere_nom}</td>
                      <td style={{ padding: "13px 14px", fontSize: 13, color: "#94A3B8" }}>{e.annee}</td>
                      <td style={{ padding: "13px 14px" }}>
                        <span style={{ background: statutBg[e.statut] || "#F1F5F9", color: statutColor[e.statut] || "#64748B", fontWeight: 700, fontSize: 12, padding: "4px 10px", borderRadius: 20, display: "inline-flex", alignItems: "center", gap: 4 }}>
                          {e.statut === "validee" ? <CheckCircle2 size={12} /> : e.statut === "en_attente" ? <AlertCircle size={12} /> : <XCircle size={12} />}
                          {statutLabel[e.statut] || e.statut}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {!loading && epreuves.length === 0 && <p style={{ color: "#94A3B8", textAlign: "center", padding: 20 }}>Aucune épreuve déposée.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
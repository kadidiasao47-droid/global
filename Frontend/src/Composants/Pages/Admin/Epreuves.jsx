import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { epreuvesService, authService } from "../../../api/api";
import { FolderOpen, LogOut, ChevronLeft, ChevronRight, BookMarked, CheckCircle2, XCircle } from "lucide-react";

function SidebarAdmin({ collapsed, setCollapsed, onLogout }) {
  return (
    <div style={{ width: collapsed ? 68 : 230, minHeight: "100vh", background: "linear-gradient(180deg,#0F172A 0%,#1E293B 100%)", display: "flex", flexDirection: "column", transition: "width 0.25s ease", position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 100, overflowX: "hidden" }}>
      <div style={{ padding: collapsed ? "20px 0" : "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: 10 }}>
        <BookMarked size={24} color="#3B82F6" style={{ marginLeft: collapsed ? 18 : 0, flexShrink: 0 }} />
        {!collapsed && <div><div style={{ color: "white", fontWeight: 800, fontSize: 15 }}>EduConnect</div><div style={{ color: "rgba(255,255,255,0.4)", fontSize: 10, textTransform: "uppercase" }}>Administration</div></div>}
      </div>
      <nav style={{ flex: 1, padding: "12px 0" }}>
        {[
          { label: "Tableau de bord", icon: "📊", path: "/dashboard/admin" },
          { label: "Classes", icon: "🏫", path: "/admin/classes" },
          { label: "Élèves", icon: "👨‍🎓", path: "/admin/eleves" },
          { label: "Professeurs", icon: "👨‍🏫", path: "/admin/professeurs" },
          { label: "Épreuves", icon: "📚", path: "/admin/epreuves" },
          { label: "Emploi du temps", icon: "📅", path: "/admin/emploi-du-temps" },
          { label: "Codes d'accès", icon: "🔑", path: "/admin/codes" },
          { label: "Parents", icon: "👨‍👩‍👧", path: "/admin/parents" },
          { label: "Statistiques", icon: "📈", path: "/admin/statistiques" },
        ].map(item => (
          <a key={item.path} href={item.path} style={{ display: "flex", alignItems: "center", gap: 12, padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start", background: window.location.pathname === item.path ? "rgba(59,130,246,0.2)" : "transparent", borderLeft: window.location.pathname === item.path ? "3px solid #3B82F6" : "3px solid transparent", color: window.location.pathname === item.path ? "white" : "rgba(255,255,255,0.65)", textDecoration: "none", fontSize: 13, fontWeight: window.location.pathname === item.path ? 700 : 400 }}>
            <span>{item.icon}</span>{!collapsed && <span>{item.label}</span>}
          </a>
        ))}
        <button onClick={onLogout} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start", background: "transparent", border: "none", cursor: "pointer", color: "#FCA5A5", borderLeft: "3px solid transparent" }}>
          <LogOut size={18} />{!collapsed && <span style={{ fontSize: 13, fontWeight: 600 }}>Déconnexion</span>}
        </button>
      </nav>
      <button onClick={() => setCollapsed(!collapsed)} style={{ margin: "12px auto", background: "rgba(255,255,255,0.08)", border: "none", borderRadius: 8, color: "white", cursor: "pointer", padding: "8px 12px", display: "flex", alignItems: "center" }}>
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </div>
  );
}

export default function Epreuves() {
  const [enAttente, setEnAttente] = useState([]);
  const [validees, setValidees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [motif, setMotif] = useState({});
  const [collapsed, setCollapsed] = useState(false);
  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const charger = async () => {
      try {
        const [rAttente, rToutes] = await Promise.all([
          epreuvesService.getEpreuvesEnAttente(),
          epreuvesService.getEpreuves(),
        ]);
        setEnAttente(rAttente.data);
        setValidees(rToutes.data.filter(e => e.statut === "validee"));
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

  const handleValider = async (id) => {
    try {
      await epreuvesService.validerEpreuve(id, { action: "valider" });
      const epreuve = enAttente.find(e => e.id === id);
      setEnAttente(prev => prev.filter(e => e.id !== id));
      setValidees(prev => [...prev, { ...epreuve, statut: "validee" }]);
    } catch (err) { alert("Erreur lors de la validation."); }
  };

  const handleRejeter = async (id) => {
    const m = motif[id] || "";
    if (!m.trim()) { alert("Veuillez saisir un motif de rejet."); return; }
    try {
      await epreuvesService.validerEpreuve(id, { action: "rejeter", motif: m });
      setEnAttente(prev => prev.filter(e => e.id !== id));
    } catch (err) { alert("Erreur lors du rejet."); }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#F8FAFC", fontFamily: "'Segoe UI', sans-serif" }}>
      <SidebarAdmin collapsed={collapsed} setCollapsed={setCollapsed} onLogout={handleLogout} />
      <main style={{ marginLeft: collapsed ? 68 : 230, transition: "margin-left 0.25s ease", padding: "32px 40px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
          <FolderOpen size={24} color="#D97706" />
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#0F172A" }}>Validation des Épreuves</h1>
        </div>

        {/* En attente */}
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 24 }}>
          <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 700, color: "#0F172A", display: "flex", alignItems: "center", gap: 8 }}>
            Épreuves en attente
            <span style={{ background: "#FEF3C7", color: "#D97706", fontSize: 12, padding: "2px 8px", borderRadius: 20 }}>{enAttente.length}</span>
          </h3>
          {loading ? <p style={{ color: "#94A3B8", textAlign: "center" }}>Chargement...</p> : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {enAttente.map(e => (
                <div key={e.id} style={{ background: "#FFFBEB", borderRadius: 12, padding: "16px 20px", border: "1px solid #FDE68A" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#0F172A" }}>{e.titre}</div>
                      <div style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>{e.matiere_nom} · {e.classe_nom} · {e.annee} · par {e.professeur_nom}</div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => handleValider(e.id)} style={{ background: "#059669", color: "white", border: "none", padding: "8px 16px", borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                        <CheckCircle2 size={14} /> Valider
                      </button>
                      <button onClick={() => handleRejeter(e.id)} style={{ background: "#EF4444", color: "white", border: "none", padding: "8px 16px", borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                        <XCircle size={14} /> Rejeter
                      </button>
                    </div>
                  </div>
                  <input
                    value={motif[e.id] || ""} onChange={ev => setMotif(prev => ({ ...prev, [e.id]: ev.target.value }))}
                    placeholder="Motif de rejet (obligatoire si rejet)"
                    style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #FDE68A", fontSize: 12, boxSizing: "border-box" }}
                  />
                </div>
              ))}
              {enAttente.length === 0 && <p style={{ color: "#94A3B8", textAlign: "center" }}>Aucune épreuve en attente.</p>}
            </div>
          )}
        </div>

        {/* Validées */}
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
          <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Épreuves validées ({validees.length})</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#F8FAFC" }}>
                {["Titre", "Matière", "Classe", "Professeur", "Année"].map(h => (
                  <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0", textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {validees.map((e, i) => (
                <tr key={e.id} style={{ background: i % 2 === 0 ? "white" : "#FAFAFA" }}>
                  <td style={{ padding: "12px 14px", fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{e.titre}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{e.matiere_nom}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{e.classe_nom}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{e.professeur_nom}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: "#94A3B8" }}>{e.annee}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {validees.length === 0 && <p style={{ color: "#94A3B8", textAlign: "center", padding: 20 }}>Aucune épreuve validée.</p>}
        </div>
      </main>
    </div>
  );
}
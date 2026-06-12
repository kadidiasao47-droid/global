import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { suiviService, administrationService, authService } from "../../../api/api";
import { PenTool, LogOut, ChevronLeft, ChevronRight, GraduationCap, CheckCircle2 } from "lucide-react";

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

export default function Observations() {
  const [observations, setObservations] = useState([]);
  const [classes, setClasses] = useState([]);
  const [eleves, setEleves] = useState([]);
  const [classeId, setClasseId] = useState("");
  const [eleveId, setEleveId] = useState("");
  const [contenu, setContenu] = useState("");
  const [periode, setPeriode] = useState("1er_trimestre");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const charger = async () => {
      try {
        const [rObs, rClasses] = await Promise.all([
          suiviService.getObservations(),
          administrationService.getClasses(),
        ]);
        setObservations(rObs.data);
        setClasses(rClasses.data);
        if (rClasses.data.length > 0) setClasseId(rClasses.data[0].id);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    charger();
  }, []);

  useEffect(() => {
    if (!classeId) return;
    const chargerEleves = async () => {
      try {
        const r = await administrationService.getEleves();
        setEleves(r.data.filter(e => e.classe === parseInt(classeId)));
        setEleveId("");
      } catch (err) { console.error(err); }
    };
    chargerEleves();
  }, [classeId]);

  const handleLogout = async () => {
    try { await authService.deconnexion(localStorage.getItem('refresh_token')); }
    catch (err) { console.error(err); }
    finally { deconnexion(); navigate('/connexion'); }
  };

  const handleSubmit = async () => {
    if (!eleveId || !contenu.trim()) { alert("Veuillez sélectionner un élève et rédiger une observation."); return; }
    try {
      const r = await suiviService.ajouterObservation({ eleve: eleveId, contenu, periode });
      setObservations(prev => [r.data, ...prev]);
      setContenu(""); setEleveId("");
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      alert("Erreur lors de l'enregistrement.");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#F1F5F9", fontFamily: "'Segoe UI', sans-serif" }}>
      <SidebarProf collapsed={collapsed} setCollapsed={setCollapsed} onLogout={handleLogout} />
      <div style={{ marginLeft: collapsed ? 68 : 230, transition: "margin-left 0.25s ease" }}>
        <div style={{ background: "white", padding: "0 28px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", position: "sticky", top: 0, zIndex: 50 }}>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0F172A" }}>Observations</h1>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{utilisateur?.prenom} {utilisateur?.nom}</div>
        </div>

        <div style={{ padding: 28, display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 20 }}>
          {/* Formulaire */}
          <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", height: "fit-content" }}>
            <h3 style={{ margin: "0 0 20px", fontSize: 15, fontWeight: 700, color: "#0F172A", display: "flex", alignItems: "center", gap: 8 }}>
              <PenTool size={18} /> Rédiger une observation
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "#374151", display: "block", marginBottom: 6 }}>Classe</label>
                <select value={classeId} onChange={e => setClasseId(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, background: "white" }}>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "#374151", display: "block", marginBottom: 6 }}>Élève</label>
                <select value={eleveId} onChange={e => setEleveId(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, background: "white" }}>
                  <option value="">-- Sélectionner un élève --</option>
                  {eleves.map(e => <option key={e.id} value={e.id}>{e.utilisateur?.prenom} {e.utilisateur?.nom}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "#374151", display: "block", marginBottom: 6 }}>Période</label>
                <select value={periode} onChange={e => setPeriode(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, background: "white" }}>
                  <option value="1er_trimestre">1er Trimestre</option>
                  <option value="2eme_trimestre">2ème Trimestre</option>
                  <option value="3eme_trimestre">3ème Trimestre</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "#374151", display: "block", marginBottom: 6 }}>Observation</label>
                <textarea value={contenu} onChange={e => setContenu(e.target.value)} rows={4} placeholder="Rédigez votre observation..." style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, resize: "vertical", boxSizing: "border-box", fontFamily: "inherit" }} />
              </div>
              {success && (
                <div style={{ padding: "10px 14px", borderRadius: 10, background: "#F0FDF4", border: "1px solid #BBF7D0", color: "#16A34A", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
                  <CheckCircle2 size={16} /> Observation enregistrée !
                </div>
              )}
              <button onClick={handleSubmit} style={{ padding: "12px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#1E3A8A,#2563EB)", color: "white", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
                Enregistrer l'observation
              </button>
            </div>
          </div>

          {/* Liste */}
          <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
            <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Observations récentes</h3>
            {loading ? <p style={{ color: "#94A3B8", textAlign: "center" }}>Chargement...</p> : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {observations.map((o, i) => (
                  <div key={o.id || i} style={{ padding: "14px 16px", background: "#F8FAFC", borderRadius: 12, border: "1px solid #E2E8F0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <div>
                        <span style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{o.eleve_nom}</span>
                        <span style={{ fontSize: 11, color: "#94A3B8", marginLeft: 8 }}>· {o.periode?.replace("_", " ")}</span>
                      </div>
                      <span style={{ fontSize: 11, color: "#94A3B8" }}>{o.date?.split("T")[0]}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: 13, color: "#374151", lineHeight: 1.6 }}>{o.contenu}</p>
                  </div>
                ))}
                {observations.length === 0 && <p style={{ color: "#94A3B8", textAlign: "center" }}>Aucune observation.</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { suiviService, administrationService, authService } from "../../../api/api";
import { LogOut, ChevronLeft, ChevronRight, GraduationCap, CheckCircle2 } from "lucide-react";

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

export default function Notes() {
  const [classes, setClasses] = useState([]);
  const [eleves, setEleves] = useState([]);
  const [matieres, setMatieres] = useState([]);
  const [classeId, setClasseId] = useState("");
  const [matiereId, setMatiereId] = useState("");
  const [periode, setPeriode] = useState("1er_trimestre");
  const [typeEval, setTypeEval] = useState("composition");
  const [valeurs, setValeurs] = useState({});
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const charger = async () => {
      try {
        const [rClasses, rMatieres] = await Promise.all([
          administrationService.getClasses(),
          administrationService.getClasses(),
        ]);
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
      } catch (err) { console.error(err); }
    };
    chargerEleves();
  }, [classeId]);

  const handleLogout = async () => {
    try { await authService.deconnexion(localStorage.getItem('refresh_token')); }
    catch (err) { console.error(err); }
    finally { deconnexion(); navigate('/connexion'); }
  };

  const handleSaisir = (eleveId, val) => {
    const v = Math.max(0, Math.min(20, parseFloat(val) || 0));
    setValeurs(prev => ({ ...prev, [eleveId]: v }));
    setSaved(false);
  };

  const handleEnregistrer = async () => {
    if (!matiereId) { alert("Veuillez sélectionner une matière."); return; }
    setSaving(true);
    try {
      await Promise.all(
        Object.entries(valeurs).map(([eleveId, valeur]) =>
          suiviService.ajouterNote({ eleve: eleveId, matiere: matiereId, valeur, periode, type_evaluation: typeEval })
        )
      );
      setSaved(true);
      setValeurs({});
    } catch (err) {
      alert("Erreur lors de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  const classe = classes.find(c => c.id === parseInt(classeId));

  return (
    <div style={{ minHeight: "100vh", background: "#F1F5F9", fontFamily: "'Segoe UI', sans-serif" }}>
      <SidebarProf collapsed={collapsed} setCollapsed={setCollapsed} onLogout={handleLogout} />
      <div style={{ marginLeft: collapsed ? 68 : 230, transition: "margin-left 0.25s ease" }}>
        <div style={{ background: "white", padding: "0 28px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", position: "sticky", top: 0, zIndex: 50 }}>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0F172A" }}>Saisie des Notes</h1>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{utilisateur?.prenom} {utilisateur?.nom}</div>
        </div>

        <div style={{ padding: 28 }}>
          <div style={{ background: "white", borderRadius: 16, padding: 28, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>

            {/* Filtres */}
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6, textTransform: "uppercase" }}>Classe</label>
                <select value={classeId} onChange={e => setClasseId(e.target.value)} style={{ padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, background: "white", minWidth: 150 }}>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6, textTransform: "uppercase" }}>Matière ID</label>
                <input type="number" value={matiereId} onChange={e => setMatiereId(e.target.value)} placeholder="ID matière" style={{ padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, width: 120 }} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6, textTransform: "uppercase" }}>Période</label>
                <select value={periode} onChange={e => setPeriode(e.target.value)} style={{ padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, background: "white" }}>
                  <option value="1er_trimestre">1er Trimestre</option>
                  <option value="2eme_trimestre">2ème Trimestre</option>
                  <option value="3eme_trimestre">3ème Trimestre</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6, textTransform: "uppercase" }}>Type</label>
                <select value={typeEval} onChange={e => setTypeEval(e.target.value)} style={{ padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, background: "white" }}>
                  <option value="composition">Composition</option>
                  <option value="interrogation">Interrogation</option>
                  <option value="td">TD</option>
                </select>
              </div>
            </div>

            <h3 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 700, color: "#0F172A" }}>
              {classe ? `Classe : ${classe.nom}` : "Sélectionnez une classe"}
            </h3>

            <div style={{ overflowX: "auto", marginTop: 20 }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#F8FAFC" }}>
                    {["N°", "Élève", "Note (/20)"].map(h => (
                      <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0", textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {eleves.map((e, i) => (
                    <tr key={e.id} style={{ background: i % 2 === 0 ? "white" : "#FAFAFA" }}>
                      <td style={{ padding: "10px 14px", fontSize: 13, color: "#94A3B8" }}>{i + 1}</td>
                      <td style={{ padding: "10px 14px", fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                        {e.utilisateur?.prenom} {e.utilisateur?.nom}
                      </td>
                      <td style={{ padding: "10px 10px" }}>
                        <input
                          type="number" min="0" max="20" step="0.5"
                          value={valeurs[e.id] ?? ""}
                          onChange={ev => handleSaisir(e.id, ev.target.value)}
                          style={{ width: 80, padding: "6px 8px", borderRadius: 8, border: "1.5px solid #E2E8F0", fontSize: 13, textAlign: "center", outline: "none" }}
                          onFocus={ev => ev.target.style.borderColor = "#1E3A8A"}
                          onBlur={ev => ev.target.style.borderColor = "#E2E8F0"}
                        />
                      </td>
                    </tr>
                  ))}
                  {eleves.length === 0 && (
                    <tr><td colSpan={3} style={{ padding: 20, textAlign: "center", color: "#94A3B8" }}>Aucun élève dans cette classe.</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20, gap: 12, alignItems: "center" }}>
              {saved && (
                <span style={{ color: "#059669", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                  <CheckCircle2 size={16} /> Notes enregistrées !
                </span>
              )}
              <button onClick={handleEnregistrer} disabled={saving} style={{
                padding: "11px 28px", borderRadius: 12, border: "none",
                background: saving ? "#94A3B8" : "linear-gradient(135deg,#1E3A8A,#2563EB)",
                color: "white", fontWeight: 700, fontSize: 14, cursor: saving ? "not-allowed" : "pointer",
                boxShadow: "0 4px 12px rgba(37,99,235,0.3)"
              }}>
                {saving ? "Enregistrement..." : "Enregistrer les notes"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
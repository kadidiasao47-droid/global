import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { administrationService, authService } from "../../../api/api";
import { Key, LogOut, ChevronLeft, ChevronRight, BookMarked, Plus, Copy } from "lucide-react";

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

export default function Codes() {
  const [codes, setCodes] = useState([]);
  const [nouveauxCodes, setNouveauxCodes] = useState([]);
  const [role, setRole] = useState("eleve");
  const [nombre, setNombre] = useState(1);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const charger = async () => {
      try {
        const r = await administrationService.getCodes();
        setCodes(r.data);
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

  const handleGenerer = async () => {
    setGenerating(true);
    try {
      const r = await administrationService.genererCodes({ role, nombre });
      setNouveauxCodes(r.data.codes);
      const rCodes = await administrationService.getCodes();
      setCodes(rCodes.data);
    } catch (err) { alert("Erreur lors de la génération."); }
    finally { setGenerating(false); }
  };

  const handleCopier = (code) => {
    navigator.clipboard.writeText(code);
    alert(`Code ${code} copié !`);
  };

  const roleColor = { eleve: "#2563EB", parent: "#7C3AED", professeur: "#059669" };
  const roleBg = { eleve: "#EFF6FF", parent: "#F5F3FF", professeur: "#ECFDF5" };

  return (
    <div style={{ minHeight: "100vh", background: "#F8FAFC", fontFamily: "'Segoe UI', sans-serif" }}>
      <SidebarAdmin collapsed={collapsed} setCollapsed={setCollapsed} onLogout={handleLogout} />
      <main style={{ marginLeft: collapsed ? 68 : 230, transition: "margin-left 0.25s ease", padding: "32px 40px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
          <Key size={24} color="#2563EB" />
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#0F172A" }}>Codes d'Accès</h1>
        </div>

        {/* Générateur */}
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 24 }}>
          <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Générer des codes</h3>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-end", flexWrap: "wrap" }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6, textTransform: "uppercase" }}>Rôle</label>
              <select value={role} onChange={e => setRole(e.target.value)} style={{ padding: "10px 14px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, background: "white", minWidth: 150 }}>
                <option value="eleve">Élève</option>
                <option value="parent">Parent</option>
                <option value="professeur">Professeur</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6, textTransform: "uppercase" }}>Nombre</label>
              <input type="number" min="1" max="50" value={nombre} onChange={e => setNombre(parseInt(e.target.value))} style={{ padding: "10px 14px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, width: 80 }} />
            </div>
            <button onClick={handleGenerer} disabled={generating} style={{ padding: "11px 20px", borderRadius: 10, border: "none", background: generating ? "#94A3B8" : "#2563EB", color: "white", fontWeight: 700, fontSize: 13, cursor: generating ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: 6 }}>
              <Plus size={16} /> {generating ? "Génération..." : "Générer"}
            </button>
          </div>

          {/* Nouveaux codes générés */}
          {nouveauxCodes.length > 0 && (
            <div style={{ marginTop: 20, padding: 16, background: "#F0FDF4", borderRadius: 12, border: "1px solid #BBF7D0" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#059669", marginBottom: 12 }}>✅ {nouveauxCodes.length} code(s) généré(s) :</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {nouveauxCodes.map((c, i) => (
                  <div key={i} onClick={() => handleCopier(c.code)} style={{ background: "white", border: "1px solid #BBF7D0", borderRadius: 8, padding: "8px 12px", fontSize: 12, fontFamily: "monospace", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, color: "#065F46", fontWeight: 600 }}>
                    <Copy size={12} /> {c.code}
                  </div>
                ))}
              </div>
              <p style={{ fontSize: 11, color: "#64748B", marginTop: 8 }}>Cliquez sur un code pour le copier.</p>
            </div>
          )}
        </div>

        {/* Liste des codes */}
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
          <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Tous les codes ({codes.length})</h3>
          {loading ? <p style={{ color: "#94A3B8", textAlign: "center" }}>Chargement...</p> : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#F8FAFC" }}>
                  {["Code", "Rôle", "Statut", "Date création", "Date utilisation"].map(h => (
                    <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0", textTransform: "uppercase" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {codes.map((c, i) => (
                  <tr key={c.id} style={{ background: i % 2 === 0 ? "white" : "#FAFAFA" }}>
                    <td style={{ padding: "12px 14px", fontSize: 12, fontFamily: "monospace", color: "#0F172A", fontWeight: 600 }}>{c.code}</td>
                    <td style={{ padding: "12px 14px" }}>
                      <span style={{ background: roleBg[c.role] || "#F1F5F9", color: roleColor[c.role] || "#64748B", padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{c.role}</span>
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <span style={{ background: c.est_utilise ? "#FEF2F2" : "#F0FDF4", color: c.est_utilise ? "#EF4444" : "#059669", padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
                        {c.est_utilise ? "Utilisé" : "Disponible"}
                      </span>
                    </td>
                    <td style={{ padding: "12px 14px", fontSize: 13, color: "#94A3B8" }}>{c.date_creation?.split("T")[0]}</td>
                    <td style={{ padding: "12px 14px", fontSize: 13, color: "#94A3B8" }}>{c.date_utilisation?.split("T")[0] || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
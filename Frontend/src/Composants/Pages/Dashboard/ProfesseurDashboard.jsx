import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { authService, suiviService, epreuvesService, administrationService } from "../../../api/api";
import {
  Home, Users, ClipboardList, PenTool, FolderOpen, Calendar,
  LogOut, ChevronLeft, ChevronRight, GraduationCap, FileText,
  CheckCircle2, AlertCircle, XCircle, Plus, Bell
} from "lucide-react";

// ─── DONNÉES FICTIVES pour les prochains cours (emploi du temps) ─────
const navItems = [
  { key: "accueil",      label: "Tableau de bord",   icon: <Home size={18} /> },
  { key: "classes",      label: "Mes Classes",        icon: <Users size={18} /> },
  { key: "notes",        label: "Notes",              icon: <ClipboardList size={18} /> },
  { key: "observations", label: "Observations",       icon: <PenTool size={18} /> },
  { key: "epreuves",     label: "Sujets & Corrigés",  icon: <FolderOpen size={18} /> },
  { key: "emploi",       label: "Emploi du temps",    icon: <Calendar size={18} /> },
];

// ─── SIDEBAR ─────────────────────────────────────────────────────────
function Sidebar({ active, setActive, collapsed, setCollapsed, professeur, onLogout }) {
  return (
    <div style={{
      width: collapsed ? 68 : 230, minHeight: "100vh",
      background: "linear-gradient(180deg, #1E3A8A 0%, #1E40AF 100%)",
      display: "flex", flexDirection: "column", transition: "width 0.25s ease",
      position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 100, overflowX: "hidden"
    }}>
      <div style={{ height: 60, padding: collapsed ? "0" : "0 20px", display: "flex", alignItems: "center", justifyContent: collapsed ? "center" : "flex-start", gap: 10, borderBottom: "1px solid rgba(255,255,255,0.1)", flexShrink: 0 }}>
        <GraduationCap size={24} color="#FCD34D" style={{ flexShrink: 0 }} />
        {!collapsed && <div>
          <div style={{ color: "white", fontWeight: 800, fontSize: 15, lineHeight: 1.2 }}>EduConnect</div>
          <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase" }}>Professeur</div>
        </div>}
      </div>

      {!collapsed && professeur && (
        <div style={{ padding: "14px 20px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: "50%", background: "linear-gradient(135deg,#F59E0B,#D97706)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: 14 }}>
              {professeur.prenom?.[0]}{professeur.nom?.[0]}
            </div>
            <div>
              <div style={{ color: "white", fontWeight: 700, fontSize: 13 }}>{professeur.prenom} {professeur.nom}</div>
              <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 11 }}>Professeur</div>
            </div>
          </div>
        </div>
      )}

      <nav style={{ flex: 1, padding: "12px 0" }}>
        {navItems.map(item => (
          <button key={item.key} onClick={() => setActive(item.key)} style={{
            width: "100%", display: "flex", alignItems: "center", gap: 12,
            padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start",
            background: active === item.key ? "rgba(255,255,255,0.15)" : "transparent",
            border: "none", cursor: "pointer", transition: "all 0.2s",
            borderLeft: active === item.key ? "3px solid #FCD34D" : "3px solid transparent",
          }}>
            <span style={{ color: active === item.key ? "#FCD34D" : "rgba(255,255,255,0.65)", display: "flex", alignItems: "center", flexShrink: 0 }}>{item.icon}</span>
            {!collapsed && <span style={{ color: active === item.key ? "white" : "rgba(255,255,255,0.65)", fontSize: 13, fontWeight: active === item.key ? 700 : 400 }}>{item.label}</span>}
          </button>
        ))}

        <button onClick={onLogout} style={{
          width: "100%", display: "flex", alignItems: "center", gap: 12,
          padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start",
          background: "transparent", border: "none", cursor: "pointer",
          color: "#F87171", borderLeft: "3px solid transparent"
        }}>
          <LogOut size={18} style={{ flexShrink: 0 }} />
          {!collapsed && <span style={{ fontSize: 13, fontWeight: 600 }}>Déconnexion</span>}
        </button>
      </nav>

      <button onClick={() => setCollapsed(!collapsed)} style={{
        margin: "12px auto", background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 8,
        color: "white", cursor: "pointer", padding: "8px 12px", display: "flex", alignItems: "center"
      }}>
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </div>
  );
}

// ─── VUE ACCUEIL ─────────────────────────────────────────────────────
function VueAccueil({ classes, epreuves, observations, emplois, setActive }) {
  return (
    <div>
      {/* Stats */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
        {[
          { label: "Mes classes",  value: classes.length,       icon: <Users size={24} />,       color: "#2563EB", key: "classes" },
          { label: "Épreuves",     value: epreuves.length,      icon: <FolderOpen size={24} />,  color: "#059669", key: "epreuves" },
          { label: "Observations", value: observations.length,  icon: <PenTool size={24} />,     color: "#D97706", key: "observations" },
          { label: "Créneaux",     value: emplois.length,       icon: <Calendar size={24} />,    color: "#7C3AED", key: "emploi" },
        ].map(s => (
          <div key={s.label} onClick={() => setActive(s.key)} style={{ flex: 1, minWidth: 140, background: "white", borderRadius: 16, padding: "20px 24px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderTop: `4px solid ${s.color}`, cursor: "pointer" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 12, color: "#64748B", fontWeight: 600, textTransform: "uppercase" }}>{s.label}</div>
                <div style={{ fontSize: 30, fontWeight: 800, color: "#0F172A", marginTop: 4 }}>{s.value}</div>
              </div>
              <span style={{ color: s.color, opacity: 0.8 }}>{s.icon}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Mes classes */}
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Mes classes</h3>
            <span onClick={() => setActive("classes")} style={{ fontSize: 11, color: "#2563EB", cursor: "pointer", fontWeight: 600 }}>Voir tout →</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {classes.slice(0, 4).map((c, i) => {
              const colors = ["#2563EB", "#7C3AED", "#059669", "#D97706"];
              const bgs = ["#EFF6FF", "#F5F3FF", "#ECFDF5", "#FFFBEB"];
              return (
                <div key={c.id} style={{ background: bgs[i % bgs.length], border: `1.5px solid ${colors[i % colors.length]}30`, borderRadius: 12, padding: "14px 16px" }}>
                  <Users size={20} color={colors[i % colors.length]} style={{ marginBottom: 6 }} />
                  <div style={{ fontSize: 14, fontWeight: 700, color: colors[i % colors.length] }}>{c.nom}</div>
                  <div style={{ fontSize: 12, color: "#64748B" }}>{c.niveau}</div>
                </div>
              );
            })}
            {classes.length === 0 && <p style={{ color: "#94A3B8", fontSize: 13, gridColumn: "1/-1" }}>Aucune classe.</p>}
          </div>
        </div>

        {/* Emploi du temps du jour */}
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Emploi du temps</h3>
            <span onClick={() => setActive("emploi")} style={{ fontSize: 11, color: "#2563EB", cursor: "pointer", fontWeight: 600 }}>Voir tout →</span>
          </div>
          {emplois.slice(0, 4).map((e, i) => (
            <div key={e.id} style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: "1px solid #F1F5F9", alignItems: "center" }}>
              <div style={{ background: "#EFF6FF", borderRadius: 8, padding: "6px 10px", fontSize: 11, fontWeight: 700, color: "#2563EB", whiteSpace: "nowrap", textAlign: "center" }}>
                <div style={{ textTransform: "capitalize" }}>{e.jour}</div>
                <div>{e.heure_debut} - {e.heure_fin}</div>
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{e.matiere_nom}</div>
                <div style={{ fontSize: 11, color: "#94A3B8" }}>{e.classe_nom} · {e.salle || "—"}</div>
              </div>
            </div>
          ))}
          {emplois.length === 0 && <p style={{ color: "#94A3B8", fontSize: 13 }}>Aucun créneau disponible.</p>}
        </div>

        {/* Actions rapides */}
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", gridColumn: "1 / -1" }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Actions rapides</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
            {[
              { label: "Saisir des notes",   icon: <ClipboardList size={24} />, color: "#2563EB", bg: "#EFF6FF", key: "notes" },
              { label: "Publier une épreuve",icon: <FolderOpen size={24} />,    color: "#059669", bg: "#ECFDF5", key: "epreuves" },
              { label: "Rédiger observation",icon: <PenTool size={24} />,       color: "#D97706", bg: "#FFFBEB", key: "observations" },
              { label: "Voir mes classes",   icon: <Users size={24} />,         color: "#7C3AED", bg: "#F5F3FF", key: "classes" },
            ].map(a => (
              <button key={a.key} onClick={() => setActive(a.key)} style={{ background: a.bg, border: `1.5px solid ${a.color}30`, borderRadius: 14, padding: "18px 12px", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, transition: "transform 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
                onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
              >
                <span style={{ color: a.color }}>{a.icon}</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: a.color, textAlign: "center" }}>{a.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── VUE CLASSES ─────────────────────────────────────────────────────
function VueClasses({ classes, eleves, setActive, setClasseActive }) {
  const colors = ["#2563EB", "#7C3AED", "#059669", "#D97706"];
  const bgs = ["#EFF6FF", "#F5F3FF", "#ECFDF5", "#FFFBEB"];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
      {classes.map((c, i) => {
        const nbEleves = eleves.filter(e => e.classe === c.id).length;
        return (
          <div key={c.id} style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderLeft: `5px solid ${colors[i % colors.length]}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontSize: 22, fontWeight: 800, color: colors[i % colors.length] }}>{c.nom}</div>
                <div style={{ fontSize: 13, color: "#64748B", marginTop: 4 }}>{c.niveau} {c.serie ? `· Série ${c.serie}` : ""}</div>
                <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 2 }}>{nbEleves} élève(s)</div>
              </div>
              <Users size={28} color={colors[i % colors.length]} style={{ opacity: 0.3 }} />
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
              <button onClick={() => { setClasseActive(c.id); setActive("notes"); }} style={{ flex: 1, padding: "9px 0", borderRadius: 10, border: "none", background: colors[i % colors.length], color: "white", fontWeight: 700, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                <ClipboardList size={14} /> Saisir notes
              </button>
              <button onClick={() => { setClasseActive(c.id); setActive("observations"); }} style={{ flex: 1, padding: "9px 0", borderRadius: 10, border: `1.5px solid ${colors[i % colors.length]}`, background: "white", color: colors[i % colors.length], fontWeight: 700, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                <PenTool size={14} /> Observations
              </button>
            </div>
          </div>
        );
      })}
      {classes.length === 0 && <p style={{ color: "#94A3B8", gridColumn: "1/-1", textAlign: "center" }}>Aucune classe disponible.</p>}
    </div>
  );
}

// ─── VUE NOTES ───────────────────────────────────────────────────────
function VueNotes({ classes, eleves, classeActive, setClasseActive, onSauvegarder }) {
  const [periode, setPeriode] = useState("1er_trimestre");
  const [typeEval, setTypeEval] = useState("composition");
  const [matiereId, setMatiereId] = useState("");
  const [valeurs, setValeurs] = useState({});
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const classe = classes.find(c => c.id === classeActive);
  const elevesClasse = eleves.filter(e => e.classe === classeActive);

  const handleNote = (id, val) => {
    const v = Math.max(0, Math.min(20, parseFloat(val) || 0));
    setValeurs(prev => ({ ...prev, [id]: v }));
    setSaved(false);
  };

  const handleSauvegarder = async () => {
    if (!matiereId) { alert("Veuillez saisir l'ID de la matière."); return; }
    if (Object.keys(valeurs).length === 0) { alert("Veuillez saisir au moins une note."); return; }
    setSaving(true);
    const ok = await onSauvegarder(valeurs, matiereId, periode, typeEval);
    if (ok) { setSaved(true); setValeurs({}); }
    setSaving(false);
  };

  return (
    <div style={{ background: "white", borderRadius: 16, padding: 28, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
      {/* Filtres */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 24, alignItems: "flex-end" }}>
        <div>
          <label style={{ fontSize: 12, fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6, textTransform: "uppercase" }}>Classe</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {classes.map((c, i) => {
              const colors = ["#2563EB", "#7C3AED", "#059669", "#D97706"];
              return (
                <button key={c.id} onClick={() => { setClasseActive(c.id); setValeurs({}); }} style={{ padding: "7px 14px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600, background: classeActive === c.id ? colors[i % colors.length] : "#F1F5F9", color: classeActive === c.id ? "white" : "#64748B" }}>
                  {c.nom}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <label style={{ fontSize: 12, fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6, textTransform: "uppercase" }}>ID Matière</label>
          <input type="number" value={matiereId} onChange={e => setMatiereId(e.target.value)} placeholder="Ex: 1" style={{ padding: "8px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, width: 80 }} />
        </div>
        <div>
          <label style={{ fontSize: 12, fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6, textTransform: "uppercase" }}>Période</label>
          <select value={periode} onChange={e => setPeriode(e.target.value)} style={{ padding: "8px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, background: "white" }}>
            <option value="1er_trimestre">1er Trimestre</option>
            <option value="2eme_trimestre">2ème Trimestre</option>
            <option value="3eme_trimestre">3ème Trimestre</option>
          </select>
        </div>
        <div>
          <label style={{ fontSize: 12, fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6, textTransform: "uppercase" }}>Type</label>
          <select value={typeEval} onChange={e => setTypeEval(e.target.value)} style={{ padding: "8px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, background: "white" }}>
            <option value="composition">Composition</option>
            <option value="interrogation">Interrogation</option>
            <option value="td">TD</option>
          </select>
        </div>
      </div>

      <h3 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 700, color: "#0F172A" }}>
        {classe ? `Classe : ${classe.nom}` : "Sélectionnez une classe"}
      </h3>
      <p style={{ margin: "0 0 20px", fontSize: 13, color: "#64748B" }}>{elevesClasse.length} élève(s)</p>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#F8FAFC" }}>
              {["N°", "Élève", "Note (/20)"].map(h => (
                <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0", textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {elevesClasse.map((e, i) => {
              const val = valeurs[e.id];
              const moyColor = val >= 14 ? "#059669" : val >= 10 ? "#D97706" : val !== undefined ? "#EF4444" : "#94A3B8";
              return (
                <tr key={e.id} style={{ background: i % 2 === 0 ? "white" : "#FAFAFA" }}>
                  <td style={{ padding: "10px 14px", fontSize: 13, color: "#94A3B8" }}>{i + 1}</td>
                  <td style={{ padding: "10px 14px", fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                    {e.utilisateur?.prenom} {e.utilisateur?.nom}
                  </td>
                  <td style={{ padding: "10px 10px" }}>
                    <input
                      type="number" min="0" max="20" step="0.5"
                      value={val ?? ""}
                      onChange={ev => handleNote(e.id, ev.target.value)}
                      style={{ width: 80, padding: "6px 8px", borderRadius: 8, border: "1.5px solid #E2E8F0", fontSize: 13, textAlign: "center", outline: "none" }}
                      onFocus={ev => ev.target.style.borderColor = "#1E3A8A"}
                      onBlur={ev => ev.target.style.borderColor = "#E2E8F0"}
                    />
                    {val !== undefined && (
                      <span style={{ marginLeft: 8, fontSize: 13, fontWeight: 700, color: moyColor }}>{val}/20</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {elevesClasse.length === 0 && <p style={{ color: "#94A3B8", textAlign: "center", padding: 20 }}>Aucun élève dans cette classe.</p>}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20, gap: 12, alignItems: "center" }}>
        {saved && (
          <span style={{ color: "#059669", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
            <CheckCircle2 size={16} /> Notes enregistrées !
          </span>
        )}
        <button onClick={handleSauvegarder} disabled={saving} style={{
          padding: "11px 28px", borderRadius: 12, border: "none",
          background: saving ? "#94A3B8" : "linear-gradient(135deg,#1E3A8A,#2563EB)",
          color: "white", fontWeight: 700, fontSize: 14, cursor: saving ? "not-allowed" : "pointer",
          boxShadow: "0 4px 12px rgba(37,99,235,0.3)", display: "flex", alignItems: "center", gap: 8
        }}>
          <FileText size={16} /> {saving ? "Enregistrement..." : "Enregistrer les notes"}
        </button>
      </div>
    </div>
  );
}

// ─── VUE OBSERVATIONS ────────────────────────────────────────────────
function VueObservations({ classes, eleves, observationsList, onAjouter }) {
  const [classeId, setClasseId] = useState(null);
  const [eleveId, setEleveId] = useState("");
  const [contenu, setContenu] = useState("");
  const [periode, setPeriode] = useState("1er_trimestre");
  const [success, setSuccess] = useState(false);

  const elevesClasse = classeId ? eleves.filter(e => e.classe === classeId) : [];

  const handleSubmit = async () => {
    if (!eleveId || !contenu.trim()) { alert("Veuillez sélectionner un élève et rédiger une observation."); return; }
    const ok = await onAjouter({ eleve: eleveId, contenu, periode });
    if (ok) {
      setContenu(""); setEleveId(""); setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 20 }}>
      {/* Formulaire */}
      <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", height: "fit-content" }}>
        <h3 style={{ margin: "0 0 20px", fontSize: 15, fontWeight: 700, color: "#0F172A", display: "flex", alignItems: "center", gap: 8 }}>
          <PenTool size={18} /> Rédiger une observation
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: "#374151", display: "block", marginBottom: 6 }}>Classe</label>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {classes.map((c, i) => {
                const colors = ["#2563EB", "#7C3AED", "#059669", "#D97706"];
                return (
                  <button key={c.id} onClick={() => { setClasseId(c.id); setEleveId(""); }} style={{ padding: "6px 12px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600, background: classeId === c.id ? colors[i % colors.length] : "#F1F5F9", color: classeId === c.id ? "white" : "#64748B" }}>
                    {c.nom}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: "#374151", display: "block", marginBottom: 6 }}>Élève</label>
            <select value={eleveId} onChange={e => setEleveId(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, background: "white" }}>
              <option value="">-- Sélectionner un élève --</option>
              {elevesClasse.map(e => <option key={e.id} value={e.id}>{e.utilisateur?.prenom} {e.utilisateur?.nom}</option>)}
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
        <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Observations récentes ({observationsList.length})</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {observationsList.map((o, i) => (
            <div key={o.id || i} style={{ padding: "14px 16px", background: "#F8FAFC", borderRadius: 12, border: "1px solid #E2E8F0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{o.eleve_nom}</span>
                  <span style={{ fontSize: 11, color: "#94A3B8", marginLeft: 8 }}>· {o.periode?.replace(/_/g, " ")}</span>
                </div>
                <span style={{ fontSize: 11, color: "#94A3B8" }}>{o.date?.split("T")[0]}</span>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: "#374151", lineHeight: 1.6 }}>{o.contenu}</p>
            </div>
          ))}
          {observationsList.length === 0 && <p style={{ color: "#94A3B8", textAlign: "center" }}>Aucune observation.</p>}
        </div>
      </div>
    </div>
  );
}

// ─── VUE ÉPREUVES ────────────────────────────────────────────────────
function VueEpreuves({ epreuves, classes, onDeposer }) {
  const [showForm, setShowForm] = useState(false);
  const [titre, setTitre] = useState("");
  const [type, setType] = useState("composition");
  const [annee, setAnnee] = useState(new Date().getFullYear());
  const [matiereId, setMatiereId] = useState("");
  const [classeId, setClasseId] = useState("");
  const [fichier, setFichier] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const statutColor = { validee: "#059669", en_attente: "#D97706", rejetee: "#EF4444" };
  const statutBg = { validee: "#ECFDF5", en_attente: "#FFFBEB", rejetee: "#FEF2F2" };
  const statutLabel = { validee: "Validée", en_attente: "En attente", rejetee: "Rejetée" };

  const handleDeposer = async () => {
    if (!titre || !matiereId || !classeId || !fichier) { alert("Tous les champs sont obligatoires."); return; }
    setSubmitting(true);
    const formData = new FormData();
    formData.append("titre", titre);
    formData.append("type", type);
    formData.append("annee", annee);
    formData.append("matiere", matiereId);
    formData.append("classe", classeId);
    formData.append("fichier_pdf", fichier);
    const ok = await onDeposer(formData);
    if (ok) { setTitre(""); setMatiereId(""); setClasseId(""); setFichier(null); setShowForm(false); }
    setSubmitting(false);
  };

  return (
    <div style={{ background: "white", borderRadius: 16, padding: 28, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0F172A", display: "flex", alignItems: "center", gap: 8 }}>
          <FolderOpen size={20} /> Mes épreuves déposées ({epreuves.length})
        </h3>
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
            <input type="number" value={annee} onChange={e => setAnnee(e.target.value)} placeholder="Année" style={{ flex: 1, minWidth: 90, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13 }} />
            <input type="number" value={matiereId} onChange={e => setMatiereId(e.target.value)} placeholder="ID Matière" style={{ flex: 1, minWidth: 90, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13 }} />
            <select value={classeId} onChange={e => setClasseId(e.target.value)} style={{ flex: 1, minWidth: 140, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, background: "white" }}>
              <option value="">-- Classe --</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
            </select>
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
      {epreuves.length === 0 && <p style={{ color: "#94A3B8", textAlign: "center", padding: 20 }}>Aucune épreuve déposée.</p>}
    </div>
  );
}

// ─── VUE EMPLOI DU TEMPS ─────────────────────────────────────────────
function VueEmploi({ emplois }) {
  const jours = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  const joursLabel = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  const colors = ["#DBEAFE", "#EDE9FE", "#D1FAE5", "#FEF3C7", "#FCE7F3", "#CFFAFE"];
  const borders = ["#2563EB", "#7C3AED", "#059669", "#D97706", "#EC4899", "#0891B2"];
  const heures = [...new Set(emplois.map(e => `${e.heure_debut}-${e.heure_fin}`))].sort();

  return (
    <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", overflowX: "auto" }}>
      <h3 style={{ margin: "0 0 20px", fontSize: 16, fontWeight: 700, color: "#0F172A" }}>Mon Emploi du Temps</h3>
      {emplois.length === 0 ? (
        <p style={{ color: "#94A3B8", textAlign: "center", padding: 40 }}>Aucun emploi du temps disponible.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 600 }}>
          <thead>
            <tr>
              <th style={{ padding: "10px 12px", fontSize: 12, color: "#94A3B8", fontWeight: 600, textAlign: "left", borderBottom: "2px solid #E2E8F0" }}>Horaire</th>
              {joursLabel.map(j => <th key={j} style={{ padding: "10px 12px", fontSize: 12, color: "#0F172A", fontWeight: 700, textAlign: "center", borderBottom: "2px solid #E2E8F0" }}>{j}</th>)}
            </tr>
          </thead>
          <tbody>
            {heures.map((h, hi) => {
              const [debut, fin] = h.split("-");
              return (
                <tr key={h}>
                  <td style={{ padding: "10px 12px", fontSize: 12, color: "#94A3B8", fontWeight: 600, whiteSpace: "nowrap", borderBottom: "1px solid #F1F5F9" }}>{debut} - {fin}</td>
                  {jours.map((jour, ji) => {
                    const cell = emplois.find(e => e.jour === jour && e.heure_debut === debut);
                    return (
                      <td key={ji} style={{ padding: 6, borderBottom: "1px solid #F1F5F9", textAlign: "center" }}>
                        {cell ? (
                          <div style={{ background: colors[hi % colors.length], border: `1px solid ${borders[hi % borders.length]}`, borderRadius: 8, padding: "6px 4px", fontSize: 11, fontWeight: 700, color: borders[hi % borders.length] }}>
                            <div>{cell.matiere_nom}</div>
                            <div style={{ fontSize: 10, fontWeight: 400 }}>{cell.classe_nom}</div>
                            <div style={{ fontSize: 10, fontWeight: 400 }}>{cell.salle || ""}</div>
                          </div>
                        ) : <div style={{ height: 36 }} />}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

// ─── COMPOSANT PRINCIPAL ─────────────────────────────────────────────
export default function ProfesseurDashboard() {
  const [active, setActive] = useState("accueil");
  const [collapsed, setCollapsed] = useState(false);
  const [classeActive, setClasseActive] = useState(null);
  const [classes, setClasses] = useState([]);
  const [eleves, setEleves] = useState([]);
  const [epreuves, setEpreuves] = useState([]);
  const [observationsList, setObservationsList] = useState([]);
  const [emplois, setEmplois] = useState([]);
  const [loading, setLoading] = useState(true);

  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const charger = async () => {
      try {
        const [rClasses, rEleves, rEpreuves, rObs, rEmplois] = await Promise.all([
          administrationService.getClasses(),
          administrationService.getEleves(),
          epreuvesService.getEpreuves(),
          suiviService.getObservations(),
          suiviService.getEmploiDuTemps(),
        ]);
        setClasses(rClasses.data);
        setEleves(rEleves.data);
        setEpreuves(rEpreuves.data);
        setObservationsList(rObs.data);
        setEmplois(rEmplois.data);
        if (rClasses.data.length > 0) setClasseActive(rClasses.data[0].id);
      } catch (err) {
        console.error("Erreur chargement prof", err);
      } finally {
        setLoading(false);
      }
    };
    charger();
  }, []);

  const handleLogout = async () => {
    try { await authService.deconnexion(localStorage.getItem('refresh_token')); }
    catch (err) { console.error(err); }
    finally { deconnexion(); navigate('/connexion'); }
  };

  const handleSauvegarderNotes = async (valeurs, matiereId, periode, typeEval) => {
    try {
      await Promise.all(
        Object.entries(valeurs).map(([eleveId, valeur]) =>
          suiviService.ajouterNote({ eleve: eleveId, matiere: matiereId, valeur, periode, type_evaluation: typeEval })
        )
      );
      return true;
    } catch (err) { alert("Erreur enregistrement notes."); return false; }
  };

  const handleAjouterObservation = async (data) => {
    try {
      const r = await suiviService.ajouterObservation(data);
      setObservationsList(prev => [r.data, ...prev]);
      return true;
    } catch (err) { alert("Erreur enregistrement observation."); return false; }
  };

  const handleDeposerEpreuve = async (formData) => {
    try {
      const r = await epreuvesService.deposerEpreuve(formData);
      setEpreuves(prev => [r.data, ...prev]);
      return true;
    } catch (err) { alert("Erreur dépôt épreuve."); return false; }
  };

  const titles = {
    accueil: "Tableau de bord", classes: "Mes Classes", notes: "Notes",
    observations: "Observations", epreuves: "Sujets & Corrigés", emploi: "Emploi du temps"
  };

  return (
    <div style={{ minHeight: "100vh", background: "#F1F5F9", fontFamily: "'Segoe UI', sans-serif" }}>
      <Sidebar
        active={active} setActive={setActive}
        collapsed={collapsed} setCollapsed={setCollapsed}
        professeur={utilisateur} onLogout={handleLogout}
      />

      <div style={{ marginLeft: collapsed ? 68 : 230, transition: "margin-left 0.25s ease", minHeight: "100vh" }}>
        {/* Topbar */}
        <div style={{ background: "white", padding: "0 28px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", position: "sticky", top: 0, zIndex: 50 }}>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0F172A" }}>{titles[active]}</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg,#F59E0B,#D97706)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: 13 }}>
              {utilisateur?.prenom?.[0]}{utilisateur?.nom?.[0]}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{utilisateur?.prenom} {utilisateur?.nom}</div>
              <div style={{ fontSize: 11, color: "#94A3B8" }}>Professeur</div>
            </div>
          </div>
        </div>

        {/* Contenu */}
        <div style={{ padding: 28 }}>
          {loading ? (
            <div style={{ background: "white", borderRadius: 16, padding: 40, textAlign: "center", color: "#64748B" }}>🔄 Chargement...</div>
          ) : (
            <>
              {active === "accueil" && (
                <VueAccueil
                  classes={classes}
                  epreuves={epreuves}
                  observations={observationsList}
                  emplois={emplois}
                  setActive={setActive}
                />
              )}
              {active === "classes" && (
                <VueClasses
                  classes={classes}
                  eleves={eleves}
                  setActive={setActive}
                  setClasseActive={setClasseActive}
                />
              )}
              {active === "notes" && (
                <VueNotes
                  classes={classes}
                  eleves={eleves}
                  classeActive={classeActive}
                  setClasseActive={setClasseActive}
                  onSauvegarder={handleSauvegarderNotes}
                />
              )}
              {active === "observations" && (
                <VueObservations
                  classes={classes}
                  eleves={eleves}
                  observationsList={observationsList}
                  onAjouter={handleAjouterObservation}
                />
              )}
              {active === "epreuves" && (
                <VueEpreuves
                  epreuves={epreuves}
                  classes={classes}
                  onDeposer={handleDeposerEpreuve}
                />
              )}
              {active === "emploi" && (
                <VueEmploi emplois={emplois} />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { authService, administrationService, epreuvesService, suiviService } from "../../../api/api";
import {
  LayoutDashboard, Users, GraduationCap, School,
  FolderOpen, Key, BarChart3, LogOut, BookMarked,
  Percent, Plus, Trash2, Calendar, CheckCircle2,
  XCircle, ChevronLeft, ChevronRight, Copy, Heart
} from "lucide-react";

// ─── SIDEBAR ─────────────────────────────────────────────────────────
const navItems = [
  { key: "accueil",      label: "Tableau de bord", icon: <LayoutDashboard size={18} /> },
  { key: "classes",      label: "Classes",          icon: <School size={18} /> },
  { key: "eleves",       label: "Élèves",            icon: <GraduationCap size={18} /> },
  { key: "profs",        label: "Professeurs",       icon: <Users size={18} /> },
  { key: "parents",      label: "Liaisons Parents",  icon: <Heart size={18} /> },
  { key: "epreuves",     label: "Épreuves",          icon: <FolderOpen size={18} /> },
  { key: "emploi",       label: "Emploi du temps",   icon: <Calendar size={18} /> },
  { key: "codes",        label: "Codes d'accès",     icon: <Key size={18} /> },
  { key: "stats",        label: "Statistiques",      icon: <BarChart3 size={18} /> },
];

function Sidebar({ active, setActive, collapsed, setCollapsed, onLogout }) {
  return (
    <div style={{
      width: collapsed ? 68 : 230, minHeight: "100vh",
      background: "linear-gradient(180deg,#0F172A 0%,#1E293B 100%)",
      display: "flex", flexDirection: "column", transition: "width 0.25s ease",
      position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 100, overflowX: "hidden"
    }}>
      <div style={{ padding: collapsed ? "20px 0" : "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: 10 }}>
        <BookMarked size={24} color="#3B82F6" style={{ marginLeft: collapsed ? 18 : 0, flexShrink: 0 }} />
        {!collapsed && <div>
          <div style={{ color: "white", fontWeight: 800, fontSize: 15 }}>EduConnect</div>
          <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase" }}>Administration</div>
        </div>}
      </div>
      <nav style={{ flex: 1, padding: "12px 0" }}>
        {navItems.map(item => (
          <button key={item.key} onClick={() => setActive(item.key)} style={{
            width: "100%", display: "flex", alignItems: "center", gap: 12,
            padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start",
            background: active === item.key ? "rgba(59,130,246,0.2)" : "transparent",
            border: "none", cursor: "pointer",
            borderLeft: active === item.key ? "3px solid #3B82F6" : "3px solid transparent",
            color: active === item.key ? "white" : "rgba(255,255,255,0.65)",
          }}>
            <span style={{ flexShrink: 0, display: "flex", alignItems: "center" }}>{item.icon}</span>
            {!collapsed && <span style={{ fontSize: 13, fontWeight: active === item.key ? 700 : 400 }}>{item.label}</span>}
          </button>
        ))}
        <button onClick={onLogout} style={{
          width: "100%", display: "flex", alignItems: "center", gap: 12,
          padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start",
          background: "transparent", border: "none", cursor: "pointer",
          color: "#FCA5A5", borderLeft: "3px solid transparent"
        }}>
          <LogOut size={18} />
          {!collapsed && <span style={{ fontSize: 13, fontWeight: 600 }}>Déconnexion</span>}
        </button>
      </nav>
      <button onClick={() => setCollapsed(!collapsed)} style={{
        margin: "12px auto", background: "rgba(255,255,255,0.08)", border: "none",
        borderRadius: 8, color: "white", cursor: "pointer", padding: "8px 12px",
        display: "flex", alignItems: "center"
      }}>
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </div>
  );
}

// ─── VUE ACCUEIL ─────────────────────────────────────────────────────
function VueAccueil({ stats, epreuves, onValider, onRejeter, motifs, setMotifs, setActive }) {
  const enAttente = epreuves.filter(e => e.statut === "en_attente");
  return (
    <div>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 22 }}>
        {[
          { label: "Élèves",         value: stats?.nb_eleves || 0,            color: "#2563EB", icon: <GraduationCap size={24} />, key: "eleves" },
          { label: "Professeurs",    value: stats?.nb_professeurs || 0,        color: "#7C3AED", icon: <Users size={24} />,         key: "profs" },
          { label: "Classes",        value: stats?.nb_classes || 0,            color: "#059669", icon: <School size={24} />,        key: "classes" },
          { label: "Épreuves pub.",  value: stats?.nb_epreuves_validees || 0,  color: "#D97706", icon: <FolderOpen size={24} />,   key: "epreuves" },
          { label: "Moy. générale",  value: `${stats?.moyenne_generale_etablissement || 0}/20`, color: "#EF4444", icon: <Percent size={24} />, key: "stats" },
          { label: "Codes dispo.",   value: stats?.nb_codes_disponibles || 0,  color: "#0891B2", icon: <Key size={24} />,          key: "codes" },
        ].map(s => (
          <div key={s.label} onClick={() => s.key && setActive(s.key)} style={{
            flex: 1, minWidth: 140, background: "white", borderRadius: 16, padding: "18px 20px",
            boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderTop: `4px solid ${s.color}`,
            cursor: s.key ? "pointer" : "default"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontSize: 11, color: "#64748B", fontWeight: 600, textTransform: "uppercase" }}>{s.label}</div>
                <div style={{ fontSize: 26, fontWeight: 800, color: "#0F172A", marginTop: 4 }}>{s.value}</div>
              </div>
              <span style={{ color: s.color }}>{s.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Épreuves en attente */}
      <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#0F172A" }}>
            Épreuves en attente
            <span style={{ marginLeft: 8, background: "#FEF3C7", color: "#D97706", fontSize: 12, padding: "2px 8px", borderRadius: 20 }}>{enAttente.length}</span>
          </h3>
          <span onClick={() => setActive("epreuves")} style={{ fontSize: 11, color: "#2563EB", cursor: "pointer", fontWeight: 600 }}>Voir tout →</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {enAttente.slice(0, 3).map(e => (
            <div key={e.id} style={{ background: "#FFFBEB", borderRadius: 12, padding: "14px 18px", border: "1px solid #FDE68A" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{e.titre}</div>
                  <div style={{ fontSize: 11, color: "#64748B", marginTop: 2 }}>{e.matiere_nom} · {e.classe_nom} · par {e.professeur_nom}</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => onValider(e.id)} style={{ background: "#059669", color: "white", border: "none", padding: "6px 12px", borderRadius: 8, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>✅ Valider</button>
                  <button onClick={() => onRejeter(e.id)} style={{ background: "#EF4444", color: "white", border: "none", padding: "6px 12px", borderRadius: 8, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>❌ Rejeter</button>
                </div>
              </div>
              <input value={motifs[e.id] || ""} onChange={ev => setMotifs(prev => ({ ...prev, [e.id]: ev.target.value }))} placeholder="Motif de rejet obligatoire" style={{ width: "100%", padding: "7px 10px", borderRadius: 8, border: "1px solid #FDE68A", fontSize: 12, boxSizing: "border-box" }} />
            </div>
          ))}
          {enAttente.length === 0 && <p style={{ color: "#94A3B8", textAlign: "center" }}>Aucune épreuve en attente. ✅</p>}
        </div>
      </div>
    </div>
  );
}

// ─── VUE CLASSES ─────────────────────────────────────────────────────
function VueClasses({ classes, onCreer, onSupprimer }) {
  const [showForm, setShowForm] = useState(false);
  const [nom, setNom] = useState("");
  const [niveau, setNiveau] = useState("");
  const [serie, setSerie] = useState("");
  const [annee, setAnnee] = useState("2024-2025");
  const colors = ["#2563EB", "#7C3AED", "#059669", "#D97706", "#EF4444", "#0891B2"];

  const handleCreer = async () => {
    if (!nom || !niveau) { alert("Nom et niveau obligatoires."); return; }
    const ok = await onCreer({ nom, niveau, serie, annee_scolaire: annee });
    if (ok) { setNom(""); setNiveau(""); setSerie(""); setShowForm(false); }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0F172A" }}>Classes ({classes.length})</h3>
        <button onClick={() => setShowForm(!showForm)} style={{ padding: "10px 18px", borderRadius: 12, border: "none", background: "#2563EB", color: "white", fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
          <Plus size={16} /> Nouvelle classe
        </button>
      </div>

      {showForm && (
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 20 }}>
          <h4 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 700, color: "#0F172A" }}>Créer une classe</h4>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <input value={nom} onChange={e => setNom(e.target.value)} placeholder="Nom (ex: Terminale D)" style={{ flex: 1, minWidth: 160, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13 }} />
            <input value={niveau} onChange={e => setNiveau(e.target.value)} placeholder="Niveau (ex: Terminale)" style={{ flex: 1, minWidth: 140, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13 }} />
            <input value={serie} onChange={e => setSerie(e.target.value)} placeholder="Série (ex: D)" style={{ flex: 1, minWidth: 80, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13 }} />
            <input value={annee} onChange={e => setAnnee(e.target.value)} placeholder="2024-2025" style={{ flex: 1, minWidth: 120, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13 }} />
            <button onClick={handleCreer} style={{ padding: "10px 20px", borderRadius: 10, border: "none", background: "#059669", color: "white", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Créer</button>
            <button onClick={() => setShowForm(false)} style={{ padding: "10px 20px", borderRadius: 10, border: "1.5px solid #E2E8F0", background: "white", color: "#64748B", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Annuler</button>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
        {classes.map((c, i) => (
          <div key={c.id} style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderLeft: `5px solid ${colors[i % colors.length]}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontSize: 20, fontWeight: 800, color: colors[i % colors.length] }}>{c.nom}</div>
                <div style={{ fontSize: 13, color: "#64748B", marginTop: 4 }}>{c.niveau} {c.serie ? `· Série ${c.serie}` : ""}</div>
                <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 2 }}>{c.annee_scolaire}</div>
              </div>
              <button onClick={() => onSupprimer("classe", c.id)} style={{ background: "#FEF2F2", border: "none", borderRadius: 8, padding: 8, cursor: "pointer", color: "#EF4444" }}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
        {classes.length === 0 && <p style={{ color: "#94A3B8", gridColumn: "1/-1", textAlign: "center" }}>Aucune classe créée.</p>}
      </div>
    </div>
  );
}

// ─── VUE ÉLÈVES ──────────────────────────────────────────────────────
function VueEleves({ eleves, classes, onAffecterClasse, onSupprimer }) {
  const [search, setSearch] = useState("");
  const [classeFilter, setClasseFilter] = useState("");

  const elevesFiltres = eleves.filter(e => {
    const nom = `${e.utilisateur?.prenom || ""} ${e.utilisateur?.nom || ""}`.toLowerCase();
    return nom.includes(search.toLowerCase()) &&
      (classeFilter === "" || e.classe === parseInt(classeFilter));
  });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0F172A" }}>Élèves ({eleves.length})</h3>
        <div style={{ display: "flex", gap: 10 }}>
          <input type="text" placeholder="🔍 Rechercher..." value={search} onChange={e => setSearch(e.target.value)} style={{ padding: "9px 14px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, width: 200 }} />
          <select value={classeFilter} onChange={e => setClasseFilter(e.target.value)} style={{ padding: "9px 14px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, background: "white" }}>
            <option value="">Toutes les classes</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
          </select>
        </div>
      </div>

      <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#F8FAFC" }}>
              {["Matricule", "Nom & Prénom", "Email", "Classe", "Action"].map(h => (
                <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0", textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {elevesFiltres.map((e, i) => (
              <tr key={e.id} style={{ background: i % 2 === 0 ? "white" : "#FAFAFA" }}>
                <td style={{ padding: "12px 14px", fontSize: 12, color: "#94A3B8", fontFamily: "monospace" }}>{e.matricule}</td>
                <td style={{ padding: "12px 14px", fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                  {e.utilisateur?.prenom} {e.utilisateur?.nom}
                </td>
                <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{e.utilisateur?.email}</td>
                <td style={{ padding: "12px 14px" }}>
                  <select
                    value={e.classe || ""}
                    onChange={ev => onAffecterClasse(e.id, ev.target.value)}
                    style={{ padding: "5px 10px", borderRadius: 8, border: "1.5px solid #E2E8F0", fontSize: 12, background: "white" }}
                  >
                    <option value="">-- Sans classe --</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
                  </select>
                </td>
                <td style={{ padding: "12px 14px" }}>
                  <button onClick={() => onSupprimer("eleve", e.id)} style={{ background: "#FEF2F2", border: "none", borderRadius: 8, padding: "6px 10px", cursor: "pointer", color: "#EF4444", display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600 }}>
                    <Trash2 size={14} /> Retirer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {elevesFiltres.length === 0 && <p style={{ color: "#94A3B8", textAlign: "center", padding: 20 }}>Aucun élève trouvé.</p>}
      </div>
    </div>
  );
}

// ─── VUE PROFESSEURS ─────────────────────────────────────────────────
function VueProfs({ profs, onSupprimer }) {
  const [search, setSearch] = useState("");
  const profsFiltres = profs.filter(p =>
    `${p.utilisateur?.prenom || ""} ${p.utilisateur?.nom || ""}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0F172A" }}>Professeurs ({profs.length})</h3>
        <input type="text" placeholder="🔍 Rechercher..." value={search} onChange={e => setSearch(e.target.value)} style={{ padding: "9px 14px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, width: 220 }} />
      </div>
      <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#F8FAFC" }}>
              {["Matricule", "Nom & Prénom", "Spécialité", "Email", "Statut", "Action"].map(h => (
                <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0", textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {profsFiltres.map((p, i) => (
              <tr key={p.id} style={{ background: i % 2 === 0 ? "white" : "#FAFAFA" }}>
                <td style={{ padding: "12px 14px", fontSize: 12, color: "#94A3B8", fontFamily: "monospace" }}>{p.matricule}</td>
                <td style={{ padding: "12px 14px", fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{p.utilisateur?.prenom} {p.utilisateur?.nom}</td>
                <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{p.specialite || "—"}</td>
                <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{p.utilisateur?.email}</td>
                <td style={{ padding: "12px 14px" }}>
                  <span style={{ background: "#D1FAE5", color: "#065F46", padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>Actif</span>
                </td>
                <td style={{ padding: "12px 14px" }}>
                  <button onClick={() => onSupprimer("professeur", p.id)} style={{ background: "#FEF2F2", border: "none", borderRadius: 8, padding: "6px 10px", cursor: "pointer", color: "#EF4444", display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600 }}>
                    <Trash2 size={14} /> Retirer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {profsFiltres.length === 0 && <p style={{ color: "#94A3B8", textAlign: "center", padding: 20 }}>Aucun professeur trouvé.</p>}
      </div>
    </div>
  );
}

// ─── VUE ÉPREUVES ────────────────────────────────────────────────────
function VueEpreuves({ epreuves, toutesEpreuves, onValider, onRejeter, motifs, setMotifs }) {
  const enAttente = epreuves.filter(e => e.statut === "en_attente");

  return (
    <div>
      <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 20 }}>
        <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>
          En attente <span style={{ marginLeft: 8, background: "#FEF3C7", color: "#D97706", fontSize: 12, padding: "2px 8px", borderRadius: 20 }}>{enAttente.length}</span>
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {enAttente.map(e => (
            <div key={e.id} style={{ background: "#FFFBEB", borderRadius: 12, padding: "14px 18px", border: "1px solid #FDE68A" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{e.titre}</div>
                  <div style={{ fontSize: 11, color: "#64748B", marginTop: 2 }}>{e.matiere_nom} · {e.classe_nom} · {e.annee} · par {e.professeur_nom}</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => onValider(e.id)} style={{ background: "#059669", color: "white", border: "none", padding: "7px 14px", borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>✅ Valider</button>
                  <button onClick={() => onRejeter(e.id)} style={{ background: "#EF4444", color: "white", border: "none", padding: "7px 14px", borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>❌ Rejeter</button>
                </div>
              </div>
              <input value={motifs[e.id] || ""} onChange={ev => setMotifs(prev => ({ ...prev, [e.id]: ev.target.value }))} placeholder="Motif de rejet obligatoire" style={{ width: "100%", padding: "7px 10px", borderRadius: 8, border: "1px solid #FDE68A", fontSize: 12, boxSizing: "border-box" }} />
            </div>
          ))}
          {enAttente.length === 0 && <p style={{ color: "#94A3B8", textAlign: "center" }}>Aucune épreuve en attente. ✅</p>}
        </div>
      </div>

      <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
        <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>
          Épreuves validées ({toutesEpreuves.filter(e => e.statut === "validee").length})
        </h3>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#F8FAFC" }}>
              {["Titre", "Matière", "Classe", "Professeur", "Année"].map(h => (
                <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0", textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {toutesEpreuves.filter(e => e.statut === "validee").map((e, i) => (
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
      </div>
    </div>
  );
}

// ─── VUE EMPLOI DU TEMPS ─────────────────────────────────────────────
function VueEmploi({ emplois, classes, onCreer, onSupprimer }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ jour: "lundi", heure_debut: "", heure_fin: "", salle: "", matiere: "", classe: "", professeur: "" });

  const jours = { lundi: "Lundi", mardi: "Mardi", mercredi: "Mercredi", jeudi: "Jeudi", vendredi: "Vendredi", samedi: "Samedi" };
  const colors = ["#DBEAFE", "#EDE9FE", "#D1FAE5", "#FEF3C7", "#FCE7F3", "#CFFAFE"];
  const borders = ["#2563EB", "#7C3AED", "#059669", "#D97706", "#EC4899", "#0891B2"];

  const handleCreer = async () => {
    if (!form.heure_debut || !form.heure_fin || !form.matiere || !form.classe || !form.professeur) {
      alert("Tous les champs sont obligatoires."); return;
    }
    const ok = await onCreer(form);
    if (ok) { setForm({ jour: "lundi", heure_debut: "", heure_fin: "", salle: "", matiere: "", classe: "", professeur: "" }); setShowForm(false); }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0F172A" }}>Emplois du Temps ({emplois.length} créneaux)</h3>
        <button onClick={() => setShowForm(!showForm)} style={{ padding: "10px 18px", borderRadius: 12, border: "none", background: "#2563EB", color: "white", fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
          <Plus size={16} /> Nouveau créneau
        </button>
      </div>

      {showForm && (
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 20 }}>
          <h4 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 700, color: "#0F172A" }}>Créer un créneau</h4>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6 }}>Jour</label>
              <select value={form.jour} onChange={e => setForm(p => ({ ...p, jour: e.target.value }))} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, background: "white" }}>
                {Object.entries(jours).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6 }}>Classe</label>
              <select value={form.classe} onChange={e => setForm(p => ({ ...p, classe: e.target.value }))} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, background: "white" }}>
                <option value="">-- Choisir --</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
              </select>
            </div>
            {[
              { key: "heure_debut", label: "Heure début", placeholder: "08:00" },
              { key: "heure_fin", label: "Heure fin", placeholder: "09:00" },
              { key: "salle", label: "Salle", placeholder: "Salle 12" },
              { key: "matiere", label: "ID Matière", placeholder: "1" },
              { key: "professeur", label: "ID Professeur", placeholder: "1" },
            ].map(f => (
              <div key={f.key}>
                <label style={{ fontSize: 12, fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6 }}>{f.label}</label>
                <input value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, boxSizing: "border-box" }} />
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <button onClick={handleCreer} style={{ padding: "10px 20px", borderRadius: 10, border: "none", background: "#059669", color: "white", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Créer</button>
            <button onClick={() => setShowForm(false)} style={{ padding: "10px 20px", borderRadius: 10, border: "1.5px solid #E2E8F0", background: "white", color: "#64748B", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Annuler</button>
          </div>
        </div>
      )}

      <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
        {emplois.length === 0 ? (
          <p style={{ color: "#94A3B8", textAlign: "center", padding: 20 }}>Aucun créneau créé.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#F8FAFC" }}>
                {["Jour", "Horaire", "Matière", "Classe", "Professeur", "Salle", "Action"].map(h => (
                  <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0", textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {emplois.map((e, i) => (
                <tr key={e.id} style={{ background: i % 2 === 0 ? "white" : "#FAFAFA" }}>
                  <td style={{ padding: "12px 14px", fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{jours[e.jour] || e.jour}</td>
                  <td style={{ padding: "12px 14px" }}>
                    <span style={{ background: colors[i % colors.length], border: `1px solid ${borders[i % borders.length]}`, borderRadius: 8, padding: "4px 10px", fontSize: 12, fontWeight: 700, color: borders[i % borders.length] }}>
                      {e.heure_debut} - {e.heure_fin}
                    </span>
                  </td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: "#374151" }}>{e.matiere_nom}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: "#374151" }}>{e.classe_nom}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: "#374151" }}>{e.professeur_nom}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: "#94A3B8" }}>{e.salle || "—"}</td>
                  <td style={{ padding: "12px 14px" }}>
                    <button onClick={() => onSupprimer("emploi", e.id)} style={{ background: "#FEF2F2", border: "none", borderRadius: 8, padding: "6px 10px", cursor: "pointer", color: "#EF4444", display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600 }}>
                      <Trash2 size={14} /> Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ─── VUE CODES ───────────────────────────────────────────────────────
function VueCodes({ codes, onGenerer }) {
  const [role, setRole] = useState("eleve");
  const [nombre, setNombre] = useState(1);
  const [nouveauxCodes, setNouveauxCodes] = useState([]);
  const [generating, setGenerating] = useState(false);

  const handleGenerer = async () => {
    setGenerating(true);
    const result = await onGenerer(role, nombre);
    if (result) setNouveauxCodes(result);
    setGenerating(false);
  };

  return (
    <div>
      <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 20 }}>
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
          <button onClick={handleGenerer} disabled={generating} style={{ padding: "11px 20px", borderRadius: 10, border: "none", background: generating ? "#94A3B8" : "#2563EB", color: "white", fontWeight: 700, fontSize: 13, cursor: generating ? "not-allowed" : "pointer" }}>
            {generating ? "Génération..." : "Générer"}
          </button>
        </div>

        {nouveauxCodes.length > 0 && (
          <div style={{ marginTop: 20, padding: 16, background: "#F0FDF4", borderRadius: 12, border: "1px solid #BBF7D0" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#059669", marginBottom: 10 }}>✅ {nouveauxCodes.length} code(s) généré(s) — cliquez pour copier :</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {nouveauxCodes.map((c, i) => (
                <div key={i} onClick={() => navigator.clipboard.writeText(c.code)} style={{ background: "white", border: "1px solid #BBF7D0", borderRadius: 8, padding: "8px 12px", fontSize: 12, fontFamily: "monospace", cursor: "pointer", color: "#065F46", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
                  <Copy size={12} /> {c.code}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
        <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Tous les codes ({codes.length})</h3>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#F8FAFC" }}>
              {["Code", "Rôle", "Statut", "Créé le", "Utilisé le"].map(h => (
                <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0", textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {codes.map((c, i) => (
              <tr key={c.id} style={{ background: i % 2 === 0 ? "white" : "#FAFAFA" }}>
                <td style={{ padding: "12px 14px", fontSize: 12, fontFamily: "monospace", color: "#0F172A", fontWeight: 600 }}>{c.code}</td>
                <td style={{ padding: "12px 14px" }}>
                  <span style={{ background: c.role === "eleve" ? "#EFF6FF" : c.role === "parent" ? "#F5F3FF" : "#ECFDF5", color: c.role === "eleve" ? "#2563EB" : c.role === "parent" ? "#7C3AED" : "#059669", padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{c.role}</span>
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
      </div>
    </div>
  );
}

// ─── VUE STATS ───────────────────────────────────────────────────────
function VueStats({ stats }) {
  if (!stats) return <p style={{ color: "#94A3B8", textAlign: "center" }}>Aucune donnée.</p>;
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
        {[
          { label: "Classes",          value: stats.nb_classes,                              color: "#2563EB" },
          { label: "Élèves",           value: stats.nb_eleves,                               color: "#7C3AED" },
          { label: "Professeurs",      value: stats.nb_professeurs,                          color: "#059669" },
          { label: "Parents",          value: stats.nb_parents,                              color: "#D97706" },
          { label: "Épreuves publiées",value: stats.nb_epreuves_validees,                    color: "#EF4444" },
          { label: "En attente",       value: stats.nb_epreuves_en_attente,                  color: "#F59E0B" },
          { label: "Codes générés",    value: stats.nb_codes_total,                          color: "#0891B2" },
          { label: "Codes utilisés",   value: stats.nb_codes_utilises,                       color: "#64748B" },
          { label: "Codes disponibles",value: stats.nb_codes_disponibles,                    color: "#059669" },
          { label: "Moy. générale",    value: `${stats.moyenne_generale_etablissement}/20`,  color: "#7C3AED" },
        ].map((s, i) => (
          <div key={i} style={{ background: "white", borderRadius: 16, padding: "20px 24px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderTop: `4px solid ${s.color}` }}>
            <div style={{ fontSize: 11, color: "#64748B", fontWeight: 600, textTransform: "uppercase" }}>{s.label}</div>
            <div style={{ fontSize: 30, fontWeight: 800, color: "#0F172A", marginTop: 4 }}>{s.value}</div>
          </div>
        ))}
      </div>
      {stats.repartition_epreuves_par_type && Object.keys(stats.repartition_epreuves_par_type).length > 0 && (
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
          <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Épreuves par type</h3>
          {Object.entries(stats.repartition_epreuves_par_type).map(([type, count], i) => {
            const colors = ["#2563EB", "#7C3AED", "#059669", "#D97706", "#EF4444"];
            const total = Object.values(stats.repartition_epreuves_par_type).reduce((s, v) => s + v, 0);
            const pct = Math.round((count / total) * 100);
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 12 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#374151", minWidth: 150 }}>{type}</span>
                <div style={{ flex: 1, height: 10, background: "#F1F5F9", borderRadius: 99 }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: colors[i % colors.length], borderRadius: 99 }} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: colors[i % colors.length], minWidth: 70, textAlign: "right" }}>{count} ({pct}%)</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


//VUE LIAISON PARENT_ELEVE
function VueLiaisonsParents({ liaisons, eleves, onLier, onSupprimer }) {
  const [parentId, setParentId] = useState("");
  const [eleveId, setEleveId] = useState("");
  const [showForm, setShowForm] = useState(false);

  const handleLier = async () => {
    if (!parentId || !eleveId) { alert("Veuillez renseigner l'ID du parent et sélectionner un élève."); return; }
    const ok = await onLier(parentId, eleveId);
    if (ok) { setParentId(""); setEleveId(""); setShowForm(false); }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0F172A" }}>
          Liaisons Parent-Élève ({liaisons.length})
        </h3>
        <button onClick={() => setShowForm(!showForm)} style={{ padding: "10px 18px", borderRadius: 12, border: "none", background: "#2563EB", color: "white", fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
          <Plus size={16} /> Nouvelle liaison
        </button>
      </div>

      {showForm && (
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 20 }}>
          <h4 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 700 }}>Lier un parent à un élève</h4>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6 }}>ID du Parent</label>
              <input
                type="number" value={parentId}
                onChange={e => setParentId(e.target.value)}
                placeholder="Ex: 3"
                style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, boxSizing: "border-box" }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6 }}>Élève</label>
              <select value={eleveId} onChange={e => setEleveId(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, background: "white" }}>
                <option value="">-- Sélectionner un élève --</option>
                {eleves.map(e => (
                  <option key={e.id} value={e.id}>{e.utilisateur?.prenom} {e.utilisateur?.nom}</option>
                ))}
              </select>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
              <button onClick={handleLier} style={{ padding: "10px 20px", borderRadius: 10, border: "none", background: "#059669", color: "white", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Lier</button>
              <button onClick={() => setShowForm(false)} style={{ padding: "10px 20px", borderRadius: 10, border: "1.5px solid #E2E8F0", background: "white", color: "#64748B", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Annuler</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#F8FAFC" }}>
              {["Parent ID", "Élève", "Date liaison", "Action"].map(h => (
                <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0", textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {liaisons.map((l, i) => (
              <tr key={l.id} style={{ background: i % 2 === 0 ? "white" : "#FAFAFA" }}>
                <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>Parent #{l.parent}</td>
                <td style={{ padding: "12px 14px", fontSize: 13, fontWeight: 600, color: "#0F172A" }}>Élève #{l.eleve}</td>
                <td style={{ padding: "12px 14px", fontSize: 13, color: "#94A3B8" }}>{l.date_liaison?.split("T")[0]}</td>
                <td style={{ padding: "12px 14px" }}>
                  <button onClick={() => onSupprimer(l.parent, l.eleve)} style={{ background: "#FEF2F2", border: "none", borderRadius: 8, padding: "6px 10px", cursor: "pointer", color: "#EF4444", display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600 }}>
                    <Trash2 size={14} /> Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {liaisons.length === 0 && <p style={{ color: "#94A3B8", textAlign: "center", padding: 20 }}>Aucune liaison créée.</p>}
      </div>
    </div>
  );
}


// ─── COMPOSANT PRINCIPAL ─────────────────────────────────────────────
export default function AdminDashboard() {
  const [active, setActive] = useState("accueil");
  const [collapsed, setCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [epreuvesAttente, setEpreuvesAttente] = useState([]);
  const [toutesEpreuves, setToutesEpreuves] = useState([]);
  const [eleves, setEleves] = useState([]);
  const [profs, setProfs] = useState([]);
  const [classes, setClasses] = useState([]);
  const [codes, setCodes] = useState([]);
  const [emplois, setEmplois] = useState([]);
  const [motifs, setMotifs] = useState({});
  const [liaisons, setLiaisons] = useState([]);

  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();

  const chargerDonnees = async () => {
    try {
      setLoading(true);
      const [rStats, rAttente, rToutes, rEleves, rProfs, rClasses, rCodes, rEmplois] = await Promise.all([
        administrationService.getStatistiques(),
        epreuvesService.getEpreuvesEnAttente(),
        epreuvesService.getEpreuves(),
        administrationService.getEleves(),
        administrationService.getProfesseurs(),
        administrationService.getClasses(),
        administrationService.getCodes(),
        suiviService.getEmploiDuTemps(),
      ]);
      setStats(rStats.data.statistiques);
      setEpreuvesAttente(rAttente.data);
      setToutesEpreuves(rToutes.data);
      setEleves(rEleves.data);
      setProfs(rProfs.data);
      setClasses(rClasses.data);
      setCodes(rCodes.data);
      setEmplois(rEmplois.data);
      const rLiaisons = await administrationService.getLiaisons();
setLiaisons(rLiaisons.data);
    } catch (err) {
      console.error("Erreur chargement admin", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { chargerDonnees(); }, []);

  const handleLogout = async () => {
    try { await authService.deconnexion(localStorage.getItem('refresh_token')); }
    catch (err) { console.error(err); }
    finally { deconnexion(); navigate('/connexion'); }
  };

  const handleValider = async (id) => {
    try {
      await epreuvesService.validerEpreuve(id, { action: "valider" });
      setEpreuvesAttente(prev => prev.filter(e => e.id !== id));
      setToutesEpreuves(prev => prev.map(e => e.id === id ? { ...e, statut: "validee" } : e));
    } catch (err) { alert("Erreur validation."); }
  };

  const handleRejeter = async (id) => {
    const m = motifs[id] || "";
    if (!m.trim()) { alert("Veuillez saisir un motif de rejet."); return; }
    try {
      await epreuvesService.validerEpreuve(id, { action: "rejeter", motif: m });
      setEpreuvesAttente(prev => prev.filter(e => e.id !== id));
      setMotifs(prev => { const n = { ...prev }; delete n[id]; return n; });
    } catch (err) { alert("Erreur rejet."); }
  };

  const handleCreerClasse = async (data) => {
    try {
      const r = await administrationService.creerClasse(data);
      setClasses(prev => [...prev, r.data.classe]);
      return true;
    } catch (err) { alert("Erreur création classe."); return false; }
  };

  const handleAffecterClasse = async (eleveId, classeId) => {
    try {
      await administrationService.modifierEleve(eleveId, { classe: classeId || null });
      setEleves(prev => prev.map(e => e.id === eleveId ? { ...e, classe: classeId ? parseInt(classeId) : null } : e));
    } catch (err) { alert("Erreur affectation classe."); }
  };

  const handleSupprimer = async (type, id) => {
    if (!confirm(`Supprimer cet élément ?`)) return;
    try {
      if (type === "classe") {
        await administrationService.supprimerClasse(id);
        setClasses(prev => prev.filter(c => c.id !== id));
      } else if (type === "eleve") {
        await administrationService.supprimerEleve(id);
        setEleves(prev => prev.filter(e => e.id !== id));
      } else if (type === "professeur") {
        await administrationService.supprimerProfesseur(id);
        setProfs(prev => prev.filter(p => p.id !== id));
      } else if (type === "emploi") {
        await suiviService.supprimerCreneau(id);
        setEmplois(prev => prev.filter(e => e.id !== id));
      }
    } catch (err) { alert("Erreur suppression."); }
  };

  const handleCreerEmploi = async (form) => {
    try {
      const r = await suiviService.creerCreneau(form);
      setEmplois(prev => [...prev, r.data.emploi]);
      return true;
    } catch (err) { alert("Erreur création créneau."); return false; }
  };

  const handleGenererCodes = async (role, nombre) => {
    try {
      const r = await administrationService.genererCodes({ role, nombre });
      const rCodes = await administrationService.getCodes();
      setCodes(rCodes.data);
      return r.data.codes;
    } catch (err) { alert("Erreur génération codes."); return null; }
  };

  const handleLierParent = async (parentId, eleveId) => {
  try {
    const r = await administrationService.lierParentEnfant({ parent: parentId, eleve: eleveId });
    setLiaisons(prev => [...prev, r.data]);
    return true;
  } catch (err) { alert("Erreur liaison."); return false; }
};

const handleSupprimerLiaison = async (parentId, eleveId) => {
  if (!confirm("Supprimer cette liaison ?")) return;
  try {
    await administrationService.supprimerLiaison({ parent_id: parentId, eleve_id: eleveId });
    setLiaisons(prev => prev.filter(l => !(l.parent === parseInt(parentId) && l.eleve === parseInt(eleveId))));
  } catch (err) { alert("Erreur suppression liaison."); }
};

  const titles = {
    accueil: "Tableau de bord", classes: "Classes", eleves: "Élèves",
    profs: "Professeurs", epreuves: "Épreuves", emploi: "Emploi du temps",
    codes: "Codes d'accès", stats: "Statistiques"
  };

  return (
    <div style={{ display: "flex", background: "#F8FAFC", minHeight: "100vh", fontFamily: "'Segoe UI', sans-serif" }}>
      <Sidebar active={active} setActive={setActive} collapsed={collapsed} setCollapsed={setCollapsed} onLogout={handleLogout} />
      <main style={{ flex: 1, marginLeft: collapsed ? 68 : 230, padding: "32px 40px", transition: "margin-left 0.25s ease" }}>

        {/* Topbar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#0F172A" }}>{titles[active]}</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#3B82F6,#1D4ED8)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 14, fontWeight: 700 }}>
              {utilisateur?.prenom?.[0]}{utilisateur?.nom?.[0]}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{utilisateur?.prenom} {utilisateur?.nom}</div>
              <div style={{ fontSize: 11, color: "#94A3B8" }}>Administrateur</div>
            </div>
          </div>
        </div>

        {loading ? (
          <div style={{ background: "white", padding: 40, borderRadius: 16, textAlign: "center", color: "#64748B" }}>🔄 Chargement...</div>
        ) : (
          <>
            {active === "accueil"  && <VueAccueil stats={stats} epreuves={epreuvesAttente} onValider={handleValider} onRejeter={handleRejeter} motifs={motifs} setMotifs={setMotifs} setActive={setActive} />}
            {active === "classes"  && <VueClasses classes={classes} onCreer={handleCreerClasse} onSupprimer={handleSupprimer} />}
            {active === "eleves"   && <VueEleves eleves={eleves} classes={classes} onAffecterClasse={handleAffecterClasse} onSupprimer={handleSupprimer} />}
            {active === "profs"    && <VueProfs profs={profs} onSupprimer={handleSupprimer} />}
            {active === "epreuves" && <VueEpreuves epreuves={epreuvesAttente} toutesEpreuves={toutesEpreuves} onValider={handleValider} onRejeter={handleRejeter} motifs={motifs} setMotifs={setMotifs} />}
            {active === "emploi"   && <VueEmploi emplois={emplois} classes={classes} onCreer={handleCreerEmploi} onSupprimer={handleSupprimer} />}
            {active === "codes"    && <VueCodes codes={codes} onGenerer={handleGenererCodes} />}
            {active === "stats"    && <VueStats stats={stats} />}
            {active === "parents" && ( <VueLiaisonsParents liaisons={liaisons} eleves={eleves} onLier={handleLierParent} onSupprimer={handleSupprimerLiaison} />)}
          </>
        )}
      </main>
    </div>
  );
}
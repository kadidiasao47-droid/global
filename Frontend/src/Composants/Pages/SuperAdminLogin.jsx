import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { authService } from "../../api/api";
import { BookMarked, Lock, Mail } from "lucide-react";

export default function SuperAdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { connexion } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) { setError("Tous les champs sont obligatoires."); return; }
    setError(""); setLoading(true);
    try {
      const r = await authService.connexion({ email, mot_de_passe: password });
      const data = r.data;
      if (data.role !== "superadmin") {
        setError("Accès refusé. Cette interface est réservée au super administrateur.");
        setLoading(false); return;
      }
      connexion(data);
      navigate("/superadmin/dashboard");
    } catch (err) {
      setError(err.response?.data?.erreur || "Identifiants incorrects.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Segoe UI', sans-serif" }}>
      <div style={{ background: "white", borderRadius: 20, padding: "48px 40px", width: "100%", maxWidth: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: "linear-gradient(135deg,#F59E0B,#D97706)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
            <BookMarked size={30} color="white" />
          </div>
          <h1 style={{ margin: "0 0 4px", fontSize: 24, fontWeight: 800, color: "#0F172A" }}>EduConnect</h1>
          <p style={{ margin: 0, fontSize: 13, color: "#64748B", fontWeight: 500 }}>Interface Super Administrateur</p>
        </div>

        {error && (
          <div style={{ padding: "12px 16px", background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 10, color: "#991B1B", fontSize: 13, marginBottom: 20, textAlign: "center" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 13, fontWeight: 700, color: "#374151", display: "block", marginBottom: 8 }}>Adresse email</label>
            <div style={{ position: "relative" }}>
              <Mail size={16} color="#94A3B8" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }} />
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="admin@educonnect.com"
                style={{ width: "100%", padding: "12px 14px 12px 40px", border: "1.5px solid #E2E8F0", borderRadius: 10, fontSize: 14, outline: "none", boxSizing: "border-box" }}
                onFocus={e => e.target.style.borderColor = "#F59E0B"}
                onBlur={e => e.target.style.borderColor = "#E2E8F0"}
              />
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 13, fontWeight: 700, color: "#374151", display: "block", marginBottom: 8 }}>Mot de passe</label>
            <div style={{ position: "relative" }}>
              <Lock size={16} color="#94A3B8" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }} />
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{ width: "100%", padding: "12px 14px 12px 40px", border: "1.5px solid #E2E8F0", borderRadius: 10, fontSize: 14, outline: "none", boxSizing: "border-box" }}
                onFocus={e => e.target.style.borderColor = "#F59E0B"}
                onBlur={e => e.target.style.borderColor = "#E2E8F0"}
              />
            </div>
          </div>

          <button type="submit" disabled={loading} style={{
            width: "100%", padding: "14px", borderRadius: 12, border: "none",
            background: loading ? "#94A3B8" : "linear-gradient(135deg,#F59E0B,#D97706)",
            color: "white", fontWeight: 700, fontSize: 15, cursor: loading ? "not-allowed" : "pointer",
            boxShadow: "0 4px 16px rgba(245,158,11,0.3)"
          }}>
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <div style={{ marginTop: 20, padding: "12px 16px", background: "#FFFBEB", borderRadius: 10, border: "1px solid #FDE68A" }}>
          <p style={{ margin: 0, fontSize: 12, color: "#92400E", textAlign: "center" }}>
            🔒 Accès restreint — Super Administrateurs uniquement
          </p>
        </div>
      </div>
    </div>
  );
}
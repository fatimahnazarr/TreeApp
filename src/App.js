import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { auth, googleProvider } from "./firebase";
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import Dashboard from "./Dashboard";
import TreeView from "./TreeView";
import LanguageSwitch from "./LanguageSwitch";
import { useLanguage } from "./LanguageContext";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // language helper
  const { t } = useLanguage();

  // language context is provided at top level in index (via LanguageProvider)

  // Check if user is logged in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Error signing in:", error);
      alert(t("failedSignIn"));
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "var(--bg-gradient)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--text-color)",
          fontSize: "24px",
        }}
      >
        {t("loading")}
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Landing/Sign In Page */}
        <Route
          path="/"
          element={
            user ? (
              <Dashboard user={user} onSignOut={handleSignOut} />
            ) : (
              <div
                style={{
                  minHeight: "100vh",
                  background: "var(--bg-gradient)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "column",
                  gap: "30px",
                  padding: "20px",
                }}
              >
                <h1
                  style={{
                    fontSize: "3em",
                    margin: 0,
                    textAlign: "center",
                    color: "var(--text-color)",
                  }}
                >
                  🎄 {t("appTitle")} 🎄
                </h1>
                <p
                  style={{
                    fontSize: "1.2em",
                    opacity: 0.8,
                    textAlign: "center",
                    color: "var(--text-color)",
                    maxWidth: "600px",
                  }}
                >
                  {t("landingDescription")}
                </p>

                <div
                  style={{ display: "flex", gap: "12px", alignItems: "center" }}
                >
                  <button
                    onClick={handleGoogleSignIn}
                    style={{
                      padding: "15px 40px",
                      fontSize: "18px",
                      background: "var(--text-color)",
                      color: "var(--text-dark)",
                      border: "none",
                      borderRadius: "50px",
                      cursor: "pointer",
                      fontWeight: "bold",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      boxShadow: "var(--box-shadow-light)",
                      transition: "transform 0.2s",
                    }}
                    onMouseOver={(e) =>
                      (e.currentTarget.style.transform = "scale(1.05)")
                    }
                    onMouseOut={(e) =>
                      (e.currentTarget.style.transform = "scale(1)")
                    }
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24">
                      <path
                        fill="var(--google-blue)"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="var(--google-green)"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="var(--google-yellow)"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="var(--google-red)"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    {t("signIn")}
                  </button>

                  <LanguageSwitch />
                </div>
              </div>
            )
          }
        />

        {/* Tree View Page */}
        <Route path="/tree/:treeId" element={<TreeView user={user} />} />

        {/* Catch all - redirect to home */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;

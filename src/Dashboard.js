import React, { useState, useEffect } from "react";
import { db } from "./firebase";
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { useNavigate, useLocation } from "react-router-dom";
import LanguageSwitch from "./LanguageSwitch";
import { useLanguage } from "./LanguageContext";

function Dashboard({ user, onSignOut }) {
  const [trees, setTrees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [treeName, setTreeName] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("openCreate")) {
      setShowCreateModal(true);
      // remove the query param so it doesn't re-open on refresh/back
      navigate(location.pathname, { replace: true });
    }
  }, [location.search, navigate, location.pathname]);

  // Load user's trees
  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, "trees"), where("ownerId", "==", user.uid));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loadedTrees = [];
      snapshot.forEach((doc) => {
        loadedTrees.push({ id: doc.id, ...doc.data() });
      });
      setTrees(loadedTrees);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleCreateTree = async () => {
    if (!treeName.trim()) {
      alert(t("pleaseEnterTreeName"));
      return;
    }

    try {
      const newTree = await addDoc(collection(db, "trees"), {
        name: treeName,
        ownerId: user.uid,
        ownerName: user.displayName,
        ownerPhoto: user.photoURL,
        createdAt: serverTimestamp(),
      });

      setTreeName("");
      setShowCreateModal(false);
      navigate(`/tree/${newTree.id}`);
    } catch (error) {
      console.error("Error creating tree:", error);
      alert(t("failedCreateTree"));
    }
  };

  const copyShareLink = (treeId) => {
    const link = `${window.location.origin}/tree/${treeId}`;
    navigator.clipboard.writeText(link);
    alert(t("linkCopied"));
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
        }}
      >
        <div style={{ fontSize: "24px" }}>{t("loadingTrees")}</div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg-gradient)",
        color: "var(--text-color)",
        padding: "20px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "40px",
            flexWrap: "wrap",
            gap: "15px",
          }}
        >
          <h1 style={{ margin: 0, fontSize: "2.5em" }}>🎄 {t("myTrees")}</h1>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "15px",
              background: "var(--card-bg)",
              padding: "10px 20px",
              borderRadius: "50px",
            }}
          >
            {user.photoURL && (
              <img
                src={user.photoURL}
                alt="Profile"
                style={{ width: "40px", height: "40px", borderRadius: "50%" }}
              />
            )}
            <span>{user.displayName}</span>
            <LanguageSwitch />
            <button
              onClick={onSignOut}
              aria-label={t("signOut")}
              title={t("signOut")}
              style={{
                padding: "8px",
                background: "var(--danger)",
                color: "var(--text-color)",
                border: "none",
                borderRadius: "50%",
                cursor: "pointer",
                width: "40px",
                height: "40px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              onMouseOver={(e) =>
                (e.currentTarget.style.transform = "scale(1.05)")
              }
              onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Create New Tree Button */}
        <button
          onClick={() => setShowCreateModal(true)}
          style={{
            padding: "15px 30px",
            fontSize: "18px",
            background: "var(--button-muted)",
            color: "var(--text-muted)",
            border: "1px solid rgba(255,255,255,0.04)",
            borderRadius: "10px",
            cursor: "pointer",
            fontWeight: "bold",
            marginBottom: "30px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            transition: "background 0.15s, transform 0.08s",
          }}
          onMouseOver={(e) =>
            (e.currentTarget.style.background = "var(--button-muted-hover)")
          }
          onMouseOut={(e) =>
            (e.currentTarget.style.background = "var(--button-muted)")
          }
        >
          <span style={{ fontSize: "24px" }}>+</span> {t("createNewTree")}
        </button>

        {/* Trees Grid */}
        {trees.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "60px 20px",
              background: "var(--card-bg-quiet)",
              borderRadius: "20px",
            }}
          >
            <div style={{ fontSize: "60px", marginBottom: "20px" }}>🎄</div>
            <h2>{t("noTreesYet")}</h2>
            <p style={{ opacity: 0.7 }}>{t("createFirstTree")}</p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
              gap: "20px",
            }}
          >
            {trees.map((tree) => (
              <div
                key={tree.id}
                style={{
                  background: "var(--card-bg)",
                  borderRadius: "15px",
                  padding: "20px",
                  cursor: "pointer",
                  transition: "transform 0.2s",
                  border: "2px solid transparent",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = "scale(1.02)";
                  e.currentTarget.style.borderColor =
                    "var(--card-hover-border)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                  e.currentTarget.style.borderColor = "transparent";
                }}
              >
                <div
                  onClick={() => navigate(`/tree/${tree.id}`)}
                  style={{ marginBottom: "15px" }}
                >
                  <h3 style={{ margin: "0 0 10px 0", fontSize: "24px" }}>
                    🎄 {tree.name}
                  </h3>
                  <p style={{ opacity: 0.7, fontSize: "14px", margin: 0 }}>
                    Created{" "}
                    {tree.createdAt?.toDate?.()?.toLocaleDateString() ||
                      "recently"}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    copyShareLink(tree.id);
                  }}
                  style={{
                    width: "100%",
                    padding: "10px",
                    background: "var(--primary-blue)",
                    color: "var(--text-color)",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "bold",
                  }}
                >
                  📋 {t("copyShareLink")}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Create Tree Modal */}
        {showCreateModal && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(0,0,0,0.8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1000,
            }}
          >
            <div
              style={{
                background: "var(--panel-bg)",
                padding: "30px",
                borderRadius: "20px",
                width: "min(90%, 500px)",
                maxWidth: "500px",
                minWidth: "280px",
                boxSizing: "border-box",
                border: "2px solid var(--accent-gold)",
              }}
            >
              <h2 style={{ marginTop: 0 }}>Create a New Tree</h2>
              <input
                type="text"
                value={treeName}
                onChange={(e) => setTreeName(e.target.value)}
                placeholder="e.g., Christmas 2025, Birthday Wishes, Team Celebration"
                style={{
                  width: "100%",
                  padding: "15px",
                  fontSize: "16px",
                  borderRadius: "10px",
                  border: "2px solid var(--input-border)",
                  background: "var(--input-bg)",
                  color: "var(--text-color)",
                  fontFamily: "Arial, sans-serif",
                  boxSizing: "border-box",
                  maxWidth: "100%",
                }}
                autoFocus
                onKeyPress={(e) => {
                  if (e.key === "Enter") handleCreateTree();
                }}
              />
              <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
                <button
                  onClick={handleCreateTree}
                  style={{
                    flex: 1,
                    padding: "15px",
                    fontSize: "16px",
                    background: "var(--button-muted)",
                    color: "var(--text-muted)",
                    border: "1px solid rgba(255,255,255,0.04)",
                    borderRadius: "10px",
                    cursor: "pointer",
                    fontWeight: "bold",
                    transition: "background 0.15s, transform 0.08s",
                  }}
                  onMouseOver={(e) =>
                    (e.currentTarget.style.background =
                      "var(--button-muted-hover)")
                  }
                  onMouseOut={(e) =>
                    (e.currentTarget.style.background = "var(--button-muted)")
                  }
                >
                  {t("createNewTree")}
                </button>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setTreeName("");
                  }}
                  style={{
                    flex: 1,
                    padding: "15px",
                    fontSize: "16px",
                    background: "transparent",
                    color: "var(--text-muted)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: "10px",
                    cursor: "pointer",
                    transition:
                      "background 0.12s, color 0.12s, transform 0.08s",
                  }}
                  onMouseOver={(e) =>
                    (e.currentTarget.style.background =
                      "rgba(255,255,255,0.02)")
                  }
                  onMouseOut={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  {t("cancel")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;

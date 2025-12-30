import React, { useState, useEffect } from "react";
import { db, auth, googleProvider } from "./firebase";
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  orderBy,
  serverTimestamp,
  doc,
  getDoc,
} from "firebase/firestore";
import { signInWithPopup } from "firebase/auth";
import { useParams, useNavigate } from "react-router-dom";
import LanguageSwitch from "./LanguageSwitch";
import { useLanguage } from "./LanguageContext";

function TreeView({ user }) {
  const { treeId } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [tree, setTree] = useState(null);
  const [decorations, setDecorations] = useState([]);
  const [selectedOrnament, setSelectedOrnament] = useState(null);
  const [showMessageInput, setShowMessageInput] = useState(false);
  const [currentMessage, setCurrentMessage] = useState("");
  const [currentPosition, setCurrentPosition] = useState(null);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [loading, setLoading] = useState(true);

  const ornamentTypes = [
    { id: "star", emoji: "⭐", name: "Star", color: "var(--color-star)" },
    {
      id: "bauble",
      emoji: "🔴",
      name: "Red Bauble",
      color: "var(--color-red)",
    },
    {
      id: "blue-bauble",
      emoji: "🔵",
      name: "Blue Bauble",
      color: "var(--color-blue)",
    },
    { id: "heart", emoji: "❤️", name: "Heart", color: "var(--color-pink)" },
    { id: "gift", emoji: "🎁", name: "Gift", color: "var(--color-gift)" },
    {
      id: "snowflake",
      emoji: "❄️",
      name: "Snowflake",
      color: "var(--color-snow)",
    },
    { id: "bell", emoji: "🔔", name: "Bell", color: "var(--color-star)" },
    { id: "candy", emoji: "🍬", name: "Candy", color: "var(--color-candy)" },
  ];

  const isOwner = user && tree && user.uid === tree.ownerId;

  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Error signing in:", error);
      alert(t("failedSignIn"));
    }
  };

  useEffect(() => {
    const loadTree = async () => {
      try {
        const treeDoc = await getDoc(doc(db, "trees", treeId));
        if (treeDoc.exists()) {
          setTree({ id: treeDoc.id, ...treeDoc.data() });
        } else {
          alert(t("treeNotFound"));
          navigate("/");
        }
        setLoading(false);
      } catch (error) {
        console.error("Error loading tree:", error);
        setLoading(false);
      }
    };

    loadTree();
  }, [treeId, navigate, t]);

  useEffect(() => {
    const q = query(
      collection(db, "decorations"),
      where("treeId", "==", treeId),
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loadedDecorations = [];
      snapshot.forEach((doc) => {
        loadedDecorations.push({ id: doc.id, ...doc.data() });
      });
      setDecorations(loadedDecorations);
    });

    return () => unsubscribe();
  }, [treeId]);

  const handleTreeClick = (e) => {
    if (!user) {
      alert(t("pleaseSignInToDecorate"));
      return;
    }

    if (!selectedOrnament) {
      alert(t("pleaseSelectOrnament"));
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const treeTop = 10;
    const treeBottom = 85;
    const treeWidth = 60;

    if (y < treeTop || y > treeBottom) return;

    const relativeY = (y - treeTop) / (treeBottom - treeTop);
    const maxOffset = (treeWidth / 2) * relativeY;
    const centerX = 50;

    if (Math.abs(x - centerX) > maxOffset) return;

    setCurrentPosition({ x, y });
    setShowMessageInput(true);
  };

  const handleAddDecoration = async () => {
    if (!currentMessage.trim()) {
      alert(t("pleaseWriteMessage"));
      return;
    }

    try {
      await addDoc(collection(db, "decorations"), {
        treeId: treeId,
        type: selectedOrnament,
        position: currentPosition,
        message: currentMessage,
        author: isAnonymous ? "Anonymous" : user.displayName || "Anonymous",
        authorPhoto: isAnonymous ? null : user.photoURL,
        userId: user.uid,
        isAnonymous: isAnonymous,
        createdAt: serverTimestamp(),
      });

      setCurrentMessage("");
      setShowMessageInput(false);
      setSelectedOrnament(null);
      setIsAnonymous(false);
    } catch (error) {
      console.error("Error adding decoration:", error);
      alert(t("failedAddDecoration"));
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

  if (!tree) {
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
        {t("treeNotFound")}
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
            marginBottom: "10px",
            flexWrap: "wrap",
            gap: "15px",
          }}
        >
          <div>
            {user && isOwner && (
              <button
                onClick={() => navigate("/")}
                style={{
                  padding: "8px 15px",
                  background: "var(--card-bg)",
                  color: "var(--text-color)",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  marginBottom: "10px",
                }}
              >
                {t("backToDashboard")}
              </button>
            )}
            <h1 style={{ margin: 0, fontSize: "2.5em" }}>🎄 {tree.name}</h1>
            <p style={{ opacity: 0.7, margin: "5px 0 0 0" }}>
              {t("by")} {tree.ownerName}
            </p>
          </div>
          {user ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                background: "var(--card-bg)",
                padding: "10px 20px",
                borderRadius: "50px",
              }}
            >
              {user.photoURL && (
                <img
                  src={user.photoURL}
                  alt="Profile"
                  style={{ width: "30px", height: "30px", borderRadius: "50%" }}
                />
              )}
              <span style={{ fontSize: "14px" }}>{user.displayName}</span>

              <button
                onClick={() => navigate("/?openCreate=1")}
                style={{
                  padding: "8px 12px",
                  fontSize: "14px",
                  background: "var(--button-muted)",
                  color: "var(--text-muted)",
                  border: "1px solid rgba(255,255,255,0.04)",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
                onMouseOver={(e) =>
                  (e.currentTarget.style.background =
                    "var(--button-muted-hover)")
                }
                onMouseOut={(e) =>
                  (e.currentTarget.style.background = "var(--button-muted)")
                }
              >
                {t("createYourTree")}
              </button>

              <LanguageSwitch />
            </div>
          ) : (
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <button
                onClick={handleGoogleSignIn}
                style={{
                  padding: "12px 30px",
                  fontSize: "16px",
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
                <svg width="18" height="18" viewBox="0 0 24 24">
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
                {t("signInToDecorate")}
              </button>

              <button
                onClick={() => navigate("/?openCreate=1")}
                style={{
                  padding: "8px 12px",
                  fontSize: "14px",
                  background: "transparent",
                  color: "var(--text-color)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
                onMouseOver={(e) =>
                  (e.currentTarget.style.background = "rgba(255,255,255,0.02)")
                }
                onMouseOut={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
              >
                {t("createYourTree")}
              </button>

              <LanguageSwitch />
            </div>
          )}
        </div>

        <p style={{ textAlign: "center", marginBottom: "30px", opacity: 0.8 }}>
          {user ? t("chooseOrnament") : t("signInToDecorate")}
        </p>

        {/* Ornament Selection */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "15px",
            marginBottom: "30px",
            flexWrap: "wrap",
          }}
        >
          {ornamentTypes.map((ornament) => (
            <button
              key={ornament.id}
              onClick={() => setSelectedOrnament(ornament)}
              disabled={!user}
              style={{
                padding: "15px 20px",
                fontSize: "24px",
                border:
                  selectedOrnament?.id === ornament.id
                    ? "3px solid var(--accent-gold)"
                    : "2px solid var(--input-border)",
                borderRadius: "10px",
                background:
                  selectedOrnament?.id === ornament.id
                    ? "var(--selected-bg)"
                    : "var(--panel-bg)",
                color: "var(--text-color)",
                cursor: user ? "pointer" : "not-allowed",
                transition: "all 0.3s",
                transform:
                  selectedOrnament?.id === ornament.id
                    ? "scale(1.1)"
                    : "scale(1)",
                opacity: user ? 1 : 0.5,
              }}
            >
              {ornament.emoji}
            </button>
          ))}
        </div>

        {/* Tree Container */}
        <div
          style={{
            display: "flex",
            gap: "40px",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          {/* Tree SVG */}
          <div style={{ position: "relative" }}>
            <svg
              width="400"
              height="500"
              style={{
                cursor: selectedOrnament && user ? "crosshair" : "default",
                background: "var(--card-bg-quiet)",
                borderRadius: "20px",
              }}
              onClick={handleTreeClick}
            >
              <rect
                x="175"
                y="425"
                width="50"
                height="60"
                fill="var(--trunk)"
              />
              <polygon points="200,50 120,180 280,180" fill="var(--leaf1)" />
              <polygon points="200,140 110,270 290,270" fill="var(--leaf2)" />
              <polygon points="200,230 100,400 300,400" fill="var(--leaf3)" />
              <text x="185" y="45" fontSize="30">
                ⭐
              </text>

              {decorations.map((decoration) => {
                const ornament = ornamentTypes.find(
                  (o) => o.id === decoration.type.id
                );
                return (
                  <g key={decoration.id}>
                    <text
                      x={`${decoration.position.x}%`}
                      y={`${decoration.position.y}%`}
                      fontSize="28"
                      style={{ cursor: "pointer" }}
                      title={
                        isOwner
                          ? decoration.message
                          : `${decoration.author}'s decoration`
                      }
                    >
                      {ornament?.emoji || "⭐"}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Messages Panel - Only visible to owner */}
          {isOwner && (
            <div
              style={{
                background: "var(--card-bg)",
                borderRadius: "20px",
                padding: "20px",
                width: "350px",
                maxHeight: "500px",
                overflowY: "auto",
              }}
            >
              <h2 style={{ marginTop: 0, marginBottom: "20px" }}>
                {t("decorationLabel")} ({decorations.length})
                <span
                  style={{
                    fontSize: "14px",
                    opacity: 0.7,
                    display: "block",
                    fontWeight: "normal",
                    marginTop: "5px",
                  }}
                >
                  {t("messagesOnlyYou")}
                </span>
              </h2>
              {decorations.length === 0 ? (
                <p style={{ opacity: 0.6, textAlign: "center" }}>
                  {t("noDecorationsYet")}
                </p>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "15px",
                  }}
                >
                  {decorations.map((decoration) => {
                    const ornament = ornamentTypes.find(
                      (o) => o.id === decoration.type.id
                    );
                    return (
                      <div
                        key={decoration.id}
                        style={{
                          background: "var(--card-bg)",
                          padding: "15px",
                          borderRadius: "10px",
                          borderLeft: `4px solid ${
                            ornament?.color || "var(--accent-gold)"
                          }`,
                        }}
                      >
                        <div style={{ fontSize: "24px", marginBottom: "8px" }}>
                          {ornament?.emoji || "⭐"}
                        </div>
                        <p style={{ margin: "0 0 8px 0" }}>
                          {decoration.message}
                        </p>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            opacity: 0.8,
                          }}
                        >
                          {decoration.authorPhoto &&
                            !decoration.isAnonymous && (
                              <img
                                src={decoration.authorPhoto}
                                alt=""
                                style={{
                                  width: "20px",
                                  height: "20px",
                                  borderRadius: "50%",
                                }}
                              />
                            )}
                          <small>- {decoration.author}</small>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* For non-owners, show decoration count */}
          {!isOwner && (
            <div
              style={{
                background: "var(--card-bg)",
                borderRadius: "20px",
                padding: "20px",
                width: "350px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: "60px", marginBottom: "20px" }}>🎁</div>
              <h2 style={{ margin: "0 0 10px 0" }}>
                {decorations.length} {t("decorationsCount")}
              </h2>
              <p style={{ opacity: 0.7, margin: 0 }}>
                {t("messagesOnlyYou")} {tree.ownerName}
              </p>
            </div>
          )}
        </div>

        {/* Message Input Modal */}
        {showMessageInput && (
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
                width: "90%",
                maxWidth: "500px",
                border: "2px solid var(--accent-gold)",
              }}
            >
              <h2 style={{ marginTop: 0 }}>
                {t("writeMessageTo")} {tree.ownerName}
              </h2>
              <textarea
                value={currentMessage}
                onChange={(e) => setCurrentMessage(e.target.value)}
                placeholder={t("messagePlaceholder")}
                style={{
                  width: "100%",
                  minHeight: "100px",
                  padding: "15px",
                  fontSize: "16px",
                  borderRadius: "10px",
                  border: "2px solid var(--input-border)",
                  background: "var(--input-bg)",
                  color: "var(--text-color)",
                  resize: "vertical",
                  fontFamily: "Arial, sans-serif",
                  marginBottom: "15px",
                }}
                autoFocus
              />

              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  cursor: "pointer",
                  padding: "10px",
                  background: "var(--card-bg-quiet)",
                  borderRadius: "8px",
                  marginBottom: "20px",
                }}
              >
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  style={{ width: "18px", height: "18px", cursor: "pointer" }}
                />
                <span>{t("sendAnonymously")}</span>
              </label>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  onClick={handleAddDecoration}
                  style={{
                    flex: 1,
                    padding: "15px",
                    fontSize: "16px",
                    background: "var(--accent-green)",
                    color: "var(--text-color)",
                    border: "none",
                    borderRadius: "10px",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  {t("addToTree")}
                </button>
                <button
                  onClick={() => {
                    setShowMessageInput(false);
                    setCurrentMessage("");
                    setIsAnonymous(false);
                  }}
                  style={{
                    flex: 1,
                    padding: "15px",
                    fontSize: "16px",
                    background: "var(--muted)",
                    color: "var(--text-color)",
                    border: "none",
                    borderRadius: "10px",
                    cursor: "pointer",
                  }}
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

export default TreeView;

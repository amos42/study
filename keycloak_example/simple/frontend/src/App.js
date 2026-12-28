import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useKeycloak } from "@react-keycloak/web";

function App() {
    const { keycloak, initialized } = useKeycloak();
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [roles, setRoles] = useState([]);
    const [profile, setProfile] = useState({});

    const fetchData = useCallback(async () => {
        if (!keycloak?.authenticated || !keycloak?.token) return;

        setLoading(true);
        setError(null);
        try {
            // 만료 30초 전이면 토큰 갱신
            await keycloak.updateToken(30);

            const headers = {
                Authorization: `Bearer ${keycloak.token}`,
            };

            const [profileRes, appsRes] = await Promise.allSettled([
                axios.get(`http://localhost:8000/users/${keycloak.subject}`, { headers }),
                axios.get("http://localhost:8000/apps", { headers }),
            ]);

            if (profileRes.status === "fulfilled") {
                setProfile(profileRes.value.data || {});
            } else {
                console.error("Profile fetch error:", profileRes.reason);
            }

            if (appsRes.status === "fulfilled") {
                const appsData = appsRes.value.data;
                setClients(Array.isArray(appsData) ? appsData : []);
            } else {
                console.error("Apps fetch error:", appsRes.reason);
            }
        } catch (err) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, [keycloak]);

    useEffect(() => {
        if (initialized && keycloak?.authenticated) {
            const realmRoles = keycloak.realmAccess?.roles || [];
            setRoles(realmRoles);
            fetchData();
        }
    }, [initialized, keycloak?.authenticated, keycloak?.realmAccess?.roles, fetchData]);

    // 속성 값 안전 출력 헬퍼 (Keycloak 속성은 배열 또는 문자열일 수 있음)
    const formatAttr = (val) => {
        if (!val) return "-";
        if (Array.isArray(val)) return val.join(", ");
        return String(val);
    };

    if (!initialized) {
        return <div style={{ padding: "20px" }}>Keycloak 초기화 중...</div>;
    }

    if (!keycloak?.authenticated) {
        return (
            <div style={{ padding: "20px" }}>
                <h2>인증되지 않음</h2>
                <p>서비스를 이용하려면 로그인이 필요합니다.</p>
                <button
                    onClick={() => keycloak.login()}
                    style={{ padding: "8px 16px", cursor: "pointer" }}
                >
                    로그인
                </button>
            </div>
        );
    }

    const userName =
        keycloak?.idTokenParsed?.name ||
        keycloak?.idTokenParsed?.preferred_username ||
        keycloak?.tokenParsed?.preferred_username ||
        "-";

    return (
        <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h1>Keycloak &amp; Backend API 연동 예제</h1>
                <div>
                    <button
                        onClick={fetchData}
                        disabled={loading}
                        style={{ padding: "8px 12px", marginRight: "8px", cursor: "pointer" }}
                    >
                        {loading ? "조회 중..." : "새로고침"}
                    </button>
                    <button
                        onClick={() => keycloak.logout()}
                        style={{ padding: "8px 12px", cursor: "pointer" }}
                    >
                        로그아웃
                    </button>
                </div>
            </div>

            {error && (
                <div style={{ color: "red", marginTop: "10px", padding: "10px", background: "#ffe6e6" }}>
                    API 호출 오류: {error.message}
                </div>
            )}

            <h2>User Info</h2>
            <ul>
                <li>name: {userName}</li>
                <li>id: {keycloak?.subject || "-"}</li>
                <li>roles: {roles.length > 0 ? roles.join(", ") : "-"}</li>
                <li>realm: {keycloak?.realm || "-"}</li>
                <li>clientId: {keycloak?.clientId || "-"}</li>
                <li>company: {formatAttr(profile?.attributes?.company)}</li>
                <li>department: {formatAttr(profile?.attributes?.department)}</li>
                <li>
                    token:{" "}
                    <span style={{ wordBreak: "break-all", fontSize: "0.85em", color: "#555" }}>
                        {keycloak?.token ? `${keycloak.token.substring(0, 30)}...` : "-"}
                    </span>
                </li>
            </ul>

            <h2>Client List</h2>
            {loading ? (
                <p>클라이언트 목록을 불러오는 중...</p>
            ) : Array.isArray(clients) && clients.length > 0 ? (
                <ul>
                    {clients.map((client) => (
                        <li key={client.clientId}>
                            <strong>{client.clientId}</strong>
                            {client.effectiveUrl ? ` - ${client.effectiveUrl}` : ""}
                        </li>
                    ))}
                </ul>
            ) : (
                <p>표시할 클라이언트가 없습니다.</p>
            )}
        </div>
    );
}

export default App;

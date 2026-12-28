import React, { useEffect, useState } from 'react';
import keycloak, { initKeycloak } from './keycloak';
import './App.css';

export default function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    initKeycloak()
      .then((auth) => {
        setAuthenticated(auth);
        if (!auth) {
          keycloak.login({ scope: '' });
        }
      })
      .catch((err) => {
        console.error('Keycloak 초기화 실패:', err);
        setError(err?.message || '인증 초기화 중 오류가 발생했습니다.');
      });
  }, []);

  // 인증 또는 초기화 도중 에러가 발생한 경우
  if (error) {
    return (
      <div className="container">
        <div className="alert alert-error">오류: {error}</div>
        <button className="btn btn-primary" onClick={() => { keycloak.login({ scope: '' }); }}>
          다시 로그인
        </button>
      </div>
    );
  }

  // 인증 완료 전 (Keycloak 로그인 화면으로 리다이렉트되는 동안 표시되는 로딩 화면)
  if (!authenticated) {
    return (
      <div className="container loading-view">
        <div className="spinner"></div>
        <p>Keycloak 로그인으로 이동 중...</p>
      </div>
    );
  }

  const accessTokenParsed = keycloak.tokenParsed;
  const accessToken = keycloak.token;

  const handleLogout = () => {
    keycloak.logout({ redirectUri: window.location.origin });
  };

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>OAuth2 Access Token 파싱 샘플 (React)</h1>
          <p className="subtitle">Keycloak (localhost:8080) 로그인 완료 (순수 OAuth 2.0 / keycloak-js)</p>
        </div>
        <button className="btn btn-outline" onClick={handleLogout}>로그아웃</button>
      </header>

      {/* Access Token 파싱 내용 (OAuth 2.0 리소스 접근 권한 증명) */}
      {accessTokenParsed && (
        <section className="card">
          <div className="card-header">
            <h2>Access Token 필드 (Parsed)</h2>
            <span className="badge">권한 / Scopes / Roles</span>
          </div>
          <pre>{JSON.stringify(accessTokenParsed, null, 2)}</pre>
          {accessToken && (
            <details className="raw-details" open>
              <summary>Access Token (Raw String)</summary>
              <code>{accessToken}</code>
            </details>
          )}
        </section>
      )}
    </div>
  );
}

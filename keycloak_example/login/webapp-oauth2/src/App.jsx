import React, { useEffect, useState } from 'react';
import { login, logout, handleCallback, getStoredToken, parseJwt } from './oauth';
import './App.css';

export default function App() {
  const [token, setToken] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const currentToken = (await handleCallback()) || getStoredToken();
        if (currentToken) {
          setToken(currentToken);
        } else {
          login();
        }
      } catch (err) {
        setError(err.message);
      }
    })();
  }, []);

  if (error) {
    return (
      <div className="container">
        <div className="alert alert-error">오류: {error}</div>
        <button className="btn btn-primary" onClick={() => { sessionStorage.clear(); login(); }}>
          다시 로그인
        </button>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="container loading-view">
        <div className="spinner"></div>
        <p>Keycloak 로그인으로 이동 중...</p>
      </div>
    );
  }

  const tokenParsed = parseJwt(token);

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>OAuth2 Access Token 샘플</h1>
          <p className="subtitle">Keycloak (localhost:8080) 로그인 완료 (순수 OAuth 2.0)</p>
        </div>
        <button className="btn btn-outline" onClick={logout}>로그아웃</button>
      </header>

      {tokenParsed && (
        <section className="card">
          <div className="card-header">
            <h2>Access Token 필드 (Parsed)</h2>
            <span className="badge">OAuth 2.0</span>
          </div>
          <pre>{JSON.stringify(tokenParsed, null, 2)}</pre>
          <details className="raw-details" open>
            <summary>Access Token (Raw String)</summary>
            <code>{token}</code>
          </details>
        </section>
      )}
    </div>
  );
}

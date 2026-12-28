import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import keycloak from './keycloak';
import { ReactKeycloakProvider } from '@react-keycloak/web';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <ReactKeycloakProvider
    authClient={keycloak}
    initOptions={{
      onLoad: 'login-required', // 'check-sso'로 설정하면 자동 로그인을 하지 않음
      checkLoginIframe: false,
      pkceMethod: 'S256',
    }}
    LoadingComponent={<div>Keycloak 초기화 중...</div>}
  >
    <App />
  </ReactKeycloakProvider>
);

reportWebVitals();

import Keycloak from 'keycloak-js';

const keycloak = new Keycloak({
  url: 'http://localhost:8080',
  realm: 'master',
  clientId: 'test-fe'
});

let initPromise = null;

export function initKeycloak() {
  if (!initPromise) {
    initPromise = keycloak.init({
      onLoad: 'login-required',
      checkLoginIframe: false,
      scope: '' // 순수 OAuth 2.0 (openid 스코프 없음)
    });
  }
  return initPromise;
}

export default keycloak;

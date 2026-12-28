import { createApp } from 'vue';
import App from './App.vue';
import Keycloak from 'keycloak-js';

const keycloak = new Keycloak({
  url: 'http://localhost:8080',
  realm: 'master',
  clientId: 'test-fe'
});

// 순수 OAuth 2.0 (openid 스코프 없음)
keycloak.init({ onLoad: 'login-required', checkLoginIframe: false, scope: '' })
  .then(() => {
    const app = createApp(App);
    app.provide('keycloak', keycloak);
    app.mount('#app');
  })
  .catch(err => console.error('Keycloak 초기화 실패:', err));

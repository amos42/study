// 순수 OAuth 2.0 PKCE 설정
export const OAUTH_CONFIG = {
  authServerUrl: 'http://localhost:8080',
  realm: 'master',
  clientId: 'test-fe',
  redirectUri: typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'
};

const realmUrl = `${OAUTH_CONFIG.authServerUrl}/realms/${OAUTH_CONFIG.realm}`;
const authEndpoint = `${realmUrl}/protocol/openid-connect/auth`;
const tokenEndpoint = `${realmUrl}/protocol/openid-connect/token`;
const logoutEndpoint = `${realmUrl}/protocol/openid-connect/logout`;

function generateRandomString(length = 64) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, b => chars[b % chars.length]).join('');
}

async function generateCodeChallenge(verifier) {
  const data = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// 1. 순수 OAuth 2.0 로그인 리다이렉트 (openid 스코프 없음)
export async function login() {
  const verifier = generateRandomString();
  const challenge = await generateCodeChallenge(verifier);
  const state = generateRandomString(16);

  sessionStorage.setItem('pkce_verifier', verifier);
  sessionStorage.setItem('pkce_state', state);

  const params = new URLSearchParams({
    client_id: OAUTH_CONFIG.clientId,
    redirect_uri: OAUTH_CONFIG.redirectUri,
    response_type: 'code',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state
  });

  window.location.href = `${authEndpoint}?${params.toString()}`;
}

// 2. 인가 코드(code)를 Access Token으로 교환
export async function handleCallback() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  const state = params.get('state');
  if (!code) return null;

  const savedState = sessionStorage.getItem('pkce_state');
  const verifier = sessionStorage.getItem('pkce_verifier');
  if (!verifier || state !== savedState) {
    throw new Error('PKCE 검증 실패 (CSRF 위험)');
  }

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: OAUTH_CONFIG.clientId,
    redirect_uri: OAUTH_CONFIG.redirectUri,
    code,
    code_verifier: verifier
  });

  const res = await fetch(tokenEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString()
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error_description || '토큰 발급 실패');
  }

  const data = await res.json();
  sessionStorage.setItem('access_token', data.access_token);
  sessionStorage.removeItem('pkce_verifier');
  sessionStorage.removeItem('pkce_state');

  window.history.replaceState({}, document.title, window.location.pathname);
  return data.access_token;
}

export function getStoredToken() {
  return sessionStorage.getItem('access_token');
}

export function logout() {
  sessionStorage.removeItem('access_token');
  const params = new URLSearchParams({
    client_id: OAUTH_CONFIG.clientId,
    post_logout_redirect_uri: OAUTH_CONFIG.redirectUri
  });
  window.location.href = `${logoutEndpoint}?${params.toString()}`;
}

export function parseJwt(token) {
  if (!token) return null;
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(escape(atob(base64))));
  } catch {
    return null;
  }
}

<template>
  <div class="container">
    <header class="header">
      <div>
        <h1>OAuth2 Access Token 샘플 (Vue)</h1>
        <p class="subtitle">Keycloak (localhost:8080) 로그인 완료 (순수 OAuth 2.0)</p>
      </div>
      <button class="btn btn-outline" @click="logout">로그아웃</button>
    </header>

    <section v-if="tokenParsed" class="card">
      <div class="card-header">
        <h2>Access Token 필드 (Parsed)</h2>
        <span class="badge">OAuth 2.0</span>
      </div>
      <pre>{{ JSON.stringify(tokenParsed, null, 2) }}</pre>
      <details v-if="token" class="raw-details" open>
        <summary>Access Token (Raw String)</summary>
        <code>{{ token }}</code>
      </details>
    </section>
  </div>
</template>

<script setup>
import { computed, inject } from 'vue';

const keycloak = inject('keycloak');
const token = computed(() => keycloak?.token);
const tokenParsed = computed(() => keycloak?.tokenParsed);

const logout = () => {
  keycloak?.logout({ redirectUri: window.location.origin });
};
</script>

<style>
:root {
  --bg: #0f172a;
  --surface: #1e293b;
  --surface-border: #334155;
  --primary: #3b82f6;
  --text: #f8fafc;
  --text-muted: #94a3b8;
  --accent: #38bdf8;
  --error: #ef4444;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: var(--bg); color: var(--text); min-height: 100vh; }
#app { min-height: 100vh; }
.container { max-width: 860px; margin: 0 auto; padding: 2rem 1.5rem; }

.header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--surface-border); padding-bottom: 1.25rem; margin-bottom: 1.5rem; }
.header h1 { font-size: 1.35rem; }
.subtitle { font-size: 0.85rem; color: var(--text-muted); margin-top: 0.25rem; }

.card { background: var(--surface); border: 1px solid var(--surface-border); border-radius: 0.5rem; padding: 1.25rem; margin-bottom: 1.25rem; }
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; }
.card h2 { font-size: 1.05rem; }

.badge { font-size: 0.75rem; background: rgba(56, 189, 248, 0.15); color: var(--accent); border: 1px solid rgba(56, 189, 248, 0.3); padding: 0.2rem 0.5rem; border-radius: 9999px; }

pre { background: #090d16; border: 1px solid var(--surface-border); border-radius: 0.5rem; padding: 1rem; color: var(--accent); font-family: monospace; font-size: 0.85rem; overflow-x: auto; }

.raw-details { margin-top: 0.75rem; font-size: 0.85rem; }
.raw-details summary { color: var(--text-muted); cursor: pointer; user-select: none; }
.raw-details code { display: block; background: #090d16; border: 1px solid var(--surface-border); border-radius: 0.5rem; padding: 0.75rem; margin-top: 0.5rem; word-break: break-all; color: #cbd5e1; font-family: monospace; font-size: 0.75rem; }

.btn { font-size: 0.85rem; font-weight: 600; padding: 0.4rem 0.8rem; border-radius: 0.35rem; cursor: pointer; border: 1px solid var(--surface-border); background: transparent; color: var(--text); }
.btn:hover { background: var(--surface-border); }
.btn-primary { background: var(--primary); border: none; color: white; }
</style>

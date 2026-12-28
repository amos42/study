# OAuth2 Access Token 파싱 샘플 (React + keycloak-js)

Keycloak(`http://localhost:8080`)과 연동하여 **접속 즉시 로그인(login-required)** 후, 발급된 **Access Token**의 상세 필드 내용(권한, 스코프, 역할 등)을 파싱하여 보여주는 순수 OAuth 2.0 기반 React 웹앱 샘플입니다. 공식 `keycloak-js` 라이브러리를 사용하며 `openid` 스코프를 제외합니다.

---

## 1. 사전 준비 (Keycloak 클라이언트 설정)

Keycloak의 `master` Realm에 클라이언트가 아래와 같이 등록되어 있어야 합니다.
- **Client ID:** `test-fe`
- **Client authentication:** `Off` (공개 클라이언트, PKCE 방식)
- **Valid redirect URIs:** `http://localhost:3000/*`
- **Web origins:** `http://localhost:3000`

---

## 2. 실행 방법

```bash
cd webapp
npm install
npm start
```

서버가 기동되면 브라우저에서 `http://localhost:3000`으로 접속합니다.

---

## 3. 동작 방식

1. **자동 로그인 리다이렉트**:
   - `http://localhost:3000`에 접속했을 때 인증 세션이 없으면 `keycloak-js`의 `login-required` 옵션과 `scope: 'profile email'`(openid 제외)을 통해 Keycloak 로그인 페이지로 리다이렉트됩니다.
2. **토큰 필드 파싱 표시**:
   - **Access Token**: 권한 정보(`realm_access.roles`, `scope` 등) 파싱 JSON 및 원본 Raw String 표시 (`keycloak.tokenParsed`, `keycloak.token`)
   - **로그아웃**: 우측 상단 로그아웃 버튼 클릭 시 `keycloak.logout()` 호출 및 리다이렉트

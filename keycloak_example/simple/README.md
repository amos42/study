# Keycloak 로그인 및 Backend API 연동 샘플

React 프론트엔드에서 Keycloak을 통해 로그인한 후, 발급받은 Access Token을 이용해 FastAPI 백엔드 API를 호출하는 예제입니다.

---

## 1. Keycloak 실행 및 설정

### 1) Keycloak 컨테이너 실행

```bash
docker run --name keycloak -d -p 8080:8080 \
  -e KEYCLOAK_ADMIN=admin \
  -e KEYCLOAK_ADMIN_PASSWORD=admin \
  quay.io/keycloak/keycloak start-dev
```

### 2) 클라이언트 설정 (`master` Realm)

1. **Frontend Client (`test-fe`)**:
   - **Client type**: OpenID Connect
   - **Client ID**: `test-fe`
   - **Client authentication**: `Off` (Public Client, PKCE 활성화)
   - **Valid redirect URIs**: `http://localhost:3000/*`
   - **Web origins**: `*` 또는 `http://localhost:3000`

2. **Backend Client (`test-be`)**:
   - **Client type**: OpenID Connect
   - **Client ID**: `test-be`
   - **Client authentication**: `On` (Confidential Client)
   - **Service accounts roles**: 활성화
   - Credentials 탭의 `Client secret`을 확인하여 백엔드 환경 변수(`KEYCLOAK_CLIENT_SECRET`)로 설정 가능

---

## 2. 백엔드 실행 (FastAPI)

```bash
cd backend

# 가상환경 동기화 및 패키지 설치
uv sync

# 서버 실행 (기본 포트: 8000)
uv run main
```

- API 문서 (Swagger): [http://localhost:8000/docs](http://localhost:8000/docs)
- 백엔드 테스트:
  ```bash
  uv run pytest
  ```

---

## 3. 프론트엔드 실행 (React)

```bash
cd frontend

# 의존성 설치
npm install

# 개발 서버 시작 (기본 포트: 3000)
npm start
```

- 웹 앱 접속: [http://localhost:3000](http://localhost:3000)
- 프론트엔드 테스트:
  ```bash
  npm test -- --watchAll=false
  ```

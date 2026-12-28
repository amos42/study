# 간단한 Keycloak 연동 샘플

키클록 실행

```bash
$ docker run --name keycloak -d -p 8080:8080 \
             -e KEYCLOAK_ADMIN=admin \
             -e KEYCLOAK_ADMIN_PASSWORD=admin \
             quay.io/keycloak/keycloak start-dev
```

백엔드 실행

```bash
$ cd server
$ uv run main
```
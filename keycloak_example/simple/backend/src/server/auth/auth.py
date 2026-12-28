import os
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from keycloak.keycloak_openid import KeycloakOpenID
from pydantic import BaseModel, model_validator

router = APIRouter()

KEYCLOAK_URL = os.getenv("KEYCLOAK_URL", "http://localhost:8080/")
KEYCLOAK_REALM = os.getenv("KEYCLOAK_REALM", "master")
KEYCLOAK_CLIENT_ID = os.getenv("KEYCLOAK_CLIENT_ID", "test-be")
KEYCLOAK_CLIENT_SECRET = os.getenv(
    "KEYCLOAK_CLIENT_SECRET",
    "JVrBn8uHDqB53DL25rR0MCvt0En6kXRDwRyQe54K40n6HoJSTdjmXQifwNjYlvC74RIAl0dj8259MVMuAVOGPR",
)

keycloak_openid = KeycloakOpenID(
    server_url=KEYCLOAK_URL,
    client_id=KEYCLOAK_CLIENT_ID,
    realm_name=KEYCLOAK_REALM,
    client_secret_key=KEYCLOAK_CLIENT_SECRET,
)

oauth_scheme = HTTPBearer(auto_error=True)


class User(BaseModel):
    id: str | None = None
    sub: str | None = None
    email_verified: bool | None = None
    preferred_username: str | None = None
    email: str | None = None
    name: str | None = None
    roles: list[str] = []

    @model_validator(mode="before")
    @classmethod
    def populate_fields(cls, data: Any) -> Any:
        if isinstance(data, dict):
            if not data.get("id") and data.get("sub"):
                data["id"] = str(data["sub"])
            if "roles" not in data:
                realm_roles = data.get("realm_access", {}).get("roles", [])
                data["roles"] = realm_roles
        return data


# Keycloak에서 토큰을 검증하는 함수
async def get_user_from_token(
    token: HTTPAuthorizationCredentials = Depends(oauth_scheme),
) -> User:
    token_str = token.credentials
    try:
        # 1. JWT 서명 및 만료 검증 (JWKS 공개키를 통한 로컬 검증)
        info = keycloak_openid.decode_token(token_str)
        return User(**info)
    except Exception as decode_err:
        # 2. decode_token 실패 시 userinfo endpoint 시도
        try:
            info = keycloak_openid.userinfo(token_str)
            if isinstance(info, dict):
                return User(**info)
        except Exception:
            pass

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid Token: {decode_err}",
            headers={"WWW-Authenticate": "Bearer"},
        )

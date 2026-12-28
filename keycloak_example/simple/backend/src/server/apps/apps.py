from typing import Any
from fastapi import APIRouter, Depends, Header, HTTPException, status
from ..auth.auth import User, get_user_from_token
import requests

router = APIRouter()


@router.get("/")
def read_apps(
    user_info: User = Depends(get_user_from_token),
    authorization: str | None = Header(default=None),
) -> Any:
    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": authorization or "",
    }

    try:
        response = requests.get(
            "http://localhost:8080/realms/master/account/applications",
            headers=headers,
            timeout=5,
        )
    except requests.RequestException as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Keycloak server connection error: {e}",
        )

    if not response.ok:
        error_detail = (
            response.json()
            if "application/json" in response.headers.get("content-type", "")
            else response.text
        )
        raise HTTPException(status_code=response.status_code, detail=error_detail)

    return response.json()

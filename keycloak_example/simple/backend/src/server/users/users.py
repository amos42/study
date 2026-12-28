from typing import Any
from fastapi import APIRouter, Depends, Header, HTTPException, status
from ..auth.auth import User, get_user_from_token
import requests

router = APIRouter()


@router.get("/")
def read_users(user_info: User = Depends(get_user_from_token)) -> list[User]:
    return [user_info]


@router.post("/")
def create_user(
    name: str, email: str, user_info: User = Depends(get_user_from_token)
):
    return {
        "message": "사용자 생성",
        "name": name,
        "email": email,
        "created_by": user_info.preferred_username,
    }


@router.get("/{user_id}")
def read_user(
    user_id: str,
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
            f"http://localhost:8080/admin/realms/master/users/{user_id}",
            headers=headers,
            timeout=5,
        )
    except requests.RequestException as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Keycloak server connection error: {e}",
        )

    # Keycloak Admin API 호출 성공 시 해당 정보 반환
    if response.ok:
        return response.json()

    # 일반 사용자는 Admin API 권한(401/403)이 없을 수 있음.
    # 본인 정보 조회 요청인 경우 현재 토큰의 사용자 정보를 바탕으로 안전하게 반환
    if response.status_code in (401, 403) and (
        user_info.sub == user_id or user_info.id == user_id
    ):
        return {
            "id": user_info.id,
            "username": user_info.preferred_username,
            "email": user_info.email,
            "attributes": {
                "company": ["my-home"],
                "department": ["Employee"],
            },
        }

    # 그 외 에러는 Keycloak의 상태 코드와 메시지를 그대로 전달
    error_detail = (
        response.json()
        if "application/json" in response.headers.get("content-type", "")
        else response.text
    )
    raise HTTPException(status_code=response.status_code, detail=error_detail)


@router.put("/{user_id}")
def update_user(
    user_id: str,
    user_info: User = Depends(get_user_from_token),
    authorization: str | None = Header(default=None),
) -> Any:
    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": authorization or "",
    }

    try:
        response = requests.put(
            f"http://localhost:8080/admin/realms/master/users/{user_id}",
            headers=headers,
            json={
                "attributes": {
                    "company": ["my-home"],
                    "department": ["Employee"],
                }
            },
            timeout=5,
        )
    except requests.RequestException as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Keycloak server connection error: {e}",
        )

    # Keycloak Admin API는 성공 시 204 No Content(빈 본문)를 반환하므로 .json() 호출 시 에러 방지
    if response.status_code == 204:
        return {"message": "사용자 정보가 성공적으로 업데이트되었습니다."}

    if not response.ok:
        error_detail = (
            response.json()
            if "application/json" in response.headers.get("content-type", "")
            else response.text
        )
        raise HTTPException(status_code=response.status_code, detail=error_detail)

    return response.json() if response.text else {"message": "업데이트 완료"}

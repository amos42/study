from datetime import datetime, timezone, timedelta
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.primitives.asymmetric.rsa import RSAPrivateKey, RSAPublicKey
import jwt


def create_token(private_key: RSAPrivateKey, user_id: str) -> str:
    """토큰 발급 메서드 (PrivateKey 사용)"""
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user_id,
        "iat": now,
        "exp": now + timedelta(minutes=30),  # 30분 유효
    }
    # RS256 알고리즘 지정하여 개인키로 서명
    return jwt.encode(payload, private_key, algorithm="RS256")


def validate_token(public_key: RSAPublicKey, token: str) -> dict:
    """토큰 검증 메서드 (PublicKey 사용)"""
    try:
        # 공개키로 서명 검증
        return jwt.decode(token, public_key, algorithms=["RS256"])
    except (jwt.PyJWTError, ValueError) as e:
        raise RuntimeError("유효하지 않은 JWT 토큰입니다.") from e


def main() -> None:
    # 1. RSA 키 쌍(개인키, 공개키) 생성 (실무에서는 파일이나 KMS 등에서 로드)
    private_key = rsa.generate_private_key(
        public_exponent=65537,
        key_size=2048,  # 최소 2048비트 권장
    )
    public_key = private_key.public_key()  # 검증 서버에 공유

    # 2. JWT 생성 (발급 서버: 개인키로 서명)
    token = create_token(private_key, "user123")
    print(f"생성된 JWT: {token}")

    # 3. JWT 검증 (검증 서버: 공개키로 검증)
    claims = validate_token(public_key, token)
    print(f"검증 성공 - 사용자 ID: {claims.get('sub')}")


if __name__ == "__main__":
    main()

# JWT RS256 Implementation (Python with uv)

Java의 JJWT 기반 RS256 JWT 발급 및 검증 로직을 Python 및 `uv` 패키지 관리자를 사용하여 구현한 프로젝트입니다.

## 기술 스택
- **Python**: >= 3.13
- **Package Manager**: [uv](https://github.com/astral-sh/uv)
- **라이브러리**: `pyjwt[crypto]` (PyJWT + cryptography)

## 실행 방법

### 1. 패키지 설치 및 실행
```bash
# uv를 통한 직접 실행 (CLI 엔트리포인트)
uv run jwt-python

# 또는 main.py 실행
uv run python main.py
```

### 2. 테스트 실행
```bash
uv run python -m unittest discover tests
```

## 코드 구조 매핑 (Java vs Python)
| 역할 | Java (io.jsonwebtoken) | Python (PyJWT & cryptography) |
|---|---|---|
| RSA 키 쌍 생성 | `KeyPairGenerator.getInstance("RSA")` | `cryptography.hazmat.primitives.asymmetric.rsa.generate_private_key()` |
| JWT 발급 (서명) | `Jwts.builder().subject(..).signWith(privateKey, SIG.RS256)` | `jwt.encode(payload, private_key, algorithm="RS256")` |
| JWT 검증 | `Jwts.parser().verifyWith(publicKey).build().parseSignedClaims(..)` | `jwt.decode(token, public_key, algorithms=["RS256"])` |

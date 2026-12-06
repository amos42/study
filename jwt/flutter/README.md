# JWT RS256 Implementation (Dart / Flutter)

Java의 JJWT 기반 RS256 JWT 발급 및 검증 로직을 Dart/Flutter 콘솔 애플리케이션으로 구현한 프로젝트입니다.

## 기술 스택
- **Dart**: >= 3.0.0
- **라이브러리**: `dart_jsonwebtoken`, `basic_utils`, `pointycastle`

## 실행 방법

### 1. 패키지 설치
```bash
cd flutter
dart pub get
```

### 2. 콘솔 실행
```bash
# 인자 없이 바로 실행 (bin/rsa_jwt_sample.dart가 자동 실행됨)
dart run
```

## 코드 구조 매핑 (Java vs Dart)
| 역할 | Java (io.jsonwebtoken) | Dart (dart_jsonwebtoken & basic_utils) |
|---|---|---|
| RSA 키 쌍 생성 | `KeyPairGenerator.getInstance("RSA")` | `CryptoUtils.generateRSAKeyPair(keySize: 2048)` |
| JWT 발급 (서명) | `Jwts.builder().subject(..).signWith(privateKey, SIG.RS256)` | `JWT({}, subject: userId).sign(privateKey, algorithm: JWTAlgorithm.RS256)` |
| JWT 검증 | `Jwts.parser().verifyWith(publicKey).build().parseSignedClaims(..)` | `JWT.verify(token, publicKey)` |

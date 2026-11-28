# JWT RS256 Implementation (Node.js)

Java의 JJWT 기반 RS256 JWT 발급 및 검증 로직을 Node.js 및 `jsonwebtoken` 라이브러리를 사용하여 구현한 프로젝트입니다.

## 기술 스택
- **Node.js**: >= 18 (ES Module)
- **라이브러리**: `jsonwebtoken`, Node.js 내장 `node:crypto`

## 실행 방법

### 1. 패키지 설치
```bash
npm install
```

### 2. 실행
```bash
npm start
# 또는
node index.js
```

### 3. 테스트 실행 (Node.js 내장 test runner)
```bash
npm test
```

## 코드 구조 매핑 (Java vs Node.js)
| 역할 | Java (io.jsonwebtoken) | Node.js (jsonwebtoken & node:crypto) |
|---|---|---|
| RSA 키 쌍 생성 | `KeyPairGenerator.getInstance("RSA")` | `crypto.generateKeyPairSync("rsa", ...)` |
| JWT 발급 (서명) | `Jwts.builder().subject(..).signWith(privateKey, SIG.RS256)` | `jwt.sign(payload, privateKey, { algorithm: "RS256", ... })` |
| JWT 검증 | `Jwts.parser().verifyWith(publicKey).build().parseSignedClaims(..)` | `jwt.verify(token, publicKey, { algorithms: ["RS256"] })` |

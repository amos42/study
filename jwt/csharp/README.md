# JWT RS256 Implementation (C# .NET)

Java의 JJWT 기반 RS256 JWT 발급 및 검증 로직을 C# 및 `System.IdentityModel.Tokens.Jwt` 라이브러리를 사용하여 구현한 프로젝트입니다.

## 기술 스택
- **.NET**: >= 8.0 (LTS)
- **라이브러리**: `System.IdentityModel.Tokens.Jwt`, .NET 내장 `System.Security.Cryptography.RSA`
- **테스트 프레임워크**: `xUnit`

## 실행 방법

### 1. 패키지 복원 및 빌드
```bash
dotnet restore
dotnet build
```

### 2. 실행
```bash
# csharp 디렉터리 내에서
dotnet run

# 또는 루트 디렉터리에서
dotnet run --project csharp/csharp.csproj
```

### 3. 테스트 실행 (xUnit)
```bash
# csharp 디렉터리 내에서
dotnet test

# 또는 루트 디렉터리에서
dotnet test csharp/tests/RsaJwtSample.Tests/RsaJwtSample.Tests.csproj
```

## 코드 구조 매핑 (Java vs C#)
| 역할 | Java (io.jsonwebtoken) | C# (.NET / System.IdentityModel) |
|---|---|---|
| RSA 키 쌍 생성 | `KeyPairGenerator.getInstance("RSA")` | `RSA.Create(2048)` |
| 공개키 추출 | `keyPair.getPublic()` | `rsa.ExportParameters(false)` |
| JWT 발급 (서명) | `Jwts.builder().subject(..).signWith(privateKey, SIG.RS256)` | `new JwtSecurityTokenHandler().CreateToken(...)` (`SecurityAlgorithms.RsaSha256`) |
| JWT 검증 | `Jwts.parser().verifyWith(publicKey).build().parseSignedClaims(..)` | `new JwtSecurityTokenHandler().ValidateToken(...)` |

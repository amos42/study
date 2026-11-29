using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using Microsoft.IdentityModel.Tokens;

namespace RsaJwtSample;

public class Program
{
    public static void Main(string[] args)
    {
        // 1. RSA 키 쌍(개인키, 공개키) 생성 (실무에서는 파일이나 KMS 등에서 로드)
        using RSA rsa = RSA.Create(2048); // 최소 2048비트 권장

        // 발급 서버: 개인키(Private Key)만 보관
        RSA privateKey = rsa;

        // 검증 서버: 공개키(Public Key)만 공유 (개인키 파라미터 제외하고 내보내기)
        RSAParameters publicParameters = rsa.ExportParameters(includePrivateParameters: false);
        using RSA publicKey = RSA.Create();
        publicKey.ImportParameters(publicParameters);

        // 2. JWT 생성 (발급 서버: 개인키로 서명)
        string token = CreateToken(privateKey, "user123");
        Console.WriteLine($"생성된 JWT: {token}");

        // 3. JWT 검증 (검증 서버: 공개키로 검증)
        ClaimsPrincipal principal = ValidateToken(publicKey, token);
        string? userId = principal.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;
        Console.WriteLine($"검증 성공 - 사용자 ID: {userId}");
    }

    // 토큰 발급 메서드 (RSA PrivateKey 사용)
    public static string CreateToken(RSA encKey, string userId, DateTime? issuedAt = null, TimeSpan? lifetime = null)
    {
        var securityKey = new RsaSecurityKey(encKey);
        var tokenHandler = new JwtSecurityTokenHandler();
        var now = issuedAt ?? DateTime.UtcNow;
        var validFor = lifetime ?? TimeSpan.FromMinutes(30);

        var tokenDescriptor = new SecurityTokenDescriptor {
            Subject = new ClaimsIdentity(new[] {
                new Claim(JwtRegisteredClaimNames.Sub, userId)
            }),
            IssuedAt = now,
            NotBefore = now,
            Expires = now.Add(validFor), // 기본 30분 유효
            SigningCredentials = new SigningCredentials(securityKey, SecurityAlgorithms.RsaSha256) // RS256 알고리즘 지정
        };

        var token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }

    // 토큰 검증 메서드 (RSA PublicKey 사용)
    public static ClaimsPrincipal ValidateToken(RSA encKey, string token)
    {
        var securityKey = new RsaSecurityKey(encKey);
        var tokenHandler = new JwtSecurityTokenHandler {
            // sub -> ClaimTypes.NameIdentifier 기본 매핑을 끄고 원본 클레임(sub) 유지
            MapInboundClaims = false
        };

        var validationParameters = new TokenValidationParameters {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = securityKey, // 공개키로 서명 검증
            ValidateIssuer = false,
            ValidateAudience = false,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero // 기본 5분 오차 허용 제거
        };

        try {
            ClaimsPrincipal principal = tokenHandler.ValidateToken(token, validationParameters, out _);
            return principal;
        } catch (Exception e) when (e is SecurityTokenException || e is ArgumentException) {
            throw new InvalidOperationException("유효하지 않은 JWT 토큰입니다.", e);
        }
    }
}

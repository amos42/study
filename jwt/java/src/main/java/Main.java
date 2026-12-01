import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.util.Date;
import java.util.Map;
 
public class Main {
 
    public static void main(String[] args) throws Exception {
        // 1. RSA 키 쌍(개인키, 공개키) 생성 (실무에서는 파일이나 KMS 등에서 로드)
        KeyPairGenerator keyGen = KeyPairGenerator.getInstance("RSA");
        keyGen.initialize(2048); // 최소 2048비트 권장
        KeyPair keyPair = keyGen.generateKeyPair();
 
        PrivateKey privateKey = keyPair.getPrivate(); // 발급 서버만 보관
        PublicKey publicKey = keyPair.getPublic();    // 검증 서버에 공유
 
        // 2. JWT 생성 (발급 서버: 개인키로 서명)
        String token = createToken(privateKey, "user123");
        System.out.println("생성된 JWT: " + token);
 
        // 3. JWT 검증 (검증 서버: 공개키로 검증)
        Claims claims = validateToken(publicKey, token);
        System.out.println("검증 성공 - 사용자 ID: " + claims.getSubject());
    }
 
    // 토큰 발급 메서드 (PrivateKey 사용)
    public static String createToken(PrivateKey privateKey, String userId) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .subject(userId)
                .claim("key1", "value1")
                .claim("key2", "value2")
                .claims(Map.of(
                    "key3", 1, 
                    "key4", 2
                ))
                .issuedAt(new Date(now))
                .expiration(new Date(now + 1000 * 60 * 30)) // 30분 유효
                .signWith(privateKey, Jwts.SIG.RS256) // RS256 알고리즘 지정
                .compact();
    }
 
    // 토큰 검증 메서드 (PublicKey 사용)
    public static Claims validateToken(PublicKey publicKey, String token) {
        try {
            return Jwts.parser()
                    .verifyWith(publicKey) // 공개키로 서명 검증
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (JwtException | IllegalArgumentException e) {
            throw new RuntimeException("유효하지 않은 JWT 토큰입니다.", e);
        }
    }
}

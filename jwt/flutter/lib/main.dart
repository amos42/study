import 'package:basic_utils/basic_utils.dart' show CryptoUtils;
import 'package:dart_jsonwebtoken/dart_jsonwebtoken.dart';
import 'package:pointycastle/asymmetric/api.dart' as pc;

// 토큰 발급 함수 (PrivateKey 사용)
String createToken(RSAPrivateKey privateKey, String userId) {
  final jwt = JWT({}, subject: userId);
  return jwt.sign(
    privateKey,
    algorithm: JWTAlgorithm.RS256,
    expiresIn: const Duration(minutes: 30), // 30분 유효
  );
}

// 토큰 검증 함수 (PublicKey 사용)
JWT validateToken(RSAPublicKey publicKey, String token) {
  try {
    return JWT.verify(token, publicKey);
  } catch (e) {
    throw FormatException('유효하지 않은 JWT 토큰입니다.', e);
  }
}

void main() {
  // 1. RSA 키 쌍(개인키, 공개키) 생성 (실무에서는 파일이나 KMS 등에서 로드)
  final keyPair = CryptoUtils.generateRSAKeyPair(keySize: 2048); // 최소 2048비트 권장
  final privateKeyPem = CryptoUtils.encodeRSAPrivateKeyToPem(
    keyPair.privateKey as pc.RSAPrivateKey,
  );
  final publicKeyPem = CryptoUtils.encodeRSAPublicKeyToPem(
    keyPair.publicKey as pc.RSAPublicKey,
  );

  final privateKey = RSAPrivateKey(privateKeyPem); // 발급 서버만 보관
  final publicKey = RSAPublicKey(publicKeyPem);   // 검증 서버에 공유

  // 2. JWT 생성 (발급 서버: 개인키로 서명)
  final token = createToken(privateKey, 'user123');
  print('생성된 JWT: $token');

  // 3. JWT 검증 (검증 서버: 공개키로 검증)
  final claims = validateToken(publicKey, token);
  print('검증 성공 - 사용자 ID: ${claims.subject}');
}

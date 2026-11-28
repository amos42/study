import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import jwt from "jsonwebtoken";

// 토큰 발급 함수 (PrivateKey 사용)
export function createToken(privateKey, userId) {
  return jwt.sign({}, privateKey, {
    algorithm: "RS256",
    subject: userId,
    expiresIn: "30m", // 30분 유효
  });
}

// 토큰 검증 함수 (PublicKey 사용)
export function validateToken(publicKey, token) {
  try {
    return jwt.verify(token, publicKey, {
      algorithms: ["RS256"],
    });
  } catch (err) {
    throw new Error("유효하지 않은 JWT 토큰입니다.", { cause: err });
  }
}

export function main() {
  // 1. RSA 키 쌍(개인키, 공개키) 생성 (실무에서는 파일이나 KMS 등에서 로드)
  const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048, // 최소 2048비트 권장
    publicKeyEncoding: {
      type: "spki",
      format: "pem",
    },
    privateKeyEncoding: {
      type: "pkcs8",
      format: "pem",
    },
  });

  // 2. JWT 생성 (발급 서버: 개인키로 서명)
  const token = createToken(privateKey, "user123");
  console.log(`생성된 JWT: ${token}`);

  // 3. JWT 검증 (검증 서버: 공개키로 검증)
  const claims = validateToken(publicKey, token);
  console.log(`검증 성공 - 사용자 ID: ${claims.sub}`);
}

// CLI로 직접 실행된 경우에만 실행
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}

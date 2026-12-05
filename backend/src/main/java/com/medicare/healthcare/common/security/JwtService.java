package com.medicare.healthcare.common.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.Map;

@Service
public class JwtService {

  private final SecretKey signingKey;
  private final long expirationMs;

  public JwtService(
      @Value("${app.jwt.secret}") String base64Secret,
      @Value("${app.jwt.expiration-ms}") long expirationMs) {
    this.signingKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(base64Secret));
    this.expirationMs = expirationMs;
  }

  public String generateToken(String email, String role) {
    Date now = new Date();
    Date expiry = new Date(now.getTime() + expirationMs);

    return Jwts.builder()
               .subject(email)
               .claims(Map.of("role", role))
               .issuedAt(now)
               .expiration(expiry)
               .signWith(signingKey)
               .compact();
  }

  public String extractEmail(String token) {
    return parseClaims(token).getSubject();
  }

  public String extractRole(String token) {
    return parseClaims(token).get("role", String.class);
  }

  public boolean isTokenValid(String token, UserDetails userDetails) {
    Claims claims = parseClaims(token);
    String subject = claims.getSubject();
    Date expiration = claims.getExpiration();
    return subject.equals(userDetails.getUsername()) && expiration.after(new Date());
  }

  private Claims parseClaims(String token) {
    return Jwts.parser()
               .verifyWith(signingKey)
               .build()
               .parseSignedClaims(token)
               .getPayload();
  }
}
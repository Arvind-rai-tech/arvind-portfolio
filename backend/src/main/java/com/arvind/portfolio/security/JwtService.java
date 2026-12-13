package com.arvind.portfolio.security;

import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    private final SecretKey signingKey;

    @Value("${portfolio.jwt.expiration}")
    private long expiration;

    public JwtService(
            @Value("${portfolio.jwt.secret}") String secret) {

        this.signingKey = Keys.hmacShaKeyFor(
            Decoders.BASE64.decode(secret)
        );
    }

    // Generate JWT token
    public String generateToken(String email) {

        return Jwts.builder()
                .subject(email)
                .issuedAt(new Date())
                .expiration(
                    new Date(
                        System.currentTimeMillis() + expiration
                    )
                )
                .signWith(signingKey)
                .compact();
    }

    // Extract email from token
    public String extractEmail(String token) {

        return Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getSubject();
    }

    // Validate JWT token
    public boolean isTokenValid(String token, String email) {

        try {
            return extractEmail(token).equals(email);
        } catch (RuntimeException e) {
            return false;
        }
    }
}
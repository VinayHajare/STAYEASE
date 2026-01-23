package com.stayease.controller;

import com.stayease.model.dto.ApiResponse;
import com.stayease.model.dto.AuthResponse;
import com.stayease.model.dto.LoginRequest;
import com.stayease.model.dto.RegisterRequest;
import com.stayease.model.dto.UserDTO;
import com.stayease.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("User registered successfully", response));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserDTO>> getCurrentUser(
            @RequestHeader("Authorization") String authHeader) {
        String token = authHeader.substring(7);
        String email = extractEmailFromToken(token);
        UserDTO user = authService.getCurrentUser(email);
        return ResponseEntity.ok(ApiResponse.success("User retrieved successfully", user));
    }

    private String extractEmailFromToken(String token) {
        return authService.getEmailFromToken(token);
    }
}

// File: src/main/java/com/pdfextractor/controller/AuthController.java
package com.pdfextractor.controller;

import com.pdfextractor.model.User;
import com.pdfextractor.service.AuthService;
import com.pdfextractor.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {

    @Autowired
    private AuthService authService;

    // ===================== REGISTER =====================
    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> register(@RequestBody RegisterRequest request) {
        try {
            User user = authService.registerUser(
                    request.getFullName(),
                    request.getEmail(),
                    request.getMobileNo(),
                    request.getRawPassword()
            );
            String token = JwtUtil.generateToken(user.getEmail());
            return ResponseEntity.ok(Map.of("token", token));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Registration failed: " + e.getMessage()));
        }
    }

    // ===================== LOGIN =====================
    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(@RequestBody LoginRequest request) {
        try {
            User user = authService.loginUser(request.getEmail(), request.getPassword());
            String token = JwtUtil.generateToken(user.getEmail());
            return ResponseEntity.ok(Map.of("token", token));
        } catch (Exception e) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Login failed: " + e.getMessage()));
        }
    }

    // ===================== FORGOT PASSWORD - SEND OTP (Map-based request) =====================
    @PostMapping("/forgot/send-otp")
    public ResponseEntity<?> sendOtp(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            authService.sendOtp(email, 2 * 60 * 1000); // 2 minutes TTL
            return ResponseEntity.ok("OTP sent successfully");
        } catch (Exception e) {
            return ResponseEntity.status(400).body(Map.of("error", e.getMessage()));
        }
    }

    // ===================== FORGOT PASSWORD - VERIFY OTP =====================
    @PostMapping("/forgot/verify-otp")
    public ResponseEntity<Map<String, Object>> verifyOtp(@RequestBody OtpVerifyRequest req) {
        boolean ok = authService.verifyOtp(req.getEmail(), req.getOtp());
        return ok ? ResponseEntity.ok(Map.of("valid", true))
                  : ResponseEntity.status(400).body(Map.of("valid", false, "error", "Invalid or expired OTP"));
    }

    // ===================== FORGOT PASSWORD - RESET =====================
    @PostMapping("/forgot/reset")
    public ResponseEntity<Map<String, String>> reset(@RequestBody ResetRequest req) {
        try {
            authService.resetPassword(req.getEmail(), req.getOtp(), req.getNewPassword());
            return ResponseEntity.ok(Map.of("status", "Password reset successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(400).body(Map.of("error", e.getMessage()));
        }
    }

    // ===================== DTOs =====================

    // Register DTO
    static class RegisterRequest {
        private String fullName;
        private String email;
        private String mobileNo;
        private String rawPassword;

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getMobileNo() { return mobileNo; }
        public void setMobileNo(String mobileNo) { this.mobileNo = mobileNo; }

        public String getRawPassword() { return rawPassword; }
        public void setRawPassword(String rawPassword) { this.rawPassword = rawPassword; }
    }

    // Login DTO
    static class LoginRequest {
        private String email;
        private String password;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    // OTP Verify DTO
    static class OtpVerifyRequest {
        private String email;
        private String otp;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getOtp() { return otp; }
        public void setOtp(String otp) { this.otp = otp; }
    }

    // Reset Password DTO
    static class ResetRequest {
        private String email;
        private String otp;
        private String newPassword;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getOtp() { return otp; }
        public void setOtp(String otp) { this.otp = otp; }

        public String getNewPassword() { return newPassword; }
        public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
    }
}

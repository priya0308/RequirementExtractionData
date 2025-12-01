package com.pdfextractor.controller;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.pdfextractor.util.JwtUtil;
import com.pdfextractor.model.User;
import com.pdfextractor.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin(origins = "http://localhost:3000") // ✅ matches your React frontend
public class ProfileController {

    @Autowired
    private UserRepository userRepository;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    // ✅ GET /api/profile/me → fetch current logged-in user
    @GetMapping("/me")
    public ResponseEntity<?> getProfile(@RequestHeader("Authorization") String authHeader) {
        try {
            String token = authHeader.replace("Bearer ", "").trim();
            String email = JwtUtil.extractEmail(token);

            Optional<User> optionalUser = userRepository.findByEmail(email);
            if (optionalUser.isEmpty()) {
                return ResponseEntity.status(404).body("User not found");
            }

            User user = optionalUser.get();
            return ResponseEntity.ok(new UserProfileResponse(user));

        } catch (Exception e) {
            return ResponseEntity.status(401).body("Invalid token: " + e.getMessage());
        }
    }

    // ✅ PUT /api/profile/{id} → update full name & mobile number
    @PutMapping("/{id}")
    public ResponseEntity<?> updateProfile(
            @PathVariable("id") Long id,
            @RequestHeader("Authorization") String authHeader,
            @RequestBody User updatedUser) {
        try {
            String token = authHeader.replace("Bearer ", "").trim();
            String email = JwtUtil.extractEmail(token);

            Optional<User> optionalUser = userRepository.findById(id);
            if (optionalUser.isEmpty()) {
                return ResponseEntity.status(404).body("User not found");
            }

            User user = optionalUser.get();
            if (!user.getEmail().equals(email)) {
                return ResponseEntity.status(403).body("Unauthorized");
            }

            if (updatedUser.getFullName() != null) {
                user.setFullName(updatedUser.getFullName());
            }
            if (updatedUser.getMobileNo() != null) {
                user.setMobileNo(updatedUser.getMobileNo());
            }

            userRepository.save(user);
            return ResponseEntity.ok(new UserProfileResponse(user));

        } catch (Exception e) {
            return ResponseEntity.status(400).body("Error updating profile: " + e.getMessage());
        }
    }

    // ✅ PUT /api/profile/{id}/password → change password
    @PutMapping("/{id}/password")
    public ResponseEntity<?> changePassword(
            @PathVariable("id") Long id,
            @RequestHeader("Authorization") String authHeader,
            @RequestBody PasswordChangeRequest req) {
        try {
            String token = authHeader.replace("Bearer ", "").trim();
            String email = JwtUtil.extractEmail(token);

            Optional<User> optionalUser = userRepository.findById(id);
            if (optionalUser.isEmpty()) {
                return ResponseEntity.status(404).body("User not found");
            }

            User user = optionalUser.get();
            if (!user.getEmail().equals(email)) {
                return ResponseEntity.status(403).body("Unauthorized");
            }

            // Check current password
            if (!passwordEncoder.matches(req.getCurrentPassword(), user.getPasswordHash())) {
                return ResponseEntity.status(400).body("Current password is incorrect");
            }

            // Update new password
            user.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
            userRepository.save(user);

            return ResponseEntity.ok("Password updated successfully");

        } catch (Exception e) {
            return ResponseEntity.status(400).body("Error changing password: " + e.getMessage());
        }
    }

    // ✅ Inner DTO for password change
    public static class PasswordChangeRequest {
        private String currentPassword;
        private String newPassword;

        public String getCurrentPassword() {
            return currentPassword;
        }
        public void setCurrentPassword(String currentPassword) {
            this.currentPassword = currentPassword;
        }

        public String getNewPassword() {
            return newPassword;
        }
        public void setNewPassword(String newPassword) {
            this.newPassword = newPassword;
        }
    }

    // ✅ DTO to return snake_case response for frontend compatibility
    public static class UserProfileResponse {
        @JsonProperty("user_id")
        private Long userId;

        @JsonProperty("full_name")
        private String fullName;

        private String email;

        @JsonProperty("mobile_no")
        private String mobileNo;

        @JsonProperty("created_date")
        private String createdDate;

        @JsonProperty("created_by")
        private String createdBy;

        public UserProfileResponse(User user) {
            this.userId = user.getUserId();
            this.fullName = user.getFullName();
            this.email = user.getEmail();
            this.mobileNo = user.getMobileNo();
            this.createdDate = user.getCreatedDate() != null ? user.getCreatedDate().toString() : null;
            this.createdBy = user.getCreatedBy();
        }

        public Long getUserId() { return userId; }
        public String getFullName() { return fullName; }
        public String getEmail() { return email; }
        public String getMobileNo() { return mobileNo; }
        public String getCreatedDate() { return createdDate; }
        public String getCreatedBy() { return createdBy; }
    }
}

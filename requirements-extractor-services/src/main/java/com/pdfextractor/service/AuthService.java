// File: src/main/java/com/pdfextractor/service/AuthService.java
package com.pdfextractor.service;

import com.pdfextractor.model.User;
import com.pdfextractor.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailService emailService;

    private final Map<String, String> emailToOtp = new ConcurrentHashMap<>();
    private final Map<String, Long> emailToOtpExpiry = new ConcurrentHashMap<>();

    // ===============================
    // Registration (includes mobileNo)
    // ===============================
    public User registerUser(String fullName, String email, String mobileNo, String password) {
        if (userRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email already exists");
        }
        if (userRepository.findByMobileNo(mobileNo).isPresent()) {
            throw new RuntimeException("Mobile number already exists");
        }

        User user = new User();
        user.setFullName(fullName);
        user.setEmail(email);
        user.setMobileNo(mobileNo); // ✅ set mobile number
        user.setPasswordHash(passwordEncoder.encode(password));

        return userRepository.save(user);
    }

    public User loginUser(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new RuntimeException("Invalid email or password");
        }

        return user;
    }

    // ===============================
    // OTP: generate random 6-digit OTP and store with expiryMillis from now
    // ===============================
    public void sendOtp(String email, long ttlMillis) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            throw new RuntimeException("Email not found");
        }

        // Generate a random 6-digit OTP
        String otp = String.format("%06d", (int)(Math.random() * 1000000));

        long expiresAt = Instant.now().toEpochMilli() + ttlMillis;
        emailToOtp.put(email, otp);
        emailToOtpExpiry.put(email, expiresAt);

        // Send OTP via email
        try {
            emailService.sendOtpEmail(email, otp);
        } catch (Exception e) {
            System.err.println("Failed to send email, but OTP is still valid: " + otp);
            e.printStackTrace();
        }
    }

    public boolean verifyOtp(String email, String otp) {
        String stored = emailToOtp.get(email);
        Long exp = emailToOtpExpiry.get(email);
        if (stored == null || exp == null) return false;
        if (Instant.now().toEpochMilli() > exp) return false;
        return stored.equals(otp);
    }

    public void resetPassword(String email, String otp, String newPassword) {
        if (!verifyOtp(email, otp)) {
            throw new RuntimeException("Invalid or expired OTP");
        }
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Email not found"));
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        // Invalidate OTP after successful reset
        emailToOtp.remove(email);
        emailToOtpExpiry.remove(email);
    }
}

package com.example.demo.controller;

import com.example.demo.model.User;
import com.example.demo.model.UserRole;
import com.example.demo.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

// The signed-in player's own account: who am I, and deleting the account with everything kept about it
// (the right to erasure: GDPR, article 17)
@RestController
@RequestMapping("/api/account")
public class AccountController {

    private final UserRepository users;
    private final JdbcTemplate jdbc;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AccountController(UserRepository users, JdbcTemplate jdbc) {
        this.users = users;
        this.jdbc = jdbc;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> me(HttpServletRequest request) {
        Long id = PlayerProgressController.userId(request);
        User u = id == null ? null : users.findById(id).orElse(null);
        if (u == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", u.getId());
        m.put("email", u.getEmail());
        m.put("role", u.getRole() == null ? null : u.getRole().toString());
        m.put("createdAt", u.getCreatedAt() == null ? null : u.getCreatedAt().toString());
        return ResponseEntity.ok(m);
    }

    // The password is asked again, so a phone left signed in can't delete the account by accident.
    // Admin and teacher accounts are not deleted this way.
    @DeleteMapping
    @Transactional
    public ResponseEntity<Void> delete(@RequestBody Map<String, Object> body, HttpServletRequest request) {
        Long id = PlayerProgressController.userId(request);
        User u = id == null ? null : users.findById(id).orElse(null);
        if (u == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        if (u.getRole() != null && u.getRole() != UserRole.PLAYER) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        if (!(body.get("password") instanceof String pw) || !passwordEncoder.matches(pw, u.getPasswordHash()))
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        for (String table : new String[] { "player_progress", "batch_progress", "quiz_attempts", "user_progress" })
            jdbc.update("DELETE FROM " + table + " WHERE user_id = ?", id);
        users.delete(u);
        return ResponseEntity.noContent().build();
    }
}

package com.example.demo.controller;

import com.example.demo.model.PlayerProgress;
import com.example.demo.repository.PlayerProgressRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

// A signed-in player's progress in the game, one JSON document per account. The app loads it when the player signs
// in and saves it after each change. Every save names the revision it was based on: if another phone saved in the
// meantime, the save is refused (409) with the newer copy, and the app merges the two before saving again.
@RestController
@RequestMapping("/api/progress")
public class PlayerProgressController {

    static final int MAX_CHARS = 1_000_000;   // a whole Rome campaign is well under 100 KB
    private final PlayerProgressRepository repository;
    private final ObjectMapper json = new ObjectMapper();

    public PlayerProgressController(PlayerProgressRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> load(HttpServletRequest request) {
        Long userId = userId(request);
        if (userId == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        return repository.findById(userId)
            .map(p -> ResponseEntity.ok(body(p)))
            .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PutMapping
    public ResponseEntity<Map<String, Object>> save(@RequestBody Map<String, Object> body, HttpServletRequest request) {
        Long userId = userId(request);
        if (userId == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        if (!(body.get("data") instanceof String data) || data.length() > MAX_CHARS || !isObject(data))
            return ResponseEntity.badRequest().build();
        long base = body.get("revision") instanceof Number n ? n.longValue() : 0;
        PlayerProgress p = repository.findById(userId).orElseGet(() -> new PlayerProgress(userId));
        if (p.getData() != null && p.getRevision() != base)
            return ResponseEntity.status(HttpStatus.CONFLICT).body(body(p));   // saved from an older copy: merge first
        p.setData(data);
        p.setRevision(p.getRevision() + 1);
        p.setUpdatedAt(LocalDateTime.now());
        return ResponseEntity.ok(body(repository.save(p)));
    }

    private boolean isObject(String data) {
        try { JsonNode node = json.readTree(data); return node != null && node.isObject(); }
        catch (Exception e) { return false; }
    }

    private static Map<String, Object> body(PlayerProgress p) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("data", p.getData());
        m.put("revision", p.getRevision());
        m.put("updatedAt", p.getUpdatedAt().toString());
        return m;
    }

    // set by JwtAuthenticationFilter from the token
    static Long userId(HttpServletRequest request) {
        Object id = request.getAttribute("userId");
        try { return id == null ? null : Long.valueOf(id.toString()); } catch (NumberFormatException e) { return null; }
    }
}

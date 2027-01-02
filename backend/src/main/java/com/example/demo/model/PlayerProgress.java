package com.example.demo.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

// One player's progress in the game, as the app's own JSON document (see V8__Add_Player_Progress.sql)
@Entity
@Table(name = "player_progress")
public class PlayerProgress {

    @Id
    @Column(name = "user_id")
    private Long userId;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String data;

    @Column(nullable = false)
    private long revision;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public PlayerProgress() {}

    public PlayerProgress(Long userId) {
        this.userId = userId;
    }

    public Long getUserId() { return userId; }
    public String getData() { return data; }
    public void setData(String data) { this.data = data; }
    public long getRevision() { return revision; }
    public void setRevision(long revision) { this.revision = revision; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}

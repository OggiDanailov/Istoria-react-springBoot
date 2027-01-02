-- A player's progress in the Ave Caesar game (tests, stars, battles, sections read, Reader or Commander), kept as one
-- JSON document per account, so it follows the player from phone to phone. revision counts the saves: a save made
-- from an older copy is refused, and the app merges the two copies before saving again.
CREATE TABLE player_progress (
    user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    data TEXT NOT NULL,
    revision BIGINT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

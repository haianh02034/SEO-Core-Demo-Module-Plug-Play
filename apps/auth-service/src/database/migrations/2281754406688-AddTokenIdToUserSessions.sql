-- Add tokenId column to user_sessions table
ALTER TABLE user_sessions ADD COLUMN "tokenId" uuid;

-- Populate tokenId with session_token for existing sessions
UPDATE user_sessions SET "tokenId" = session_token::uuid WHERE "tokenId" IS NULL;

-- Make tokenId not null after populating existing data
ALTER TABLE user_sessions ALTER COLUMN "tokenId" SET NOT NULL;

-- Add unique index on tokenId column
CREATE UNIQUE INDEX idx_user_sessions_tokenId ON user_sessions("tokenId");

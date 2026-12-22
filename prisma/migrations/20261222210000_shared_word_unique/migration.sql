-- The @@unique on Vocabulary includes ownerId, and Postgres treats NULLs as distinct,
-- so the shared dictionary (ownerId IS NULL) needs its own rule.
CREATE UNIQUE INDEX "Vocabulary_shared_word_key" ON "Vocabulary" (lower("word"), "translationKa") WHERE "ownerId" IS NULL;

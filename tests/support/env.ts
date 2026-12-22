// Integration tests must never touch the development database or the real Claude API.
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? "postgresql://linguapro:linguapro@localhost:5432/linguapro_test";
process.env.APP_URL = "http://localhost:3000";
process.env.LOG_LEVEL = "error";
process.env.STORAGE_DRIVER = "local";
process.env.STORAGE_DIR = "./storage/audio";
delete process.env.ANTHROPIC_API_KEY;
delete process.env.ANTHROPIC_BASE_URL;
delete process.env.ANTHROPIC_AUTH_TOKEN;

process.env.NODE_ENV = "test";
process.env.CI = "true";
process.env.DATABASE_URL = "mysql://eventhub:test@localhost:3306/eventhub_test";
process.env.JWT_SECRET = "test_access_secret_that_is_at_least_32_chars";
process.env.JWT_REFRESH_SECRET = "test_refresh_secret_that_is_at_least_32_chars";

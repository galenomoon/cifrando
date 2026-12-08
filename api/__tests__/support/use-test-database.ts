const testDatabaseUrl = process.env.TEST_DATABASE_URL

if (testDatabaseUrl) process.env.DATABASE_URL = testDatabaseUrl
if (!testDatabaseUrl && process.env.REQUIRE_DATABASE_TESTS === '1') {
  throw new Error('REQUIRE_DATABASE_TESTS=1 mas TEST_DATABASE_URL não foi definida')
}

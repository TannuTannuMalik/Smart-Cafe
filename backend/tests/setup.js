// tests/setup.js
// Shared setup for all test files

const mongoose = require('mongoose');

const TEST_DB = process.env.MONGO_URI
  ? process.env.MONGO_URI.replace('smart_cafe', 'smart_cafe_test')
  : 'mongodb://localhost:27017/smart_cafe_test';

// Connect before all tests
beforeAll(async () => {
  await mongoose.connect(TEST_DB);
});

// Clean up after all tests
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

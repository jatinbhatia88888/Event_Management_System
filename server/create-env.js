#!/usr/bin/env node

/**
 * Helper script to create .env file from ENV_SAMPLE.txt
 * Run: node create-env.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.join(__dirname, '.env');
const samplePath = path.join(__dirname, 'ENV_SAMPLE.txt');

try {
  // Check if .env already exists
  if (fs.existsSync(envPath)) {
    console.log('⚠️  .env file already exists!');
    console.log('If you want to recreate it, delete the existing .env file first.\n');
    process.exit(0);
  }

  // Check if ENV_SAMPLE.txt exists
  if (!fs.existsSync(samplePath)) {
    console.error('❌ ENV_SAMPLE.txt not found!');
    process.exit(1);
  }

  // Copy ENV_SAMPLE.txt to .env
  const sampleContent = fs.readFileSync(samplePath, 'utf8');
  fs.writeFileSync(envPath, sampleContent);

  console.log('✅ Created .env file from ENV_SAMPLE.txt');
  console.log('\n📝 Next steps:');
  console.log('1. Open server/.env file');
  console.log('2. Fill in all the required values:');
  console.log('   - MONGO_URI (MongoDB Atlas connection string)');
  console.log('   - JWT_SECRET (any random secret string)');
  console.log('   - CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET');
  console.log('   - EMAIL_USER and EMAIL_PASS (Gmail credentials)');
  console.log('\nSee server/SETUP.md for detailed instructions.\n');
} catch (error) {
  console.error('❌ Error creating .env file:', error.message);
  process.exit(1);
}


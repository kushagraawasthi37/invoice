import { createConnection } from "mysql2/promise";
import { readFileSync } from "fs";

// Read DATABASE_URL from .env
const env = readFileSync(".env", "utf8");
const dbUrl = env.match(/DATABASE_URL=([^\n]+)/)[1].trim();

console.log("Connecting to Railway...");

const conn = await createConnection({
  uri: dbUrl,
  connectTimeout: 30000,
  ssl: { rejectUnauthorized: false },
});

console.log("Connected! Creating tables...");

const tables = [
  `CREATE TABLE IF NOT EXISTS \`users\` (
    \`id\` INT NOT NULL AUTO_INCREMENT,
    \`openId\` VARCHAR(64) NOT NULL,
    \`name\` TEXT,
    \`email\` VARCHAR(320),
    \`passwordHash\` VARCHAR(255),
    \`loginMethod\` VARCHAR(64),
    \`role\` ENUM('user','admin') NOT NULL DEFAULT 'user',
    \`createdAt\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    \`updatedAt\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    \`lastSignedIn\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT \`users_id\` PRIMARY KEY (\`id\`),
    CONSTRAINT \`users_openId\` UNIQUE (\`openId\`)
  )`,
  `CREATE TABLE IF NOT EXISTS \`clients\` (
    \`id\` INT NOT NULL AUTO_INCREMENT,
    \`userId\` INT NOT NULL,
    \`name\` TEXT NOT NULL,
    \`address\` TEXT,
    \`email\` VARCHAR(320),
    \`phone\` VARCHAR(20),
    \`deptNumber\` VARCHAR(100),
    \`fiscalAgent\` TEXT,
    \`legalGuardian\` TEXT,
    \`npiNumber\` VARCHAR(100),
    \`einSsn\` VARCHAR(100),
    \`createdAt\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    \`updatedAt\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT \`clients_id\` PRIMARY KEY (\`id\`)
  )`,
  `CREATE TABLE IF NOT EXISTS \`invoices\` (
    \`id\` INT NOT NULL AUTO_INCREMENT,
    \`userId\` INT NOT NULL,
    \`clientId\` INT,
    \`invoiceNumber\` VARCHAR(100) NOT NULL,
    \`status\` VARCHAR(50) NOT NULL DEFAULT 'Draft',
    \`invoiceDate\` VARCHAR(20) NOT NULL,
    \`month\` VARCHAR(20),
    \`providerName\` TEXT,
    \`providerTitle\` TEXT,
    \`providerAddress\` TEXT,
    \`providerEmail\` VARCHAR(320),
    \`providerPhone\` VARCHAR(20),
    \`clientName\` TEXT,
    \`clientAddress\` TEXT,
    \`clientEmail\` VARCHAR(320),
    \`deptNumber\` VARCHAR(100),
    \`fiscalAgent\` TEXT,
    \`legalGuardian\` TEXT,
    \`npiNumber\` VARCHAR(100),
    \`einSsn\` VARCHAR(100),
    \`totalHours\` DECIMAL(10,2),
    \`totalAmount\` DECIMAL(12,2),
    \`rateDisplay\` VARCHAR(100),
    \`currency\` VARCHAR(10) DEFAULT 'AUD',
    \`clientSignatureData\` TEXT,
    \`providerSignatureData\` TEXT,
    \`createdAt\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    \`updatedAt\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT \`invoices_id\` PRIMARY KEY (\`id\`)
  )`,
  `CREATE TABLE IF NOT EXISTS \`serviceRows\` (
    \`id\` INT NOT NULL AUTO_INCREMENT,
    \`invoiceId\` INT NOT NULL,
    \`date\` VARCHAR(20),
    \`startTime\` VARCHAR(10),
    \`endTime\` VARCHAR(10),
    \`description\` TEXT,
    \`hours\` DECIMAL(10,2),
    \`rate\` DECIMAL(10,2),
    \`amount\` DECIMAL(12,2),
    \`createdAt\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    \`updatedAt\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT \`serviceRows_id\` PRIMARY KEY (\`id\`)
  )`,
  `CREATE TABLE IF NOT EXISTS \`settings\` (
    \`id\` INT NOT NULL AUTO_INCREMENT,
    \`userId\` INT NOT NULL,
    \`bizName\` TEXT,
    \`email\` VARCHAR(320),
    \`phone\` VARCHAR(20),
    \`address\` TEXT,
    \`defaultRate\` DECIMAL(10,2),
    \`currency\` VARCHAR(10) DEFAULT 'AUD',
    \`invoicePrefix\` VARCHAR(20) DEFAULT 'INV',
    \`colorTheme\` VARCHAR(20) DEFAULT '#2c5f2e',
    \`logoUrl\` TEXT,
    \`providerLabel\` TEXT,
    \`clientLabel\` TEXT,
    \`defaultProviderTitle\` TEXT,
    \`defaultClientName\` TEXT,
    \`defaultDescription\` TEXT,
    \`createdAt\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    \`updatedAt\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT \`settings_id\` PRIMARY KEY (\`id\`),
    CONSTRAINT \`settings_userId_unique\` UNIQUE (\`userId\`)
  )`,
  `CREATE TABLE IF NOT EXISTS \`paymentRequests\` (
    \`id\` INT NOT NULL AUTO_INCREMENT,
    \`invoiceId\` INT NOT NULL,
    \`userId\` INT NOT NULL,
    \`amount\` DECIMAL(12,2) NOT NULL,
    \`method\` VARCHAR(50) NOT NULL,
    \`notes\` TEXT,
    \`status\` VARCHAR(50) NOT NULL DEFAULT 'Pending',
    \`createdAt\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    \`updatedAt\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT \`paymentRequests_id\` PRIMARY KEY (\`id\`)
  )`,
  `CREATE TABLE IF NOT EXISTS \`emailLogs\` (
    \`id\` INT NOT NULL AUTO_INCREMENT,
    \`invoiceId\` INT NOT NULL,
    \`userId\` INT NOT NULL,
    \`recipientEmail\` VARCHAR(320) NOT NULL,
    \`status\` VARCHAR(50) NOT NULL DEFAULT 'Sent',
    \`sentAt\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT \`emailLogs_id\` PRIMARY KEY (\`id\`)
  )`,
  `CREATE TABLE IF NOT EXISTS \`auditLogs\` (
    \`id\` INT NOT NULL AUTO_INCREMENT,
    \`userId\` INT NOT NULL,
    \`invoiceId\` INT NOT NULL,
    \`action\` VARCHAR(50) NOT NULL,
    \`changes\` TEXT,
    \`performedBy\` TEXT,
    \`timestamp\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT \`auditLogs_id\` PRIMARY KEY (\`id\`)
  )`,
  `CREATE TABLE IF NOT EXISTS \`subscriptions\` (
    \`id\` INT NOT NULL AUTO_INCREMENT,
    \`userId\` INT NOT NULL,
    \`stripeCustomerId\` VARCHAR(255),
    \`stripeSubscriptionId\` VARCHAR(255),
    \`stripePriceId\` VARCHAR(255),
    \`plan\` VARCHAR(50) NOT NULL DEFAULT 'free',
    \`status\` VARCHAR(50) NOT NULL DEFAULT 'active',
    \`currentPeriodEnd\` TIMESTAMP NULL,
    \`cancelAtPeriodEnd\` TINYINT(1) NOT NULL DEFAULT 0,
    \`createdAt\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    \`updatedAt\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT \`subscriptions_id\` PRIMARY KEY (\`id\`),
    CONSTRAINT \`subscriptions_userId\` UNIQUE (\`userId\`)
  )`,
];

for (const sql of tables) {
  const tableName = sql.match(/CREATE TABLE IF NOT EXISTS `(\w+)`/)[1];
  try {
    await conn.execute(sql);
    console.log(`✓ ${tableName}`);
  } catch (err) {
    console.log(`✗ ${tableName}: ${err.message}`);
  }
}

await conn.end();
console.log("\nAll done! Run pnpm dev and try signing up.");

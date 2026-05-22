-- =============================================================================
-- Migration: 0003_apply_missing_tables
-- Safe, idempotent migration for all tables missing from the live DB.
-- Run this directly on your MySQL database.
-- Uses CREATE TABLE IF NOT EXISTS — safe to run multiple times.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. paymentRequests
-- Tracks payment requests per invoice (method, amount, status)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `paymentRequests` (
  `id`         INT          NOT NULL AUTO_INCREMENT,
  `invoiceId`  INT          NOT NULL,
  `userId`     INT          NOT NULL,
  `amount`     DECIMAL(12,2) NOT NULL,
  `method`     VARCHAR(50)  NOT NULL,
  `notes`      TEXT,
  `status`     VARCHAR(50)  NOT NULL DEFAULT 'Pending',
  `createdAt`  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt`  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `paymentRequests_id` PRIMARY KEY (`id`)
);

CREATE INDEX IF NOT EXISTS `paymentRequests_invoiceId_idx` ON `paymentRequests` (`invoiceId`);
CREATE INDEX IF NOT EXISTS `paymentRequests_userId_idx`    ON `paymentRequests` (`userId`);

-- -----------------------------------------------------------------------------
-- 2. emailLogs
-- Tracks all invoice email sends — recipient, status (Sent/Failed), timestamp
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `emailLogs` (
  `id`             INT          NOT NULL AUTO_INCREMENT,
  `invoiceId`      INT          NOT NULL,
  `userId`         INT          NOT NULL,
  `recipientEmail` VARCHAR(320) NOT NULL,
  `status`         VARCHAR(50)  NOT NULL DEFAULT 'Sent',
  `sentAt`         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `emailLogs_id` PRIMARY KEY (`id`)
);

CREATE INDEX IF NOT EXISTS `emailLogs_invoiceId_idx` ON `emailLogs` (`invoiceId`);
CREATE INDEX IF NOT EXISTS `emailLogs_userId_idx`    ON `emailLogs` (`userId`);

-- -----------------------------------------------------------------------------
-- 3. auditLogs
-- Full NDIS-compliant audit trail — every invoice action is recorded
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `auditLogs` (
  `id`          INT         NOT NULL AUTO_INCREMENT,
  `userId`      INT         NOT NULL,
  `invoiceId`   INT         NOT NULL,
  `action`      VARCHAR(50) NOT NULL,
  `changes`     TEXT,
  `performedBy` TEXT,
  `timestamp`   TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `auditLogs_id` PRIMARY KEY (`id`)
);

CREATE INDEX IF NOT EXISTS `auditLogs_invoiceId_idx` ON `auditLogs` (`invoiceId`);
CREATE INDEX IF NOT EXISTS `auditLogs_userId_idx`    ON `auditLogs` (`userId`);

-- -----------------------------------------------------------------------------
-- 4. subscriptions
-- Stripe billing — one row per user, tracks plan + Stripe IDs
-- Created here so Step 3 (Stripe) has its table ready
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `subscriptions` (
  `id`                   INT          NOT NULL AUTO_INCREMENT,
  `userId`               INT          NOT NULL,
  `stripeCustomerId`     VARCHAR(255),
  `stripeSubscriptionId` VARCHAR(255),
  `stripePriceId`        VARCHAR(255),
  `plan`                 VARCHAR(50)  NOT NULL DEFAULT 'free',
  `status`               VARCHAR(50)  NOT NULL DEFAULT 'active',
  `currentPeriodEnd`     TIMESTAMP    NULL,
  `cancelAtPeriodEnd`    TINYINT(1)   NOT NULL DEFAULT 0,
  `createdAt`            TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt`            TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `subscriptions_id`     PRIMARY KEY (`id`),
  CONSTRAINT `subscriptions_userId` UNIQUE (`userId`)
);

CREATE INDEX IF NOT EXISTS `subscriptions_stripeCustomerId_idx`     ON `subscriptions` (`stripeCustomerId`);
CREATE INDEX IF NOT EXISTS `subscriptions_stripeSubscriptionId_idx` ON `subscriptions` (`stripeSubscriptionId`);

-- =============================================================================
-- Verification query — run after migration to confirm all tables exist:
-- SHOW TABLES LIKE 'paymentRequests';
-- SHOW TABLES LIKE 'emailLogs';
-- SHOW TABLES LIKE 'auditLogs';
-- SHOW TABLES LIKE 'subscriptions';
-- =============================================================================

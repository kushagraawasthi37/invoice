CREATE TABLE `paymentRequests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`invoiceId` int NOT NULL,
	`userId` int NOT NULL,
	`amount` decimal(12,2) NOT NULL,
	`method` varchar(50) NOT NULL,
	`notes` text,
	`status` varchar(50) NOT NULL DEFAULT 'Pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `paymentRequests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `emailLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`invoiceId` int NOT NULL,
	`userId` int NOT NULL,
	`recipientEmail` varchar(320) NOT NULL,
	`status` varchar(50) NOT NULL DEFAULT 'Sent',
	`sentAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `emailLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `auditLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`invoiceId` int NOT NULL,
	`action` varchar(50) NOT NULL,
	`changes` text,
	`performedBy` text,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `auditLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `paymentRequests_invoiceId_idx` ON `paymentRequests` (`invoiceId`);
--> statement-breakpoint
CREATE INDEX `paymentRequests_userId_idx` ON `paymentRequests` (`userId`);
--> statement-breakpoint
CREATE INDEX `emailLogs_invoiceId_idx` ON `emailLogs` (`invoiceId`);
--> statement-breakpoint
CREATE INDEX `emailLogs_userId_idx` ON `emailLogs` (`userId`);
--> statement-breakpoint
CREATE INDEX `auditLogs_invoiceId_idx` ON `auditLogs` (`invoiceId`);
--> statement-breakpoint
CREATE INDEX `auditLogs_userId_idx` ON `auditLogs` (`userId`);

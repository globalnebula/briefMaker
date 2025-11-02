CREATE TABLE `briefTags` (
	`id` int AUTO_INCREMENT NOT NULL,
	`briefId` int NOT NULL,
	`tagId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `briefTags_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `briefVersions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`briefId` int NOT NULL,
	`versionNumber` int NOT NULL,
	`content` text NOT NULL,
	`changedBy` int NOT NULL,
	`changeNote` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `briefVersions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `briefs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`tier` enum('tier1','tier2','tier3') NOT NULL DEFAULT 'tier1',
	`projectName` varchar(255),
	`projectBackground` text,
	`objectives` text,
	`targetAudience` text,
	`demographics` text,
	`psychographics` text,
	`painPoints` text,
	`keyInsight` text,
	`strategicAngle` text,
	`singleMindedProposition` text,
	`keyMessages` text,
	`toneOfVoice` varchar(255),
	`deliverables` text,
	`specifications` text,
	`timeline` text,
	`budget` varchar(255),
	`stakeholders` text,
	`status` enum('draft','in_review','approved','archived') NOT NULL DEFAULT 'draft',
	`version` int NOT NULL DEFAULT 1,
	`generatedFromUpload` boolean NOT NULL DEFAULT false,
	`originalBriefUrl` varchar(512),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `briefs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `insights` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`insightText` text NOT NULL,
	`category` varchar(100),
	`industry` varchar(100),
	`timesUsed` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `insights_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tags` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`color` varchar(7),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `tags_id` PRIMARY KEY(`id`),
	CONSTRAINT `tags_name_unique` UNIQUE(`name`)
);

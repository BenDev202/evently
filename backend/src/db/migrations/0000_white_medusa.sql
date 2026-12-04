CREATE TABLE `audit_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`actor_id` int NOT NULL,
	`action` varchar(150) NOT NULL,
	`entity_type` varchar(100),
	`entity_id` int,
	`old_value` longtext,
	`new_value` longtext,
	`ip_address` varchar(45),
	`created_at` datetime DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `audit_logs_id` PRIMARY KEY(`id`),
	CONSTRAINT `audit_logs_old_value_json` CHECK(JSON_VALID(`audit_logs`.`old_value`)),
	CONSTRAINT `audit_logs_new_value_json` CHECK(JSON_VALID(`audit_logs`.`new_value`))
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`slug` varchar(100) NOT NULL,
	`description` text,
	`is_active` boolean DEFAULT true,
	CONSTRAINT `categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `name` UNIQUE(`name`),
	CONSTRAINT `slug` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `check_ins` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ticket_id` int NOT NULL,
	`event_id` int NOT NULL,
	`staff_id` int NOT NULL,
	`method` enum('QR_SCAN','MANUAL_ENTRY') NOT NULL,
	`checked_in_at` datetime DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `check_ins_id` PRIMARY KEY(`id`),
	CONSTRAINT `ticket_id` UNIQUE(`ticket_id`)
);
--> statement-breakpoint
CREATE TABLE `event_staff_assignments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event_id` int NOT NULL,
	`staff_id` int NOT NULL,
	`assigned_by` int NOT NULL,
	`assigned_at` datetime DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `event_staff_assignments_id` PRIMARY KEY(`id`),
	CONSTRAINT `event_id` UNIQUE(`event_id`,`staff_id`)
);
--> statement-breakpoint
CREATE TABLE `events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizer_id` int NOT NULL,
	`category_id` int NOT NULL,
	`title` varchar(200) NOT NULL,
	`description` text,
	`banner_url` varchar(255),
	`event_date` date NOT NULL,
	`start_time` time NOT NULL,
	`end_time` time NOT NULL,
	`venue` varchar(150) NOT NULL,
	`location` varchar(150) NOT NULL,
	`capacity` int unsigned NOT NULL,
	`registered_count` int unsigned DEFAULT 0,
	`registration_opens_at` datetime NOT NULL,
	`registration_closes_at` datetime NOT NULL,
	`status` enum('DRAFT','PUBLISHED','CANCELLED','COMPLETED') DEFAULT 'DRAFT',
	`published_at` datetime,
	`cancelled_at` datetime,
	`cancellation_reason` text,
	`created_at` datetime DEFAULT CURRENT_TIMESTAMP,
	`updated_at` datetime DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `organizer_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`organization_name` varchar(150) NOT NULL,
	`contact_email` varchar(100),
	`contact_phone` varchar(20),
	`description` text,
	`location` varchar(150),
	`logo_url` varchar(255),
	`status` enum('PENDING','APPROVED','REJECTED','SUSPENDED') DEFAULT 'PENDING',
	`reviewed_by` int,
	`reviewed_at` datetime,
	`rejection_reason` text,
	`created_at` datetime DEFAULT CURRENT_TIMESTAMP,
	`updated_at` datetime DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `organizer_profiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_id` UNIQUE(`user_id`)
);
--> statement-breakpoint
CREATE TABLE `platform_settings` (
	`key` varchar(100) NOT NULL,
	`value` text,
	`updated_by` int NOT NULL,
	`updated_at` datetime DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `platform_settings_key` PRIMARY KEY(`key`)
);
--> statement-breakpoint
CREATE TABLE `registrations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`registration_reference` varchar(100) NOT NULL,
	`event_id` int NOT NULL,
	`attendee_id` int NOT NULL,
	`status` enum('CONFIRMED','CANCELLED','CHECKED_IN') DEFAULT 'CONFIRMED',
	`registered_at` datetime DEFAULT CURRENT_TIMESTAMP,
	`cancelled_at` datetime,
	`active_key` int GENERATED ALWAYS AS (IF(`status` = 'CANCELLED', NULL, `attendee_id`)) STORED,
	CONSTRAINT `registrations_id` PRIMARY KEY(`id`),
	CONSTRAINT `registration_reference` UNIQUE(`registration_reference`),
	CONSTRAINT `event_id` UNIQUE(`event_id`,`active_key`)
);
--> statement-breakpoint
CREATE TABLE `tickets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`registration_id` int NOT NULL,
	`ticket_reference` varchar(100) NOT NULL,
	`verification_token` varchar(255) NOT NULL,
	`status` enum('VALID','USED','CANCELLED','INVALIDATED') DEFAULT 'VALID',
	`issued_at` datetime DEFAULT CURRENT_TIMESTAMP,
	`used_at` datetime,
	CONSTRAINT `tickets_id` PRIMARY KEY(`id`),
	CONSTRAINT `registration_id` UNIQUE(`registration_id`),
	CONSTRAINT `ticket_reference` UNIQUE(`ticket_reference`),
	CONSTRAINT `verification_token` UNIQUE(`verification_token`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`full_name` varchar(100) NOT NULL,
	`email` varchar(100) NOT NULL,
	`phone` varchar(20),
	`password_hash` varchar(255) NOT NULL,
	`role` enum('ATTENDEE','ORGANIZER','CHECKIN_STAFF','ADMIN') NOT NULL,
	`status` enum('ACTIVE','SUSPENDED') DEFAULT 'ACTIVE',
	`last_login_at` datetime,
	`created_at` datetime DEFAULT CURRENT_TIMESTAMP,
	`updated_at` datetime DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `email` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `verification_attempts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event_id` int,
	`staff_id` int NOT NULL,
	`ticket_id` int,
	`submitted_value` varchar(255) NOT NULL,
	`result` enum('SUCCESS','ALREADY_USED','CANCELLED','INVALIDATED','INVALID','WRONG_EVENT','UNAUTHORIZED') NOT NULL,
	`created_at` datetime DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `verification_attempts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_actor_id_users_id_fk` FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `check_ins` ADD CONSTRAINT `check_ins_ticket_id_tickets_id_fk` FOREIGN KEY (`ticket_id`) REFERENCES `tickets`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `check_ins` ADD CONSTRAINT `check_ins_event_id_events_id_fk` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `check_ins` ADD CONSTRAINT `check_ins_staff_id_users_id_fk` FOREIGN KEY (`staff_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_staff_assignments` ADD CONSTRAINT `event_staff_assignments_event_id_events_id_fk` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_staff_assignments` ADD CONSTRAINT `event_staff_assignments_staff_id_users_id_fk` FOREIGN KEY (`staff_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_staff_assignments` ADD CONSTRAINT `event_staff_assignments_assigned_by_users_id_fk` FOREIGN KEY (`assigned_by`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `events` ADD CONSTRAINT `events_organizer_id_organizer_profiles_id_fk` FOREIGN KEY (`organizer_id`) REFERENCES `organizer_profiles`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `events` ADD CONSTRAINT `events_category_id_categories_id_fk` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `organizer_profiles` ADD CONSTRAINT `organizer_profiles_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `organizer_profiles` ADD CONSTRAINT `organizer_profiles_reviewed_by_users_id_fk` FOREIGN KEY (`reviewed_by`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `platform_settings` ADD CONSTRAINT `platform_settings_updated_by_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `registrations` ADD CONSTRAINT `registrations_event_id_events_id_fk` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `registrations` ADD CONSTRAINT `registrations_attendee_id_users_id_fk` FOREIGN KEY (`attendee_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `tickets` ADD CONSTRAINT `tickets_registration_id_registrations_id_fk` FOREIGN KEY (`registration_id`) REFERENCES `registrations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `verification_attempts` ADD CONSTRAINT `verification_attempts_event_id_events_id_fk` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `verification_attempts` ADD CONSTRAINT `verification_attempts_staff_id_users_id_fk` FOREIGN KEY (`staff_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `verification_attempts` ADD CONSTRAINT `verification_attempts_ticket_id_tickets_id_fk` FOREIGN KEY (`ticket_id`) REFERENCES `tickets`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `actor_id` ON `audit_logs` (`actor_id`);--> statement-breakpoint
CREATE INDEX `event_id` ON `check_ins` (`event_id`);--> statement-breakpoint
CREATE INDEX `staff_id` ON `check_ins` (`staff_id`);--> statement-breakpoint
CREATE INDEX `staff_id` ON `event_staff_assignments` (`staff_id`);--> statement-breakpoint
CREATE INDEX `assigned_by` ON `event_staff_assignments` (`assigned_by`);--> statement-breakpoint
CREATE INDEX `organizer_id` ON `events` (`organizer_id`);--> statement-breakpoint
CREATE INDEX `category_id` ON `events` (`category_id`);--> statement-breakpoint
CREATE INDEX `reviewed_by` ON `organizer_profiles` (`reviewed_by`);--> statement-breakpoint
CREATE INDEX `updated_by` ON `platform_settings` (`updated_by`);--> statement-breakpoint
CREATE INDEX `attendee_id` ON `registrations` (`attendee_id`);--> statement-breakpoint
CREATE INDEX `event_id` ON `verification_attempts` (`event_id`);--> statement-breakpoint
CREATE INDEX `staff_id` ON `verification_attempts` (`staff_id`);--> statement-breakpoint
CREATE INDEX `ticket_id` ON `verification_attempts` (`ticket_id`);
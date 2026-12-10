CREATE TABLE `auth_refresh_tokens` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`token_hash` varchar(64) NOT NULL,
	`expires_at` datetime NOT NULL,
	`revoked_at` datetime,
	`created_at` datetime DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `auth_refresh_tokens_id` PRIMARY KEY(`id`),
	CONSTRAINT `auth_refresh_tokens_token_hash` UNIQUE(`token_hash`)
);
--> statement-breakpoint
ALTER TABLE `auth_refresh_tokens` ADD CONSTRAINT `auth_refresh_tokens_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `auth_refresh_tokens_user_id` ON `auth_refresh_tokens` (`user_id`);
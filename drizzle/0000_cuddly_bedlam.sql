CREATE TABLE `bookings` (
	`slot` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`phone` text NOT NULL,
	`name` text NOT NULL,
	`car` text NOT NULL,
	`service` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `bookings_code_unique` ON `bookings` (`code`);
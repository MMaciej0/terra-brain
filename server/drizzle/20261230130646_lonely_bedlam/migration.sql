CREATE TABLE "light_schedule" (
	"id" integer PRIMARY KEY DEFAULT 1,
	"enabled" boolean NOT NULL,
	"off_at" text NOT NULL,
	"on_at" text NOT NULL,
	"time_zone" text DEFAULT 'Europe/Warsaw' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "light_schedule_single_row" CHECK ("id" = 1),
	CONSTRAINT "light_schedule_off_at_format" CHECK ("off_at" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
	CONSTRAINT "light_schedule_on_at_format" CHECK ("on_at" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
	CONSTRAINT "light_schedule_times_differ" CHECK ("off_at" <> "on_at")
);

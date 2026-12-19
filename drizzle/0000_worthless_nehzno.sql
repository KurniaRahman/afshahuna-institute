CREATE TYPE "public"."ad_placement" AS ENUM('home_middle', 'article_sidebar', 'article_bottom');--> statement-breakpoint
CREATE TYPE "public"."article_type" AS ENUM('esai', 'artikel');--> statement-breakpoint
CREATE TYPE "public"."category_module" AS ENUM('publikasi', 'katalog_kelas', 'kelas_intensif');--> statement-breakpoint
CREATE TYPE "public"."delivery_mode" AS ENUM('online', 'offline', 'hybrid');--> statement-breakpoint
CREATE TYPE "public"."inquiry_status" AS ENUM('baru', 'dihubungi', 'terkonfirmasi', 'batal');--> statement-breakpoint
CREATE TYPE "public"."inquiry_type" AS ENUM('program', 'proofreading');--> statement-breakpoint
CREATE TYPE "public"."program_group" AS ENUM('katalog_kelas', 'kelas_intensif');--> statement-breakpoint
CREATE TYPE "public"."publish_status" AS ENUM('draft', 'review', 'published');--> statement-breakpoint
CREATE TYPE "public"."registration_status" AS ENUM('open', 'limited', 'closed');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('developer', 'super_admin', 'redaktur');--> statement-breakpoint
CREATE TABLE "ad_slots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar(150) NOT NULL,
	"placement" "ad_placement" NOT NULL,
	"image_desktop_url" text NOT NULL,
	"image_mobile_url" text,
	"target_url" text NOT NULL,
	"start_date" timestamp with time zone NOT NULL,
	"end_date" timestamp with time zone NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "article_tags" (
	"article_id" uuid NOT NULL,
	"tag_id" uuid NOT NULL,
	CONSTRAINT "article_tags_article_id_tag_id_pk" PRIMARY KEY("article_id","tag_id")
);
--> statement-breakpoint
CREATE TABLE "articles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" "article_type" NOT NULL,
	"title" varchar(255) NOT NULL,
	"slug" varchar(280) NOT NULL,
	"excerpt" text NOT NULL,
	"content" text NOT NULL,
	"cover_image_url" text,
	"author_id" uuid NOT NULL,
	"guest_author_name" varchar(150),
	"guest_author_affiliation" varchar(150),
	"category_id" uuid NOT NULL,
	"event_date" date,
	"event_location" varchar(150),
	"abstract" text,
	"references_text" text,
	"pdf_url" text,
	"reading_time_minutes" integer DEFAULT 3 NOT NULL,
	"is_headline" boolean DEFAULT false NOT NULL,
	"is_editors_pick" boolean DEFAULT false NOT NULL,
	"status" "publish_status" DEFAULT 'draft' NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "articles_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(100) NOT NULL,
	"slug" varchar(120) NOT NULL,
	"module" "category_module" NOT NULL,
	"parent_id" uuid,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "inquiries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"inquiry_type" "inquiry_type" NOT NULL,
	"program_id" uuid,
	"full_name" varchar(150) NOT NULL,
	"whatsapp_number" varchar(30) NOT NULL,
	"email" varchar(150),
	"selected_mode" varchar(30),
	"document_type" varchar(100),
	"estimated_volume" varchar(80),
	"notes" text,
	"status" "inquiry_status" DEFAULT 'baru' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "programs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_type" "program_group" NOT NULL,
	"category_id" uuid NOT NULL,
	"title" varchar(220) NOT NULL,
	"slug" varchar(250) NOT NULL,
	"summary" text NOT NULL,
	"description" text NOT NULL,
	"syllabus" text,
	"instructor_name" varchar(150) NOT NULL,
	"instructor_title" varchar(180),
	"delivery_mode" "delivery_mode" NOT NULL,
	"offline_location" varchar(255),
	"schedule_info" varchar(200) NOT NULL,
	"price" integer DEFAULT 0 NOT NULL,
	"discount_price" integer,
	"badge_label" varchar(50),
	"poster_url" text,
	"registration_status" "registration_status" DEFAULT 'open' NOT NULL,
	"is_featured" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "programs_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"key" varchar(100) PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tags" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(80) NOT NULL,
	"slug" varchar(100) NOT NULL,
	CONSTRAINT "tags_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(120) NOT NULL,
	"email" varchar(150) NOT NULL,
	"password_hash" text NOT NULL,
	"role" "user_role" DEFAULT 'redaktur' NOT NULL,
	"bio" text,
	"avatar_url" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "article_tags" ADD CONSTRAINT "article_tags_article_id_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "article_tags" ADD CONSTRAINT "article_tags_tag_id_tags_id_fk" FOREIGN KEY ("tag_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "categories" ADD CONSTRAINT "categories_parent_id_categories_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inquiries" ADD CONSTRAINT "inquiries_program_id_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "public"."programs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "programs" ADD CONSTRAINT "programs_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_articles_type_status_published" ON "articles" USING btree ("type","status","published_at");--> statement-breakpoint
CREATE INDEX "idx_articles_category_id" ON "articles" USING btree ("category_id");--> statement-breakpoint
CREATE INDEX "idx_articles_headline" ON "articles" USING btree ("is_headline","status");--> statement-breakpoint
CREATE INDEX "idx_categories_module_parent" ON "categories" USING btree ("module","parent_id");--> statement-breakpoint
CREATE INDEX "idx_inquiries_status_created" ON "inquiries" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "idx_programs_group_mode_status" ON "programs" USING btree ("group_type","delivery_mode","registration_status");--> statement-breakpoint
CREATE INDEX "idx_programs_category_id" ON "programs" USING btree ("category_id");
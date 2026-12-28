Task: Build a Custom File-Based CMS for Ofogh Zamin
I have an existing multilingual Next.js application (Ofogh Zamin) currently hosted on Vercel. I plan to migrate it to a self-hosted VPS (ArvanCloud).

I want you to implement a complete custom CMS/admin dashboard inside my existing Next.js application.

1. Important Requirements
No database.
No Payload, Strapi, Sanity, or other external CMS.
No external content-management services.
Store content in JSON files.
Store uploaded images on the local filesystem.
Use Next.js API routes for content management.
Preserve the existing website design and functionality.
Support Persian (fa) and English (en).
Support RTL and LTR layouts.
Use the existing project architecture and conventions wherever possible.
2. Admin Dashboard
Create a protected /admin dashboard with the following sections:

Dashboard
Overview of content.
Number of products, articles, and pages.
Quick access to management sections.
Products
Create products.
Edit products.
Delete products.
Manage product categories.
Upload and manage product images.
Manage technical specifications.
Manage Persian and English translations.
Manage SEO metadata.
Publish/unpublish products.
Mags / Articles
Create, edit, and delete articles.
Rich-text editor.
Cover image and gallery.
Categories and tags.
Author and publication date.
Persian and English versions.
SEO metadata.
Draft/published status.
Pages
Manage About Us.
Manage Contact Us.
Support creating additional pages.
Reusable content sections and blocks.
Manage page images and SEO metadata.
Support both languages.
Header & Navigation
Edit website logo.
Manage navigation links.
Manage dropdown menus.
Support different language navigation.
Footer
Edit company information.
Phone numbers and email addresses.
Social media links.
Footer navigation.
Copyright text.
Media Library
Upload images.
Preview images.
Replace images.
Delete unused images.
Organize uploads into folders.
Support image selection from other CMS sections.
Translations
Manage existing JSON translation files.
Display translation keys in an organized interface.
Edit Persian and English values.
Identify missing translations.
Site Settings
General website settings.
SEO defaults.
Social sharing metadata.
Contact information.
3. File-Based Storage Architecture
Keep editable content outside the application deployment directory.

Suggested VPS structure:

/var/lib/ofoghzamin/ content/ fa/ pages/ products/ mags/ settings/ en/ pages/ products/ mags/ settings/ uploads/ products/ mags/ pages/ general/ backups/

Use JSON for structured content and an appropriate rich-text JSON format for article/page content.

Images must be stored locally and referenced by their relative paths.

Make the storage directory configurable using environment variables.

4. Backend Implementation
Implement secure API routes for:

Reading content.
Creating content.
Updating content.
Deleting content.
Uploading images.
Deleting images.
Managing translations.
Managing global settings.
Requirements:

Validate all incoming data.
Prevent path traversal.
Protect every administrative API endpoint.
Implement authentication and authorization.
Never allow unauthenticated filesystem access.
Use safe atomic file writes.
Create automatic backups before destructive operations.
Handle concurrent writes safely.
Never expose server filesystem paths to the browser.
5. Frontend Requirements
Modern, clean, responsive admin interface.
Tailwind CSS.
Reuse existing UI components if available.
Persian RTL and English LTR support.
Search, filtering, and pagination.
Confirmation dialogs for destructive operations.
Loading and error states.
Image previews.
User-friendly editing forms.
6. Deployment Requirements
The application will run on a self-hosted Linux VPS.

Prepare it for:

Node.js production deployment.
Nginx reverse proxy.
PM2 or systemd.
Persistent local content storage.
Persistent image storage.
GitHub-based code deployment.
IMPORTANT: GitHub deployments must NEVER overwrite user-generated content or uploaded images.

Do not assume the filesystem is writable on Vercel. This CMS is intended for the VPS deployment.

7. Development Instructions
Before implementing anything:

Inspect the existing project structure.
Identify the Next.js version and whether it uses App Router or Pages Router.
Inspect existing JSON translation files.
Inspect existing product structures and content.
Identify how the website currently handles images.
Understand the existing frontend components and styling.
Then:

Propose an implementation architecture.
Identify which existing files need modification.
Implement the CMS incrementally.
Preserve existing website functionality.
Reuse existing content structures where practical.
Avoid unnecessary dependencies.
Provide deployment and migration instructions.
Do not replace or redesign the existing public website.

The final result should be a self-hosted, multilingual, file-based CMS that allows non-technical administrators to manage every major part of the Ofogh Zamin website without editing code or JSON files manually.
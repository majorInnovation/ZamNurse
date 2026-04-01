# Application Specification

## Overview
This application is a Next.js-based workflow platform designed for nurse administrators, sellers, and general users. It provides a comprehensive dashboard, admin tools, onboarding, authentication, and resource management, with a focus on PDF material distribution and user submissions.

## Main Features
- **Authentication**: Signup, login, onboarding, and role-based access (admin, seller, user).
- **Dashboard**: Personalized dashboard for users to browse, download, save, and submit materials.
- **Admin Panel**: Manage users, institutions, materials, analytics, settings, submissions, and subscriptions.
- **Seller Portal**: Register as a seller, manage profile, submit and track materials, and view submissions.
- **PDF Viewer**: In-app PDF preview using Supabase storage (supports both public and private buckets).
- **Material Management**: Upload, browse, and download educational materials.
- **User Submissions**: Users can submit materials for review and track their status.
- **Subscriptions**: Manage and view subscription status and options.
- **Settings**: User, admin, and seller settings for account and notification preferences.

## Folder Structure
- **app/**: All Next.js routes, layouts, and pages (admin, dashboard, login, onboarding, seller, signup, subscribe, etc.).
- **components/**: Reusable React components, organized by feature and UI type.
- **hooks/**: Custom React hooks for shared logic.
- **lib/**: Utility libraries, context providers, and external service configs.
- **public/**: Static assets served directly by Next.js.
- **styles/**: Global and feature-specific CSS files.
- **pictures/**: Image assets for the project.

## User Roles
- **Admin**: Full access to admin panel, analytics, user and material management.

- **User**: Can browse, download, save, and submit materials, manage profile and subscriptions.

## Key Technologies
- **Next.js**: App routing, SSR, and static site generation.
- **React**: Component-based UI.
- **Supabase**: Authentication, storage (PDFs), and database.
- **TypeScript**: Type safety across the codebase.
- **Tailwind CSS/PostCSS**: Styling.

## Usage Flow
1. **Signup/Login**: Users register or log in, with onboarding for new users.
2. **Dashboard Access**: Users are directed to their dashboard based on role.
3. **Material Interaction**: Users can browse, preview (PDF), download, or submit materials.
4. **Admin/Seller Tools**: Admins and sellers access their respective panels for management tasks.
5. **Settings & Subscriptions**: Users manage their account and subscription preferences.

## Security & Access
- Private and public buckets for PDF storage.
- Role-based access control for routes and features.
- Secure download and preview of materials using signed URLs or public links.

## Extensibility
- Modular component and folder structure for easy feature addition.
- Hooks and utility libraries for shared logic.

---
This spec provides a high-level overview of the application's architecture, features, and user experience. For detailed implementation, refer to the README files in each folder and the codebase documentation.
##purpose of app:
to provide study materials for nurses:
-if a nurse has a subscription they can dowload the material and be able to view it onlie within the app
-if a user subscribed users can only preview the documents onlie view the maaterial online within the app ad cannot download for offline access.
-a user should be able to sell(submit) material to the admin upon which if the admin deams it valid publishes it to the app and the user recieves a submission approved notification and recieves payment for the material which will be done by admin...note no payment apis will be used but a notification when the paymet is done will sent by the admin to the user.
-users will send screenshots of the payment reciepts to the admin via the subscription page were they will also choose their subscription package ad will recieve a notification from admin when subscription is approve. the admin will recieve this information and verify the reciept upon which the admin will either approve the subscription or deny...note if the admin denies the paymet subsription request they should be able to also send a comment to the user on why subscription was denied
-the analytics page in the admin dashboard should show live data from the database
-the admin should set the subscription prices from the admin dashboard
-after approval or denial of subscription the admi should be able to delet the reciept that was zent by the user from the database
-all pages and features should show live data from the database
-a user should e able to save a material and find it on the saved page.
-
##CRITICAL RULES (DO NOT VIOLATE):

DO NOT introduce new architectures, abstractions, services, or libraries

DO NOT refactor unrelated files

DO NOT change existing folder structure

DO NOT implement frontend-only logic

EVERY feature must work END-TO-END:

Frontend (React / Next.js)

Supabase database (tables, storage, RLS)

Admin dashboard logic (if applicable)

Follow the existing code style, patterns, and naming exactly

If a change touches UI, ensure the backend and Supabase logic fully supports it

If something already exists, FIX it — do not recreate it
always use SOLID principles
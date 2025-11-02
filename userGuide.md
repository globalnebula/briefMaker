# AdBrief Studio User Guide

**Website URL:** Available after deployment via the Publish button  
**Purpose:** Create professional advertising briefs with AI assistance, from scratch or by enhancing rough drafts.  
**Access:** Login required for all features.

---

## Powered by Manus

AdBrief Studio is built on cutting-edge technology designed for professional strategists and creative directors. The platform leverages **React 19** with **TypeScript** for a robust frontend experience, powered by **shadcn/ui** component library and **Tailwind CSS 4** for modern, responsive design. The backend runs on **Express 4** with **tRPC 11** for type-safe API communication, ensuring seamless data flow between client and server.

Data is stored securely in a **MySQL/TiDB** database with **Drizzle ORM** for efficient schema management. Authentication is handled through **Manus OAuth** with JWT-based session management. The AI generation features utilize advanced **large language models** with structured JSON schema outputs for consistent, high-quality brief generation.

**Deployment:** Auto-scaling infrastructure with global CDN ensures fast load times and reliable access worldwide, with automatic SSL certificates and continuous deployment from your codebase.

---

## Using Your Website

AdBrief Studio offers two primary ways to create professional advertising briefs:

**Creating from Scratch:** Click "Start from Scratch" on the dashboard. Answer guided questions about your project name, product description, target audience, and campaign objectives. Select your brief tier (Tier 1 for full campaigns, Tier 2 for executions, Tier 3 for edits). Click "Generate Brief with AI" and watch as the system creates a comprehensive brief with insights, strategic angles, and single-minded propositions. Review the generated content and click "Save Brief" to add it to your collection.

**Uploading and Enhancing:** Click "Upload & Enhance" on the dashboard. Paste your rough brief content into the text area—include any information you have about the project, audience, or objectives. Click "Enhance with AI" and the system analyzes your content, extracts key information, and transforms it into a polished professional document with strategic depth. Review the enhanced brief and click "Save Brief" when satisfied.

**Managing Your Briefs:** Navigate to "All Briefs" to view your complete collection. Use the search bar to find specific briefs by name or project. Filter by status (Draft, In Review, Approved, Archived) or tier level. Click any brief card to view full details. Use "Edit" to modify any section, update status, or change tier classification. Click "Export" to download your brief as a text file. Use "Delete" to remove briefs you no longer need.

---

## Managing Your Website

Access the **Management UI** panel on the right side of your screen to control all aspects of your website:

**Settings → General:** Update your website name and logo by modifying "VITE_APP_TITLE" and "VITE_APP_LOGO" environment variables. These changes appear across the entire application.

**Settings → Domains:** Customize your auto-generated domain prefix (xxx.manus.space) or bind your own custom domain for professional branding.

**Database Panel:** View, add, edit, or delete records directly through the visual database interface. Access full connection information in the bottom-left settings panel (remember to enable SSL for secure connections).

**Dashboard Panel:** Monitor your website status, control visibility settings, and view analytics including unique visitors and page views after publishing.

**Preview Panel:** Test your website in real-time with persistent login states. All changes appear immediately in the preview window.

---

## Next Steps

Talk to Manus AI anytime to request changes or add features. You can ask for new functionality like collaborative commenting, approval workflows, advanced analytics, or integration with external tools.

Ready to share your work? Click the **Publish** button in the Management UI header to deploy your website to production. Your advertising brief creation tool will be live and accessible to your team within moments.

Start creating your first brief today and experience how AI assistance elevates strategic planning and creative briefing to world-class standards.

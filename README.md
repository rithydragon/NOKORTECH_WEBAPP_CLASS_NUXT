# NOKORTECH LMS (Web App)

A Nuxt 3 web application for managing classes and teaching operations. This project provides an admin-facing interface for academic workflows such as authentication, class/department setup, enrollment, attendance, schedules, scoring, user management, and related school operations.

## Features

- Authentication and protected routes
- Class, department, and teaching management
- Student enrollment, attendance, daily schedule, and scoring entry
- User/profile management and role/privilege pages
- Library and Telegram setup modules
- Multi-language support (English and Khmer)
- Responsive UI built with Tailwind CSS and Nuxt UI

## Tech Stack

- [Nuxt 3](https://nuxt.com/) (Vue 3, SPA mode: `ssr: false`)
- [Pinia](https://pinia.vuejs.org/) for state management
- [Nuxt UI](https://ui.nuxt.com/) + [Tailwind CSS](https://tailwindcss.com/)
- [@nuxtjs/i18n](https://i18n.nuxtjs.org/) for localization
- [Axios](https://axios-http.com/) for API requests
- Chart.js, VueUse, Headless UI, and other utility libraries (see `package.json`)

## Prerequisites

- Node.js 18+ (LTS recommended)
- npm (or another Node package manager)

## Getting Started

1. Clone the repository:

```bash
git clone <your-repo-url>
cd NOKORTECH_WEBAPP_CLASS_NUXT
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the project root:
```env
APP_NAME=NOKOR TECH
BASE_URL=http://localhost:3000
API_BASE_URL=http://localhost:3000
```

> Adjust `BASE_URL` and `API_BASE_URL` to point to your backend/API environment.

4. Start the development server:

```bash
npm run dev
```

The app runs at `http://localhost:3000` by default (configured in `nuxt.config.ts`).

## Available Scripts

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build locally
npm run generate   # Generate static output (if applicable)
```

## Project Structure

```text
assets/        # Global styles and assets
components/    # Reusable Vue components
composables/   # Reusable composition functions
i18n/          # Localization config/messages
layouts/       # App layouts
middleware/    # Route middleware (e.g. auth)
pages/         # File-based routes/views
plugins/       # Nuxt plugins
public/        # Static public files
server/        # Server-side code (Nitro)
stores/        # Pinia stores
utils/         # Utility helpers
nuxt.config.ts # Nuxt configuration
```

## Configuration

Runtime configuration is defined in `nuxt.config.ts`:

- `APP_NAME` - application display name
- `BASE_URL` - public app/base URL
- `API_BASE_URL` - backend API base URL

Other integrations (analytics, fonts, icons, etc.) are also configured in `nuxt.config.ts`. Review and replace project-specific values before publishing or deploying your own instance.

## Deployment

Build the application:

```bash
npm run build
```

Run the production server:

```bash
node .output/server/index.mjs
```

A PM2 example configuration is included in `ecosystem.config.cjs`.

## Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/your-feature`)
3. Commit your changes
4. Push to your branch and open a Pull Request

Please keep changes focused and include a clear description of the problem and solution.

## License

No license file is currently included in this repository. If you plan to distribute this project as open source, add a `LICENSE` file (for example, MIT, Apache-2.0, or GPL-3.0) and update this section.

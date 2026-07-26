# Frontend folder structure

This is the current frontend layout for the project. Each folder has a clear purpose:

- `src/` contains the main application code.
- `components/` holds reusable UI pieces like the auth form and sidebar.
- `pages/` contains the top-level screens such as the home page and settings page.
- `context/` stores React context providers, including authentication state.
- `hooks/` contains custom hooks used across the app.
- `layouts/` holds layout wrappers like the dashboard shell.
- `lib/` is for shared helper modules, including prompt and Supabase utilities.
- `services/` keeps API and backend-facing logic separate from UI components.
- `public/` and `assets/` store static files and images.
- The root files like `package.json`, `vite.config.js`, and `.env` configure the app and environment.

```text
frontend/
├── .env
├── .gitignore
├── dist/
├── eslint.config.js
├── index.html
├── node_modules/
├── package-lock.json
├── package.json
├── public/
├── README.md
├── vite.config.js
└── src/
    ├── App.css
    ├── App.jsx
    ├── index.css
    ├── main.jsx
    ├── routes.jsx
    ├── assets/
    ├── components/
    │   ├── AuthForm.jsx
    │   └── Sidebar.jsx
    ├── context/
    │   └── AuthContext.jsx
    ├── hooks/
    │   └── useAuth.js
    ├── layouts/
    │   └── DashboardLayout.jsx
    ├── lib/
    │   ├── prompts.js
    │   └── supabase.js
    ├── pages/
    │   ├── HomePage.jsx
    │   └── SettingsPage.jsx
    └── services/
        ├── promptsService.js
        └── supabaseClient.js
```

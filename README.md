# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Store data and management

The store catalog is maintained in [Sadoon-Data-Content](https://github.com/Sadoon-Clothes/Sadoon-Data-Content) as `storeData.json`. The backend serves and updates that JSON file; the website and Flutter management app use the backend API. Review email addresses are stored privately by the backend and never added to the public catalog.

Products use an ISO `createdAt` timestamp. The "New" badge is shown for 30 days after that date. Products created through `productService.create()` receive the timestamp automatically.

## Local development

1. The backend is maintained separately in [clothes-backend](https://github.com/Sadoon-Clothes/clothes-backend). Clone it into this project's `backend/` folder if it is not already present.
2. Copy `backend/.env.example` to `backend/.env` and set a strong `ADMIN_PASSWORD`.
3. From `backend/`, run `npm run dev`. By default, the API reads `D:\Documents\Projects\clothes-data\storeData.json`.
4. From the project root, run `npm run dev`. The default API URL is `https://clothes-backend-three.vercel.app/api`; use `VITE_API_URL=http://localhost:3001/api` to point local development to a local backend.
5. Run the Flutter manager from `D:\Documents\Projects\clothes-app-manage`; it uses the deployed API by default. For local API development, set `API_BASE_URL=http://localhost:3001/api`.

The backend is deployed at `https://clothes-backend-three.vercel.app`. Push backend updates to its GitHub repository to trigger a Vercel deployment. Vercel reads the catalog from the public data repository; writing catalog changes and reviews requires the backend-only `GITHUB_TOKEN`. Private review emails use temporary Vercel storage and are not guaranteed to persist across deployments or function instances.

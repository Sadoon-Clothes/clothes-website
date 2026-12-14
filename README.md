# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Store data

The store catalog is maintained in the public [Sadoon-Data-Content repository](https://github.com/Sadoon-Clothes/Sadoon-Data-Content) as `storeData.json`. The website loads it from GitHub when the app starts. Keep customer, order, and other private information out of this repository.

Products use an ISO `createdAt` timestamp. The "New" badge is shown for 30 days after that date. Products created through `productService.create()` receive the timestamp automatically.

## Backend workspace

`backend/` is reserved for future backend work. Local environment files, database files, and `backend/data/` are excluded from Git.

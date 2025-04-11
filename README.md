# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Getting Started

To run this project locally:

1.  **Set up environment variables:**
    Create a `.env` file in the root of the project and add the following required environment variables:
    ```dotenv
    VITE_GEMINI_API_KEY=YOUR_API_KEY_HERE
    VITE_SPEECHMATICS_API_KEY=YOUR_API_KEY_HERE
    ```
    Replace `YOUR_API_KEY_HERE` with your actual API keys. You may need additional variables depending on the features you intend to use; refer to `.env.example` (if available) or the project documentation for others.

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Place required files:**
    Ensure you have `lab.pdf` and `journal.pdf` files inside the `public/` directory. These are needed for certain features of the application. The endpoint `http://localhost:5173/load-mock` uses this data to skip the preconsultation flow. 
 
4.  **Start the development server:**
    ```bash
    npm run dev
    ```
    This will start the Vite development server, typically available at `http://localhost:5173`.

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript and enable type-aware lint rules. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

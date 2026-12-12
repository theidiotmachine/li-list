import { type Config } from "tailwindcss";

export default {
  content: [
    "{routes,islands,components,worker}/**/*.{ts,tsx,js,jsx}",
  ],
} satisfies Config;

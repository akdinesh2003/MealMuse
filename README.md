# MealMuse 🍽️✨

*Your pantry. Your plan. Your magic.*

MealMuse is an intelligent meal planning application designed to make your culinary life easier, more creative, and more enjoyable. It combines smart pantry tracking with generative AI to provide a personalized cooking experience.

![MealMuse Screenshot](https://picsum.photos/1200/600?random=1)
*<p align="center">A placeholder image of the beautiful MealMuse interface.</p>*

---

## 🌟 Core Features

-   **Pantry Intelligence**: Keep a digital inventory of your ingredients, track their shelf life, and know what you have at a glance.
-   **Mood-Based Meal Suggestions**: Feeling cozy, energetic, or calm? Get recipe ideas from a generative AI that are perfectly tailored to your mood and the ingredients you already own.
-   **Drag-and-Drop Meal Planner**: Effortlessly schedule your meals for the week with a simple and intuitive drag-and-drop interface.
-   **Gamified Cooking Experience**: Stay motivated with cooking streaks, unlock achievement badges, and challenge yourself with "Mystery Meal" modes.
-   **Automatic Grocery Lists**: Your shopping list is automatically generated based on the meals you've planned and the ingredients you're missing.
-   **Local Recipe Builder**: Create, save, and manage your own custom recipes with detailed steps and timers, all stored locally.
-   **Encouraging Affirmations**: Receive uplifting affirmations at just the right moments to make your cooking experience a positive and joyful one.

## 🚀 Tech Stack

This project is built with a modern, robust, and scalable tech stack:

-   **Framework**: [Next.js](https://nextjs.org/) (App Router)
-   **UI Library**: [React](https://reactjs.org/)
-   **AI/Generative**: [Google's Genkit](https://firebase.google.com/docs/genkit)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **Components**: [shadcn/ui](https://ui.shadcn.com/)
-   **State Management**: React Context with `useReducer`

---

## ⚙️ Getting Started

Follow these instructions to set up and run the project on your local machine.

### Prerequisites

Make sure you have the following installed:
-   [Node.js](https://nodejs.org/en/) (v18 or later recommended)
-   [npm](https://www.npmjs.com/) or another package manager like [yarn](https://yarnpkg.com/) or [pnpm](https://pnpm.io/)

### 1. API Key Configuration

This project uses Google's Generative AI (Genkit) for its intelligent features. To use them, you must provide your own API key.

**❗️ IMPORTANT:** The AI-powered features will not work without a valid API key.

1.  Sign in to [Google AI Studio](https://aistudio.google.com/).
2.  Create a new API key.
3.  In the project's root directory, create a new file named `.env` by copying the existing `.env` file if it doesn't already contain the key.
4.  Add your API key to the `.env` file like this:

    ```bash
    GEMINI_API_KEY="YOUR_API_KEY_HERE"
    ```

### 2. Install Dependencies

Navigate to the project directory and install the required packages.

```bash
npm install
```

### 3. Run the Development Server

You will need to run two separate processes in two different terminal windows to have the full application experience.

**In your first terminal**, run the Next.js frontend:

```bash
npm run dev
```

This will start the web application, usually on `http://localhost:9002`.

**In your second terminal**, run the Genkit AI flows:

```bash
npm run genkit:dev
```

This starts the Genkit development server, which your Next.js application communicates with to provide AI features.

### 4. Build for Production

To create a production-ready build of the application, run:

```bash
npm run build
```

And to start the production server, run:

```bash
npm start
```

---

## 📂 Project Structure

A brief overview of the key directories:

-   `/src/app`: Contains the main pages and layout of the application (using Next.js App Router).
-   `/src/ai`: Holds all the Genkit-related code, including AI flows and prompts.
-   `/src/components`: Contains all the reusable React components, including UI elements from shadcn/ui.
-   `/src/contexts`: Includes the React Context for global state management.
-   `/src/lib`: Contains helper functions, type definitions, and the core state management logic.

---

## ✍️ Author

This project was created by:

**Dinesh A** - [https://github.com/akdinesh2003/MealMuse](https://github.com/akdinesh2003/MealMuse)

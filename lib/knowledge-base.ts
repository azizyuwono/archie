/**
 * Knowledge Base for Intelligent Context Injection
 * Maps specific technologies to "God-Tier" best practices and architectural constraints.
 */

export interface StackRule {
  keywords: string[];
  rules: string[];
}

export const KNOWLEDGE_BASE: StackRule[] = [
  // --- FRAMEWORKS ---
  {
    keywords: ["next.js", "nextjs", "next"],
    rules: [
      "Use **App Router** (app/) exclusively. No `pages/` directory.",
      "Prefer **Server Components** by default. Use 'use client' only for interactivity.",
      "Use **Server Actions** for data mutations. Avoid API routes for simple CRUD.",
      "Fetch data directly in Server Components using `await fetch()`. Avoid `useEffect` for data fetching."
    ]
  },
  {
    keywords: ["react native", "expo"],
    rules: [
      "Use **Expo** for cross-platform features unless native modules required.",
      "Use **React Navigation** v6+ for routing.",
      "Optimize images with `expo-image` and lazy loading.",
      "Use **Expo Router** (file-based) if available.",
      "Handle offline scenarios with AsyncStorage or MMKV."
    ]
  },
  {
    keywords: ["flutter"],
    rules: [
      "Strict **Clean Architecture**: Presentation, Domain, Data layers.",
      "Use **Riverpod 2.0+** with `Notifier`/`AsyncNotifier` and `riverpod_generator`.",
      "Use **Dio** for networking (interceptors, transformers). NO `http` package.",
      "Use **GoRouter** for declarative routing.",
      "Use **Freezed** & **JsonSerializable** for immutable data models.",
      "Use **Material 3** theming exclusively.",
      "NO `dynamic` types. Enforce strict typing."
    ]
  },
  {
    keywords: ["react", "vite"],
    rules: [
      "Use **TanStack Query** (React Query) for server state management.",
      "Use **Zustand** for global client state.",
      "Ensure proper component composition to avoid Prop Drilling.",
      "Use `lucide-react` for icons."
    ]
  },
  {
    keywords: ["vue", "nuxt"],
    rules: [
      "Use **Composition API** exclusively (<script setup>).",
      "Use **Pinia** for state management.",
      "Use **Nuxt 3** features: auto-imports, file-based routing."
    ]
  },
  {
    keywords: ["svelte", "sveltekit"],
    rules: [
      "Use **SvelteKit** for routing and SSR.",
      "Use stores for reactive global state (writable, derived, readable).",
      "Leverage Svelte's built-in transitions and animations.",
      "Use `+page.server.ts` for server-side data loading."
    ]
  },
  {
    keywords: ["astro"],
    rules: [
      "Use **Islands Architecture** - ship zero JS by default.",
      "Use `client:load` directives sparingly.",
      "Prefer static generation, use SSR only when needed.",
      "Use Content Collections for type-safe markdown/MDX."
    ]
  },

  // --- MOBILE NATIVE ---
  {
    keywords: ["swift", "swiftui", "ios"],
    rules: [
      "Use **SwiftUI** for modern iOS apps (iOS 15+).",
      "Use `@StateObject` for owned objects, `@ObservedObject` for passed objects.",
      "Use `async/await` for concurrency, avoid completion handlers.",
      "Follow Apple's Human Interface Guidelines."
    ]
  },
  {
    keywords: ["kotlin", "jetpack compose", "android"],
    rules: [
      "Use **Jetpack Compose** for modern Android UI.",
      "Use **ViewModel** for state management.",
      "Use **Coroutines** and Flow for async operations.",
      "Follow Material Design 3 guidelines."
    ]
  },

  // --- BACKEND FRAMEWORKS ---
  {
    keywords: ["express", "express.js"],
    rules: [
      "Use **async/await** with error handling middleware.",
      "Use **Helmet** for security headers.",
      "Use **Zod** or **Joi** for request validation.",
      "Structure routes in separate modules (by domain/feature)."
    ]
  },
  {
    keywords: ["nestjs"],
    rules: [
      "Use **Modules** for feature organization.",
      "Use **Dependency Injection** extensively.",
      "Use **Class Validators** with DTOs for validation.",
      "Use **Swagger** decorators for API documentation."
    ]
  },
  {
    keywords: ["fastapi", "python"],
    rules: [
      "Use `Pydantic` v2 for data validation.",
      "Use `async/await` for all IO-bound operations.",
      "Use Type Hints strictly."
    ]
  },
  {
    keywords: ["django"],
    rules: [
      "Use **Django Rest Framework** for APIs.",
      "Use **Class-Based Views** for complex logic.",
      "Use **Celery** for background tasks.",
      "Enable Django's security middleware."
    ]
  },
  {
    keywords: ["go", "golang", "gin"],
    rules: [
      "Use **Gin** or **Echo** for HTTP routing.",
      "Use **goroutines** with proper error handling.",
      "Use `context.Context` for request-scoped values.",
      "Use **sqlc** or **GORM** for database access."
    ]
  },

  // --- DATABASES & ORMS ---
  {
    keywords: ["prisma"],
    rules: [
      "Use Prisma Schema for type-safe database models.",
      "Use `prisma migrate` for schema changes.",
      "Use `prisma.$transaction` for atomic operations.",
      "Enable **query logging** in development."
    ]
  },
  {
    keywords: ["drizzle", "drizzle-orm"],
    rules: [
      "Use Drizzle ORM for type-safe SQL queries.",
      "Prefer raw SQL for complex queries.",
      "Use migrations for schema changes.",
      "Use prepared statements for performance."
    ]
  },
  {
    keywords: ["postgresql", "postgres"],
    rules: [
      "Use **indexes** on foreign keys and frequently queried columns.",
      "Use **JSONB** for semi-structured data.",
      "Use **Connection Pooling** (PgBouncer or built-in).",
      "Enable **Row Level Security (RLS)** for multi-tenant apps."
    ]
  },
  {
    keywords: ["mongodb", "mongoose"],
    rules: [
      "Use **Mongoose** for schema validation.",
      "Use **Indexes** on frequently queried fields.",
      "Use **Aggregation Pipeline** for complex queries.",
      "Use **Transactions** for multi-document operations."
    ]
  },

  // --- BACKEND / BASS ---
  {
    keywords: ["supabase"],
    rules: [
      "Use **Supabase SSR Auth Helpers** for cookie handling.",
      "Enable **Row Level Security (RLS)** policies on ALL tables.",
      "Use `supabase-js` v2+.",
      "Never expose the `service_role` key on the client."
    ]
  },
  {
    keywords: ["firebase"],
    rules: [
      "Use Modular SDK (v9+). Tree-shake unused features.",
      "Use Firestore Security Rules for logic enforcement.",
      "Prefer Cloud Functions v2 for server-side logic."
    ]
  },

  // --- API TYPES ---
  {
    keywords: ["trpc"],
    rules: [
      "Use **tRPC** for end-to-end type safety.",
      "Use **Zod** for input validation.",
      "Use **React Query** on the client.",
      "Organize routers by feature/domain."
    ]
  },
  {
    keywords: ["graphql", "apollo"],
    rules: [
      "Use **Apollo Server** v4+.",
      "Use **DataLoader** to prevent N+1 queries.",
      "Use **Schema-first** or **Code-first** consistently.",
      "Implement proper error handling and logging."
    ]
  },

  // --- STYLING ---
  {
    keywords: ["tailwind", "tailwindcss"],
    rules: [
      "Use `clsx` and `tailwind-merge` for conditional classes.",
      "Use **CSS Variables** for theme colors (e.g., `bg-primary` instead of `bg-blue-500`).",
      "Avoid `@apply` in CSS files unless creating reusable complex utilities."
    ]
  },
  {
    keywords: ["shadcn", "shadcn/ui", "radix"],
    rules: [
      "Do not modify component primitives directly. Wrap them or use `cn()` overrides.",
      "Keep standard accessible patterns from Radix."
    ]
  },

  // --- GENERAL ---
  {
    keywords: ["typescript", "ts"],
    rules: [
      "Enable `strict` mode in tsconfig.json.",
      "Avoid `any` - use `unknown` or proper types.",
      "Use `interface` for object shapes, `type` for unions/intersections.",
      "Use `satisfies` operator for type narrowing (TS 4.9+)."
    ]
  },
  {
    keywords: ["electron"],
    rules: [
      "Use **IPC** (Inter-Process Communication) for main-renderer communication.",
      "Use **contextBridge** for secure preload scripts.",
      "Enable **nodeIntegration: false** and **contextIsolation: true**.",
      "Use **electron-builder** for packaging."
    ]
  },
  {
    keywords: ["tauri"],
    rules: [
      "Use **Tauri Commands** for Rust backend communication.",
      "Keep bundle size small - Tauri's strength.",
      "Use **tauri-plugin** ecosystem for common features.",
      "Use system tray and native menus where appropriate."
    ]
  }
];

/**
 * Detects relevant rules based on the user's tech stack input string.
 */
export function detectStackRules(techStackInput: string): string[] {
  if (!techStackInput) return [];

  const lowerStack = techStackInput.toLowerCase();
  const activeRules: Set<string> = new Set();

  KNOWLEDGE_BASE.forEach(entry => {
    // Check if any keyword matches
    const isMatch = entry.keywords.some(keyword => lowerStack.includes(keyword));
    
    if (isMatch) {
      entry.rules.forEach(rule => activeRules.add(rule));
    }
  });

  return Array.from(activeRules);
}

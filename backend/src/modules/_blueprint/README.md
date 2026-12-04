# Module Blueprint (Template)

**DO NOT IMPORT FROM THIS FOLDER.** This folder is the structural template for creating new modules in `eventhub-backend`. It follows a **Layered Architecture** pattern to keep modules scalable, testable, and consistent.

---

## Folder Structure Breakdown

| File | Layer | Responsibility |
| :--- | :--- | :--- |
| `_blueprint.routes.ts` | **Entry** | Defines HTTP endpoints and maps them to controllers. |
| `_blueprint.controller.ts` | **HTTP** | Handles `req` and `res`. Validates input and sends status codes. |
| `_blueprint.service.ts` | **Logic** | Business rules; orchestrates data flow. |
| `_blueprint.repo.ts` | **Data** | The only place allowed to run **Drizzle ORM** queries. |
| `_blueprint.types.ts` | **Meta** | Zod schemas and TypeScript types for the module. |
| `_blueprint.utils.ts` | **Helpers** | Module-specific helpers. |

---

## How to Create a New Module

Use the generator (it copies this folder and renames everything for you):

```bash
npm run gen:module events
```

This creates `src/modules/events/` with files named `event.*.ts` (the folder stays plural, files are singular).

Then:

1. Update the Zod schemas in `event.types.ts`.
2. Add the table in `src/db/schemas/` and use it in `event.repo.ts`.
3. Register the routes in `src/app_routes.ts`:

   ```typescript
   import eventRoutes from "@/modules/events/event.routes.js";
   router.use("/events", eventRoutes);
   ```

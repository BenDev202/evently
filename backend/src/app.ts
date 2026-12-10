import express from "express";
import cors from "cors";
import helmet from "helmet";

import routes from "@/app_routes.js";
import authRoutes from "@/modules/auth/auth.routes.js";
import { errorHandler } from "@/middlewares/error.middleware.js";
import { corsOptions } from '@/config/cors.js';
import { specs, swaggerUi } from '@/config/swagger-doc.js';

const app = express();

// Middleware
app.use(express.json());
app.use(cors(corsOptions));
app.use(helmet());

// Routes
app.use("/api/v1", routes);
app.use("/api/auth", authRoutes);


// Healthcheck
app.get("/health", (_req, res) => {
    const now = new Date();
    res.json({
        status: "ok",
        currentTime: now.toISOString(),
    });
});

app.get("/", (_req, res) => {
    const now = new Date();
    res.json({
        status: "ok",
        currentTime: now.toISOString(),
    });
});


app.use('/api/documentation', swaggerUi.serve, swaggerUi.setup(specs));



//GLobal Error Handler
app.use(errorHandler);


export default app;

import { Router } from "express";
import authRoutes from "@/modules/auth/auth.routes.js";

const router = Router();

router.use("/auth", authRoutes);

// Generate additional modules with: npm run gen:module <name>
// router.use("/users", userRoutes);
// router.use("/organizers", organizerRoutes);
// router.use("/categories", categoryRoutes);
// router.use("/events", eventRoutes);
// router.use("/registrations", registrationRoutes);
// router.use("/tickets", ticketRoutes);
// router.use("/checkin", checkinRoutes);
// router.use("/staff", staffRoutes);
// router.use("/reports", reportRoutes);
// router.use("/admin", adminRoutes);

export default router;

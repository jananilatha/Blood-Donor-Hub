import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import donorsRouter from "./donors.js";
import dashboardRouter from "./dashboard.js";
import publicRouter from "./public.js";
import requestsRouter from "./requests.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(publicRouter);
router.use(donorsRouter);
router.use(dashboardRouter);
router.use(requestsRouter);

export default router;

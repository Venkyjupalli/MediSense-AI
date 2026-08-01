import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import doctorsRouter from "./doctors";
import symptomsRouter from "./symptoms";
import appointmentsRouter from "./appointments";
import tipsRouter from "./tips";
import dashboardRouter from "./dashboard";
import openaiRouter from "./openai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(doctorsRouter);
router.use(symptomsRouter);
router.use(appointmentsRouter);
router.use(tipsRouter);
router.use(dashboardRouter);
router.use(openaiRouter);

export default router;

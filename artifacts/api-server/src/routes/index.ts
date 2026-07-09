import { Router, type IRouter } from "express";
import healthRouter from "./health";
import menuRouter from "./menu";
import translateRouter from "./translate";

const router: IRouter = Router();

router.use(healthRouter);
router.use(menuRouter);
router.use(translateRouter);

export default router;

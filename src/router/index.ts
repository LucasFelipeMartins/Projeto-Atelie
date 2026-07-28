import { Router } from "express";
import * as pageController from "../controllers/pageController";
import searchRouter from "./searchRouter";

const router = Router();

router.get('/', pageController.home)
router.use('/', searchRouter)
router.get('/login', pageController.login)
router.get('/favoritos', pageController.favoritos)



export default router
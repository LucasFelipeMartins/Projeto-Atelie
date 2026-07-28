import { Router } from "express";
import * as pageController from "../controllers/pageController";
import * as buscaController  from "../controllers/buscaController";

const searchRouter = Router();

searchRouter.get('/todos', buscaController.todos)
searchRouter.get('/roupasPet', buscaController.roupas)
searchRouter.get('/toalhas', buscaController.toalhas)
searchRouter.get('/bolsas', buscaController.bolsas)
searchRouter.get('/busca', buscaController.busca)

export default searchRouter
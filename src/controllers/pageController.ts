import { RequestHandler } from "express";
import { produtos } from "../model/produtos";

export const home: RequestHandler = async (req, res) => {
    try {
        const list = await produtos.getall();
        const produtosJson = JSON.stringify(list);

        res.render("pages/index", {
            produtosJson
        });
    } catch (error) {
        console.error("Erro no home controller:", error);
        res.render("pages/index", {
            produtosJson: "[]"
        });
    }
};

export const favoritos: RequestHandler = async (req, res) => {
    try {
        const list = await produtos.getall();
        const produtosJson = JSON.stringify(list);

        res.render("pages/favoritos", {
            produtosJson
        });
    } catch (error) {
        console.error("Erro no favoritos controller:", error);
        res.render("pages/favoritos", {
            produtosJson: "[]"
        });
    }
};

export const login: RequestHandler = async (req, res) => {
    res.render("pages/login");
};

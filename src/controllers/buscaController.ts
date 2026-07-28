import { RequestHandler } from "express";
import ProdutoModel, { produtos } from "../model/produtos";

export const busca:RequestHandler = ( async (req, res) => {

    let query:string = req.query.q as string;

    if(!query){
        res.redirect('/');
        return;
    }

    let list = await produtos.getName(query);
    const produtosJson = JSON.stringify(list);

    res.render('pages/index', {
        produtosJson,
        query
    })

})

export const todos: RequestHandler = async (req, res) => {
    const list = await produtos.getall();
    const produtosJson = JSON.stringify(list);

    res.render("pages/index",{
        produtosJson
    });
};

export const roupas: RequestHandler = async (req, res) => {
    const list = await produtos.getProdutos("Roupas");
    const produtosJson = JSON.stringify(list);

    res.render("pages/index",{
        produtosJson
    });
};

export const toalhas: RequestHandler = async (req, res) => {
    const list = await produtos.getProdutos("Toalhas");
    const produtosJson = JSON.stringify(list);

    res.render("pages/index", {
        produtosJson
    });
};

export const bolsas: RequestHandler = async (req, res) => {
    const list = await produtos.getProdutos("Bolsas");
    const produtosJson = JSON.stringify(list);

    res.render("pages/index", {
        produtosJson
    });
}

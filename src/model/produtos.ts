import { Produto, typeProduct } from "../types/typesProduct";
import { model, connection, Schema, Model, models } from "mongoose";

const schema = new Schema<Produto>({
    nome: { type: String, required: true },
    descricao: { type: String },
    categoria: { type: String, required: true },
    preco: { type: Number, required: true },
    desconto: { type: Number },
    imagem: { type: [String], required: true }
});

const modelName = "Produto";

// Garante que o modelo seja tipado corretamente e não seja recriado se já existir
const ProdutoModel: Model<Produto> = models[modelName] || model<Produto>(modelName, schema, );

export default ProdutoModel;

export const produtos = {
    getall: async (): Promise<Produto[]> => {
        try {
            return await ProdutoModel.find();
        } catch (error) {
            console.error("Erro ao buscar todos os produtos:", error);
            return []; // Retorna vazio para não quebrar a página
        }
    },

    getProdutos: async (categoria: typeProduct): Promise<Produto[]> => {
        try {
            return await ProdutoModel.find({ categoria: categoria });
        } catch (error) {
            console.error(`Erro ao buscar produtos da categoria ${categoria}:`, error);
            return [];
        }
    },

    getName: async (nome: string): Promise<Produto[]> => {
        try {
            const escaped = nome.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            return await ProdutoModel.find({ nome: { $regex: escaped, $options: "i" } });
        } catch (error) {
            console.error(`Erro ao buscar produto pelo nome ${nome}:`, error);
            return [];
        }
    }
};
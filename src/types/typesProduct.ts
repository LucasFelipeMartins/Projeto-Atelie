export type typeProduct = "Roupas" | "Toalhas" | "Bolsas";

export type Produto = {
	id: string,
	nome: string,
	descricao: string,
	categoria: typeProduct,
	preco: number,
	desconto: number,
	imagem: string[]
};
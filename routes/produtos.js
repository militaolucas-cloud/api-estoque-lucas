const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const dataFile = path.join(__dirname, '..', 'data', 'produtos.json');

// Lê a lista de produtos do arquivo JSON local
function lerProdutos() {
  const fileContent = fs.readFileSync(dataFile, 'utf-8');
  return JSON.parse(fileContent);
}

// Salva a lista de produtos no arquivo JSON local
function salvarProdutos(produtos) {
  fs.writeFileSync(dataFile, JSON.stringify(produtos, null, 2), 'utf-8');
}

// Gera um ID numérico único para o novo produto
function gerarId(produtos) {
  const maiorId = produtos.reduce((max, produto) => {
    return produto.id > max ? produto.id : max;
  }, 0);

  return maiorId + 1;
}

// GET /produtos - Retorna todos os produtos
router.get('/', (req, res) => {
  try {
    const produtos = lerProdutos();
    return res.status(200).json(produtos);
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao ler os produtos.' });
  }
});

// GET /produtos/:id - Retorna um produto pelo ID
router.get('/:id', (req, res) => {
  try {
    const produtos = lerProdutos();
    const id = Number(req.params.id);

    const produto = produtos.find((item) => item.id === id);
    if (!produto) {
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }

    return res.status(200).json(produto);
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao buscar o produto.' });
  }
});

// POST /produtos - Cria um novo produto
router.post('/', (req, res) => {
  try {
    const { nome, preco, quantidade = 0, categoria = '' } = req.body;

    if (!nome || typeof nome !== 'string' || nome.trim() === '') {
      return res.status(400).json({ erro: 'O campo nome é obrigatório.' });
    }

    if (preco === undefined || preco === null || typeof preco !== 'number' || Number.isNaN(preco)) {
      return res.status(400).json({ erro: 'O campo preco é obrigatório e deve ser um número.' });
    }

    const produtos = lerProdutos();
    const novoProduto = {
      id: gerarId(produtos),
      nome: nome.trim(),
      preco,
      quantidade,
      categoria: typeof categoria === 'string' ? categoria.trim() : String(categoria)
    };

    produtos.push(novoProduto);
    salvarProdutos(produtos);

    return res.status(201).json(novoProduto);
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao criar o produto.' });
  }
});

// PUT /produtos/:id - Atualiza um produto existente
router.put('/:id', (req, res) => {
  try {
    const produtos = lerProdutos();
    const id = Number(req.params.id);
    const index = produtos.findIndex((item) => item.id === id);

    if (index === -1) {
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }

    const { nome, preco, quantidade, categoria } = req.body;
    const produtoAtual = produtos[index];

    if (nome !== undefined) {
      if (typeof nome !== 'string' || nome.trim() === '') {
        return res.status(400).json({ erro: 'O campo nome deve ser uma string não vazia.' });
      }
      produtoAtual.nome = nome.trim();
    }

    if (preco !== undefined) {
      if (typeof preco !== 'number' || Number.isNaN(preco)) {
        return res.status(400).json({ erro: 'O campo preco deve ser um número.' });
      }
      produtoAtual.preco = preco;
    }

    if (quantidade !== undefined) {
      produtoAtual.quantidade = quantidade;
    }

    if (categoria !== undefined) {
      produtoAtual.categoria = typeof categoria === 'string' ? categoria.trim() : String(categoria);
    }

    produtos[index] = produtoAtual;
    salvarProdutos(produtos);

    return res.status(200).json(produtoAtual);
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao atualizar o produto.' });
  }
});

// DELETE /produtos/:id - Remove um produto
router.delete('/:id', (req, res) => {
  try {
    const produtos = lerProdutos();
    const id = Number(req.params.id);
    const index = produtos.findIndex((item) => item.id === id);

    if (index === -1) {
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }

    produtos.splice(index, 1);
    salvarProdutos(produtos);

    return res.status(200).json({ mensagem: 'Produto removido com sucesso.' });
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao remover o produto.' });
  }
});

module.exports = router;

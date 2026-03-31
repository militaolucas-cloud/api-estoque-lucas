const express = require('express');
const produtosRouter = require('./routes/produtos');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para processar JSON no corpo das requisições
app.use(express.json());

// Rotas de produtos
app.use('/produtos', produtosRouter);

// Inicia o servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});

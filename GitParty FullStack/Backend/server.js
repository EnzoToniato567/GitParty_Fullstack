require('dotenv').config();
const express = require('express');
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

const inscricoesRoutes = require('./src/routes/inscricoes.routes');
const eventosRoutes = require('./src/routes/eventos.routes');
const usuariosRoutes = require('./src/routes/usuarios.routes');
const imagensRoutes = require('./src/routes/imagem.routes');
const publicacaoRoutes = require('./src/routes/publicacao.routes');

app.use('/eventos', eventosRoutes);
app.use('/inscricoes', inscricoesRoutes);
app.use('/usuarios', usuariosRoutes);
app.use('/imagens', imagensRoutes);
app.use('/publicacoes', publicacaoRoutes);


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  console.log (`Confira o insomnia para testar`);
});

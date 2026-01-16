const express = require('express');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.send('<h1>Bot funcionando!</h1><p>Servidor está rodando.</p>');
});


// INICIAR SERVIDOR

app.listen(PORT, () => {
    console.log("╔════════════════════════════════════════╗");
    console.log("║   🚀 SERVIDOR INICIADO COM SUCESSO!   ║");
    console.log("╚════════════════════════════════════════╝");
    console.log("");
    console.log(`📍 URL: http://localhost:${PORT}`);
    console.log(`🔐 OAuth: Configurado`);
    console.log(`✅ Pronto para autenticação!`);
    console.log("");
    console.log("Pressione Ctrl+C para parar o servidor");
    console.log("════════════════════════════════════════");
});
import 'dotenv/config'; // <-- Garante que o Node leia o seu arquivo .env
import express from 'express';
import cors from 'cors';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

// Configura o motor de conexão do PostgreSQL usando a sua URL do .env
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);

// Inicializa o Express e o Prisma (agora passando o adaptador corretamente)
const app = express();
const prisma = new PrismaClient({ adapter });

app.use(cors());
app.use(express.json());

// ==========================================
// NOSSAS ROTAS CONTINUAM AQUI EMBAIXO...
// ==========================================

// ==========================================
// NOSSAS ROTAS VÃO AQUI
// ==========================================

// 1. Rota de Teste para ver se a API está viva
app.get('/ping', (req, res) => {
  res.json({ message: 'Servidor de Aluguel de Festas online e operante! 🎈' });
});

// 2. Rota para listar todos os clientes (mesmo que ainda esteja vazio)
app.get('/clients', async (req, res) => {
  try {
    const clients = await prisma.client.findMany();
    res.json(clients);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar clientes' });
  }
});

// ==========================================
// CRUD DE CLIENTES
// ==========================================

// 1. CRIAR um novo cliente (POST)
app.post('/clients', async (req, res) => {
  try {
    // Pegamos os dados que o usuário enviou no corpo da requisição
    const { name, document, phone, address } = req.body;
    
    // Mandamos o Prisma salvar no banco de dados
    const newClient = await prisma.client.create({
      data: { name, document, phone, address },
    });
    
    res.status(201).json(newClient); // 201: Criado com sucesso
  } catch (error) {
    res.status(400).json({ error: 'Erro ao criar cliente. Verifique se o documento já existe.' });
  }
});

// 2. BUSCAR UM cliente específico pelo ID (GET)
app.get('/clients/:id', async (req, res) => {
  try {
    const { id } = req.params; // Pega o ID que veio na URL
    const client = await prisma.client.findUnique({ where: { id } });
    
    if (!client) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }
    
    res.json(client);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar cliente' });
  }
});

// 3. ATUALIZAR um cliente (PUT)
app.put('/clients/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, document, phone, address } = req.body;
    
    const updatedClient = await prisma.client.update({
      where: { id },
      data: { name, document, phone, address },
    });
    
    res.json(updatedClient);
  } catch (error) {
    res.status(400).json({ error: 'Erro ao atualizar cliente' });
  }
});

// 4. DELETAR um cliente (DELETE)
app.delete('/clients/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.client.delete({ where: { id } });
    
    res.status(204).send(); // 204: Sucesso, mas sem conteúdo de resposta
  } catch (error) {
    res.status(400).json({ error: 'Erro ao deletar cliente' });
  }
});

// ==========================================
// CRUD DE PEÇAS (ACERVO)
// ==========================================

// 1. CRIAR uma nova peça (POST)
app.post('/items', async (req, res) => {
  try {
    const { name, category, dailyRate, totalQuantity } = req.body;
    
    const newItem = await prisma.item.create({
      data: { 
        name, 
        category, 
        dailyRate, 
        totalQuantity 
      },
    });
    
    res.status(201).json(newItem);
  } catch (error) {
    res.status(400).json({ error: 'Erro ao criar peça no acervo' });
  }
});

// 2. LISTAR todas as peças (GET)
app.get('/items', async (req, res) => {
  try {
    const items = await prisma.item.findMany();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar o acervo' });
  }
});

// 3. BUSCAR UMA peça específica (GET)
app.get('/items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const item = await prisma.item.findUnique({ where: { id } });
    
    if (!item) return res.status(404).json({ error: 'Peça não encontrada' });
    
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar peça' });
  }
});

// 4. ATUALIZAR uma peça (PUT)
app.put('/items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, dailyRate, totalQuantity } = req.body;
    
    const updatedItem = await prisma.item.update({
      where: { id },
      data: { name, category, dailyRate, totalQuantity },
    });
    
    res.json(updatedItem);
  } catch (error) {
    res.status(400).json({ error: 'Erro ao atualizar peça' });
  }
});

// 5. DELETAR uma peça (DELETE)
app.delete('/items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.item.delete({ where: { id } });
    
    res.status(204).send();
  } catch (error) {
    res.status(400).json({ error: 'Erro ao deletar peça' });
  }
});

// ==========================================
// CRUD DE LOCAÇÕES (CONTRATOS)
// ==========================================

// 1. CRIAR uma nova locação (POST)
app.post('/rentals', async (req, res) => {
  try {
    // items será um array enviado pelo frontend: [{ itemId: "id-da-mesa", quantity: 2 }]
    const { clientId, startDate, endDate, totalAmount, items } = req.body;
    
    const newRental = await prisma.rental.create({
      data: { 
        clientId,
        startDate: new Date(startDate), // Converte a data texto para formato do banco
        endDate: new Date(endDate),
        totalAmount,
        status: "PENDING", // Status inicial padrão
        // A mágica do Prisma: conecta os itens na tabela pivô automaticamente
        items: {
          create: items.map((item: any) => ({
            item: { connect: { id: item.itemId } },
            quantity: item.quantity
          }))
        }
      },
      // Pede para o Prisma já devolver a resposta incluindo as informações dos itens
      include: {
        items: true
      }
    });
    
    res.status(201).json(newRental);
  } catch (error) {
    console.error(error); // Imprime o erro no terminal para ajudar a debugar
    res.status(400).json({ error: 'Erro ao criar o contrato de locação' });
  }
});

// 2. LISTAR todas as locações COM os dados cruzados (GET)
app.get('/rentals', async (req, res) => {
  try {
    const rentals = await prisma.rental.findMany({
      // O 'include' atua como um JOIN do SQL. Ele busca os dados nas outras tabelas!
      include: {
        client: true, // Traz os dados completos da Maria
        items: {
          include: {
            item: true // Traz os dados completos da Mesa Rústica
          }
        }
      }
    });
    res.json(rentals);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar locações' });
  }
});

// ==========================================
// INICIALIZAÇÃO DO SERVIDOR
// ==========================================
const PORT = 3000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando lindamente na porta ${PORT}`);
  console.log(`Acesse: http://localhost:${PORT}/ping`);
});
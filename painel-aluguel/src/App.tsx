import { useEffect, useState } from 'react';
import axios from 'axios';

interface Client { id: string; name: string; phone: string; }
interface Item { id: string; name: string; totalQuantity: number; }
interface Rental {
  id: string;
  client: { name: string };
  startDate: string;
  endDate: string;
  totalAmount: string;
  items: { quantity: number; item: { name: string } }[];
}

function App() {
  const [clients, setClients] = useState<Client[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [rentals, setRentals] = useState<Rental[]>([]);

  // Estados do Form de Cliente
  const [name, setName] = useState('');
  const [document, setDocument] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  // Estados do Form de Peça
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState('');
  const [itemRate, setItemRate] = useState('');
  const [itemQuantity, setItemQuantity] = useState('');

  // Estados do Form de Locação (NOVO!)
  const [rentalClientId, setRentalClientId] = useState('');
  const [rentalItemId, setRentalItemId] = useState('');
  const [rentalItemQty, setRentalItemQty] = useState('');
  const [rentalStartDate, setRentalStartDate] = useState('');
  const [rentalEndDate, setRentalEndDate] = useState('');
  const [rentalTotal, setRentalTotal] = useState('');

  const fetchData = () => {
    axios.get('http://localhost:3000/clients').then(res => setClients(res.data));
    axios.get('http://localhost:3000/items').then(res => setItems(res.data));
    axios.get('http://localhost:3000/rentals').then(res => setRentals(res.data));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3000/clients', { name, document, phone, address });
      alert('Cliente cadastrado com sucesso! 🎉');
      setName(''); setDocument(''); setPhone(''); setAddress('');
      fetchData(); 
    } catch (error) { alert('Erro ao cadastrar cliente.'); }
  };

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3000/items', { 
        name: itemName, category: itemCategory, 
        dailyRate: parseFloat(itemRate), totalQuantity: parseInt(itemQuantity) 
      });
      alert('Peça adicionada ao acervo! 🛋️');
      setItemName(''); setItemCategory(''); setItemRate(''); setItemQuantity('');
      fetchData(); 
    } catch (error) { alert('Erro ao cadastrar peça.'); }
  };

  // Função para criar o Contrato de Locação (NOVO!)
  const handleCreateRental = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3000/rentals', {
        clientId: rentalClientId,
        startDate: rentalStartDate,
        endDate: rentalEndDate,
        totalAmount: parseFloat(rentalTotal),
        // Lembra que o back-end espera um array de itens? Mandamos assim:
        items: [
          { itemId: rentalItemId, quantity: parseInt(rentalItemQty) }
        ]
      });
      alert('Contrato fechado com sucesso! 🤝');
      setRentalClientId(''); setRentalItemId(''); setRentalItemQty('');
      setRentalStartDate(''); setRentalEndDate(''); setRentalTotal('');
      fetchData();
    } catch (error) {
      alert('Erro ao criar contrato. Verifique se preencheu todos os campos.');
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'system-ui, sans-serif', color: '#e5e7eb', backgroundColor: '#111827', minHeight: '100vh' }}>
      <h1 style={{ borderBottom: '1px solid #374151', paddingBottom: '10px' }}>🎈 Painel da Loja de Festas</h1>
      
      {/* ==============================================
          ÁREA DE CADASTROS SUPERIORES (CLIENTE E PEÇA) 
          ============================================== */}
      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', flexWrap: 'wrap' }}>
        
        {/* Form de Cliente */}
        <div style={{ backgroundColor: '#1f2937', padding: '20px', borderRadius: '8px', flexGrow: 1 }}>
          <h2 style={{marginTop: 0}}>➕ Novo Cliente</h2>
          <form onSubmit={handleCreateClient} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <input required placeholder="Nome Completo" value={name} onChange={e => setName(e.target.value)} style={{ padding: '8px', borderRadius: '4px' }} />
            <div style={{ display: 'flex', gap: '10px' }}>
              <input required placeholder="CPF/CNPJ" value={document} onChange={e => setDocument(e.target.value)} style={{ padding: '8px', borderRadius: '4px', width: '50%' }} />
              <input required placeholder="Telefone" value={phone} onChange={e => setPhone(e.target.value)} style={{ padding: '8px', borderRadius: '4px', width: '50%' }} />
            </div>
            <input required placeholder="Endereço" value={address} onChange={e => setAddress(e.target.value)} style={{ padding: '8px', borderRadius: '4px' }} />
            <button type="submit" style={{ padding: '8px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginTop: '5px' }}>Salvar Cliente</button>
          </form>
        </div>

        {/* Form de Peça */}
        <div style={{ backgroundColor: '#1f2937', padding: '20px', borderRadius: '8px', flexGrow: 1 }}>
          <h2 style={{marginTop: 0}}>➕ Nova Peça</h2>
          <form onSubmit={handleCreateItem} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <input required placeholder="Nome da Peça (ex: Cadeira de Ferro)" value={itemName} onChange={e => setItemName(e.target.value)} style={{ padding: '8px', borderRadius: '4px' }} />
            <input required placeholder="Categoria (ex: Móveis)" value={itemCategory} onChange={e => setItemCategory(e.target.value)} style={{ padding: '8px', borderRadius: '4px' }} />
            <div style={{ display: 'flex', gap: '10px' }}>
              <input required type="number" step="0.01" placeholder="Valor da Diária (R$)" value={itemRate} onChange={e => setItemRate(e.target.value)} style={{ padding: '8px', borderRadius: '4px', width: '50%' }} />
              <input required type="number" placeholder="Qtd. em Estoque" value={itemQuantity} onChange={e => setItemQuantity(e.target.value)} style={{ padding: '8px', borderRadius: '4px', width: '50%' }} />
            </div>
            <button type="submit" style={{ padding: '8px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginTop: '5px' }}>Salvar Peça</button>
          </form>
        </div>
      </div>

      {/* ==============================================
          ÁREA DO CONTRATO DE LOCAÇÃO (NOVO!)
          ============================================== */}
      <div style={{ backgroundColor: '#374151', padding: '20px', borderRadius: '8px', marginBottom: '40px' }}>
        <h2 style={{marginTop: 0}}>📝 Fechar Novo Contrato</h2>
        <form onSubmit={handleCreateRental} style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
            <label style={{ fontSize: '14px', marginBottom: '5px' }}>Cliente</label>
            <select required value={rentalClientId} onChange={e => setRentalClientId(e.target.value)} style={{ padding: '8px', borderRadius: '4px' }}>
              <option value="">Selecione o Cliente...</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 2 }}>
            <label style={{ fontSize: '14px', marginBottom: '5px' }}>Peça Alugada</label>
            <select required value={rentalItemId} onChange={e => setRentalItemId(e.target.value)} style={{ padding: '8px', borderRadius: '4px' }}>
              <option value="">Selecione a Peça...</option>
              {items.map(i => <option key={i.id} value={i.id}>{i.name} (Disp: {i.totalQuantity})</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', width: '80px' }}>
            <label style={{ fontSize: '14px', marginBottom: '5px' }}>Qtd.</label>
            <input required type="number" min="1" value={rentalItemQty} onChange={e => setRentalItemQty(e.target.value)} style={{ padding: '8px', borderRadius: '4px' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <label style={{ fontSize: '14px', marginBottom: '5px' }}>Retirada</label>
            <input required type="date" value={rentalStartDate} onChange={e => setRentalStartDate(e.target.value)} style={{ padding: '8px', borderRadius: '4px' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <label style={{ fontSize: '14px', marginBottom: '5px' }}>Devolução</label>
            <input required type="date" value={rentalEndDate} onChange={e => setRentalEndDate(e.target.value)} style={{ padding: '8px', borderRadius: '4px' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', width: '120px' }}>
            <label style={{ fontSize: '14px', marginBottom: '5px' }}>Valor Total</label>
            <input required type="number" step="0.01" placeholder="R$" value={rentalTotal} onChange={e => setRentalTotal(e.target.value)} style={{ padding: '8px', borderRadius: '4px' }} />
          </div>

          <button type="submit" style={{ padding: '9px 20px', backgroundColor: '#f59e0b', color: 'white', fontWeight: 'bold', border: 'none', borderRadius: '4px', cursor: 'pointer', height: '35px' }}>Gerar Contrato</button>
        </form>
      </div>

      {/* ==============================================
          ÁREA DAS TABELAS (Listagens) 
          ============================================== */}
      <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
        <div style={{ flexGrow: 1 }}>
          <h2 style={{marginTop: 0}}>👥 Nossos Clientes</h2>
          <table border={1} cellPadding={8} style={{ width: '100%', borderCollapse: 'collapse', borderColor: '#374151' }}>
            <thead style={{ backgroundColor: '#374151' }}><tr><th>Nome</th><th>Telefone</th></tr></thead>
            <tbody>{clients.map(client => (<tr key={client.id}><td>{client.name}</td><td>{client.phone}</td></tr>))}</tbody>
          </table>
        </div>

        <div style={{ flexGrow: 1 }}>
          <h2 style={{marginTop: 0}}>🛋️ Acervo de Peças</h2>
          <table border={1} cellPadding={8} style={{ width: '100%', borderCollapse: 'collapse', borderColor: '#374151' }}>
            <thead style={{ backgroundColor: '#374151' }}><tr><th>Peça</th><th>Estoque Total</th></tr></thead>
            <tbody>{items.map(item => (<tr key={item.id}><td>{item.name}</td><td>{item.totalQuantity} un.</td></tr>))}</tbody>
          </table>
        </div>
      </div>

      <div style={{ marginTop: '40px' }}>
        <h2>📝 Contratos de Locação (Ativos)</h2>
        <table border={1} cellPadding={8} style={{ width: '100%', borderCollapse: 'collapse', borderColor: '#374151' }}>
          <thead style={{ backgroundColor: '#374151' }}>
            <tr><th>Cliente</th><th>Data Retirada</th><th>Data Devolução</th><th>Peças Alugadas</th><th>Valor Total</th></tr>
          </thead>
          <tbody>
            {rentals.map(rental => (
              <tr key={rental.id}>
                <td><strong>{rental.client.name}</strong></td>
                <td>{new Date(rental.startDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</td>
                <td>{new Date(rental.endDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</td>
                <td>
                  <ul style={{ margin: 0, paddingLeft: '20px' }}>
                    {rental.items.map((i, index) => (
                      <li key={index}>{i.quantity}x {i.item.name}</li>
                    ))}
                  </ul>
                </td>
                <td>R$ {rental.totalAmount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}

export default App;
import { useState, useEffect } from 'react';
import { X, Save, DollarSign } from 'lucide-react';
import { useTransactions } from '../hooks/useTransactions';
import Swal from 'sweetalert2';

const TransactionModal = ({ transaction, onClose }) => {
  const { addTransaction, updateTransaction } = useTransactions();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    type: 'receita',
    description: '',
    amount: '',
    category: '',
    date: new Date().toISOString().split('T')[0]
  });

  const categories = {
    receita: [
      'Salário',
      'Freelance',
      'Investimentos',
      'Vendas',
      'Outros'
    ],
    despesa: [
      'Alimentação',
      'Transporte',
      'Moradia',
      'Saúde',
      'Educação',
      'Lazer',
      'Compras',
      'Contas',
      'Outros'
    ]
  };

  useEffect(() => {
    if (transaction) {
      setFormData({
        type: transaction.type,
        description: transaction.description,
        amount: transaction.amount.toString(),
        category: transaction.category,
        date: transaction.date.toISOString().split('T')[0]
      });
    }
  }, [transaction]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validações
    if (!formData.description.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Campo Obrigatório',
        text: 'A descrição é obrigatória.',
        confirmButtonColor: '#3b82f6'
      });
      return;
    }
    
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Valor Inválido',
        text: 'O valor deve ser maior que zero.',
        confirmButtonColor: '#3b82f6'
      });
      return;
    }
    
    if (!formData.category) {
      Swal.fire({
        icon: 'warning',
        title: 'Campo Obrigatório',
        text: 'A categoria é obrigatória.',
        confirmButtonColor: '#3b82f6'
      });
      return;
    }

    try {
      setLoading(true);
      
      const transactionData = {
        type: formData.type,
        description: formData.description.trim(),
        amount: parseFloat(formData.amount),
        category: formData.category,
        date: new Date(formData.date)
      };

      if (transaction) {
        await updateTransaction(transaction.id, transactionData);
        Swal.fire({
          icon: 'success',
          title: 'Sucesso!',
          text: 'Transação atualizada com sucesso!',
          confirmButtonColor: '#3b82f6',
          timer: 2000,
          timerProgressBar: true
        });
      } else {
        await addTransaction(transactionData);
        Swal.fire({
          icon: 'success',
          title: 'Sucesso!',
          text: 'Transação adicionada com sucesso!',
          confirmButtonColor: '#3b82f6',
          timer: 2000,
          timerProgressBar: true
        });
      }
      
      onClose();
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Erro ao Salvar',
        text: 'Não foi possível salvar a transação. Tente novamente.',
        confirmButtonColor: '#3b82f6'
      });
      console.error('Erro:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      // Reset category when type changes
      ...(name === 'type' && { category: '' })
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <DollarSign className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">
              {transaction ? 'Editar Transação' : 'Nova Transação'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Tipo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipo *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, type: 'receita', category: '' }))}
                className={`p-3 rounded-lg border-2 transition-colors ${
                  formData.type === 'receita'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                Receita
              </button>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, type: 'despesa', category: '' }))}
                className={`p-3 rounded-lg border-2 transition-colors ${
                  formData.type === 'despesa'
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                Despesa
              </button>
            </div>
          </div>

          {/* Descrição */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descrição *
            </label>
            <input
              type="text"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Ex: Salário do mês"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {/* Valor */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Valor (R$) *
            </label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0,00"
              step="0.01"
              min="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {/* Categoria */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Categoria *
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">Selecione uma categoria</option>
              {categories[formData.type].map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* Data */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Data *
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {/* Botões */}
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg transition-colors flex items-center justify-center space-x-2"
            >
              {loading ? (
                <div className="loading-spinner"></div>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{transaction ? 'Atualizar' : 'Salvar'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionModal;
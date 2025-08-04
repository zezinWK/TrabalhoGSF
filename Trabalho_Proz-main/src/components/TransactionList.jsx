import { useState } from 'react';
import { Edit2, Trash2, Calendar, Tag } from 'lucide-react';
import { useTransactions } from '../hooks/useTransactions';
import Swal from 'sweetalert2';

const TransactionList = ({ transactions, onEdit }) => {
  const { deleteTransaction } = useTransactions();
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (id, description) => {
    const result = await Swal.fire({
      icon: 'warning',
      title: 'Confirmar Exclusão',
      html: `Tem certeza que deseja excluir a transação:<br><strong>"${description}"</strong>?`,
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sim, excluir',
      cancelButtonText: 'Cancelar',
      reverseButtons: true
    });

    if (!result.isConfirmed) return;

    try {
      setDeletingId(id);
      await deleteTransaction(id);
      Swal.fire({
        icon: 'success',
        title: 'Excluída!',
        text: 'Transação excluída com sucesso!',
        confirmButtonColor: '#3b82f6',
        timer: 2000,
        timerProgressBar: true
      });
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Erro ao Excluir',
        text: 'Não foi possível excluir a transação. Tente novamente.',
        confirmButtonColor: '#3b82f6'
      });
      console.error('Erro:', error);
    } finally {
      setDeletingId(null);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (date) => {
    return new Intl.DateTimeFormat('pt-BR').format(new Date(date));
  };

  if (transactions.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border p-8 text-center">
        <div className="text-gray-400 mb-4">
          <Calendar className="w-12 h-12 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-600 mb-2">
          Nenhuma transação encontrada
        </h3>
        <p className="text-gray-500">
          Adicione sua primeira transação para começar a controlar suas finanças
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
      <div className="px-6 py-4 border-b bg-gray-50">
        <h2 className="text-lg font-semibold text-gray-800">
          Transações ({transactions.length})
        </h2>
      </div>
      
      <div className="divide-y divide-gray-100">
        {transactions.map((transaction) => (
          <div
            key={transaction.id}
            className="p-6 hover:bg-gray-50 transition-colors fade-in"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-3 mb-2">
                  <div className={`w-3 h-3 rounded-full ${
                    transaction.type === 'receita' ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                  <h3 className="text-lg font-medium text-gray-900 truncate">
                    {transaction.description}
                  </h3>
                </div>
                
                <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 space-y-1 sm:space-y-0 text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Tag className="w-4 h-4" />
                    <span>{transaction.category}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>{formatDate(transaction.date)}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4 ml-4">
                <div className="text-right">
                  <p className={`text-lg font-bold ${
                    transaction.type === 'receita' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {transaction.type === 'receita' ? '+' : '-'} {formatCurrency(transaction.amount)}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">
                    {transaction.type}
                  </p>
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => onEdit(transaction)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Editar transação"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={() => handleDelete(transaction.id, transaction.description)}
                    disabled={deletingId === transaction.id}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                    title="Excluir transação"
                  >
                    {deletingId === transaction.id ? (
                      <div className="loading-spinner w-4 h-4"></div>
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TransactionList;
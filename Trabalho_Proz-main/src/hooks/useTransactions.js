import { useState, useEffect } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../contexts/AuthContext';

export const useTransactions = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Buscar transações do usuário em tempo real
  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', user.uid),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const transactionsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date?.toDate() || new Date()
      }));
      setTransactions(transactionsData);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  // Adicionar transação
  const addTransaction = async (transactionData) => {
    if (!user) throw new Error('Usuário não autenticado');

    try {
      await addDoc(collection(db, 'transactions'), {
        ...transactionData,
        userId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Erro ao adicionar transação:', error);
      throw error;
    }
  };

  // Atualizar transação
  const updateTransaction = async (id, transactionData) => {
    if (!user) throw new Error('Usuário não autenticado');

    try {
      const transactionRef = doc(db, 'transactions', id);
      await updateDoc(transactionRef, {
        ...transactionData,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Erro ao atualizar transação:', error);
      throw error;
    }
  };

  // Deletar transação
  const deleteTransaction = async (id) => {
    if (!user) throw new Error('Usuário não autenticado');

    try {
      await deleteDoc(doc(db, 'transactions', id));
    } catch (error) {
      console.error('Erro ao deletar transação:', error);
      throw error;
    }
  };

  // Cálculos financeiros
  const getFinancialSummary = () => {
    const receitas = transactions
      .filter(t => t.type === 'receita')
      .reduce((sum, t) => sum + t.amount, 0);

    const despesas = transactions
      .filter(t => t.type === 'despesa')
      .reduce((sum, t) => sum + t.amount, 0);

    const saldo = receitas - despesas;

    return { receitas, despesas, saldo };
  };

  return {
    transactions,
    loading,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getFinancialSummary
  };
};
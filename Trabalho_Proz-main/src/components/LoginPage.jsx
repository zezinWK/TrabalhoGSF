import { useState } from 'react';
import { LogIn, DollarSign, TrendingUp, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Swal from 'sweetalert2';

const LoginPage = () => {
  const { loginWithGoogle, loading } = useAuth();
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async () => {
    try {
      setIsLoggingIn(true);
      await loginWithGoogle();
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Erro no Login',
        text: 'Não foi possível fazer login. Tente novamente.',
        confirmButtonColor: '#3b82f6',
        confirmButtonText: 'Tentar Novamente'
      });
      console.error('Erro no login:', error);
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 fade-in">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <DollarSign className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Gestão de Finanças
          </h1>
          <p className="text-gray-600">
            Controle suas receitas e despesas de forma simples e segura
          </p>
        </div>

        {/* Features */}
        <div className="space-y-4 mb-8">
          <div className="flex items-center space-x-3">
            <div className="bg-green-100 p-2 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Controle Total</h3>
              <p className="text-sm text-gray-600">Acompanhe receitas e despesas</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="bg-purple-100 p-2 rounded-lg">
              <Shield className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Dados Seguros</h3>
              <p className="text-sm text-gray-600">Seus dados protegidos no Firebase</p>
            </div>
          </div>
        </div>

        {/* Login Button */}
        <button
          onClick={handleLogin}
          disabled={isLoggingIn}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
        >
          {isLoggingIn ? (
            <div className="loading-spinner"></div>
          ) : (
            <>
              <LogIn className="w-5 h-5" />
              <span>Entrar com Google</span>
            </>
          )}
        </button>

        {/* Footer */}
        <p className="text-center text-sm text-gray-500 mt-6">
          Faça login para começar a gerenciar suas finanças
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
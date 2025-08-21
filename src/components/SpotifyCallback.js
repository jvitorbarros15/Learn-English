import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Music, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import spotifyService from '../services/spotifyService';

function SpotifyCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('loading'); // 'loading', 'success', 'error'
  const [message, setMessage] = useState('');

  useEffect(() => {
    handleCallback();
  }, []);

  const handleCallback = async () => {
    try {
      const code = searchParams.get('code');
      const error = searchParams.get('error');
      const state = searchParams.get('state');

      if (error) {
        setStatus('error');
        setMessage(`Erro na autenticação com Spotify: ${error}`);
        return;
      }

      if (!code) {
        setStatus('error');
        setMessage('Código de autorização não encontrado. Tente conectar novamente.');
        return;
      }

      // Clear any existing tokens before getting new ones
      spotifyService.logout();
      
      // Exchange code for access token
      await spotifyService.getAccessToken(code);
      
      setStatus('success');
      setMessage('Conectado com Spotify! Redirecionando...');

      // Redirect to Music Tinder after successful authentication
      setTimeout(() => {
        navigate('/music-tinder');
      }, 2000);

    } catch (error) {
      console.error('Error in Spotify callback:', error);
      
      let errorMessage = 'Falha na autenticação. Tente novamente.';
      
      if (error.message.includes('invalid_grant')) {
        errorMessage = 'Código de autorização expirado. Clique em "Tentar Novamente" para reconectar.';
      } else if (error.message.includes('credentials not found')) {
        errorMessage = 'Credenciais do Spotify não encontradas. Verifique sua configuração.';
      }
      
      setStatus('error');
      setMessage(errorMessage);
    }
  };

  const handleRetry = () => {
    setStatus('loading');
    setMessage('');
    handleCallback();
  };

  const handleGoToMusicTinder = () => {
    navigate('/music-tinder');
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Loader className="w-12 h-12 text-white animate-spin" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Conectando com Spotify...
          </h2>
          <p className="text-gray-600">
            Aguarde enquanto configuramos sua conta
          </p>
        </div>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Conectado com Spotify! 🎉
          </h2>
          <p className="text-gray-600 mb-6">
            {message}
          </p>
          <button
            onClick={handleGoToMusicTinder}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-3 px-6 rounded-lg transition-all"
          >
            Ir para Music Tinder 🎵
          </button>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Erro na Conexão 😔
          </h2>
          <p className="text-gray-600 mb-6">
            {message}
          </p>
          <div className="space-y-3">
            <button
              onClick={handleRetry}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-lg transition-all"
            >
              Tentar Novamente 🔄
            </button>
            <button
              onClick={handleGoToMusicTinder}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-lg transition-all"
            >
              Ir para Music Tinder 🎵
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default SpotifyCallback;

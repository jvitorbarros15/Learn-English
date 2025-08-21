import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Brain, Target, Sparkles, ArrowRight, X } from 'lucide-react';

function HomePage() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [showPlacementPopup, setShowPlacementPopup] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      if (currentUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setUserData(data);
            
            // Show placement popup if user hasn't taken the test yet
            if (!data.placementScore && !data.lastPlacementTest) {
              setShowPlacementPopup(true);
            }
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        }
      }
      setLoading(false);
    };

    fetchUserData();
  }, [currentUser]);

  // Set up real-time listener for user data updates
  useEffect(() => {
    if (!currentUser) return;

    const unsubscribe = onSnapshot(doc(db, 'users', currentUser.uid), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setUserData(data);
        
        // Show placement popup if user hasn't taken the test yet
        if (!data.placementScore && !data.lastPlacementTest) {
          setShowPlacementPopup(true);
        }
      }
    }, (error) => {
      console.error('Error listening to user data:', error);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const handleStartPlacementTest = () => {
    setShowPlacementPopup(false);
    navigate('/placement-test', { 
      state: { 
        userName: userData?.name || 'estudante',
        isNewUser: true 
      } 
    });
  };

  const handleClosePopup = () => {
    setShowPlacementPopup(false);
  };

  const formatStudyTime = (seconds) => {
    if (!seconds || seconds === 0) return '0 min';
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}min`;
    } else {
      return `${minutes} min`;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <Brain className="w-12 h-12 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-6">
              Bem-vindo ao English for Brazilians! 🧠🇧🇷
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Aprenda inglês de forma divertida e eficiente, especialmente criado para brasileiros!
            </p>
            
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                🎯 Primeiro Passo: Teste de Nível
              </h2>
              <p className="text-gray-600 mb-6">
                Antes de começar sua jornada, precisamos descobrir seu nível atual de inglês para criar um plano personalizado!
              </p>
              <button
                onClick={() => navigate('/signup')}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-lg text-lg transition-all transform hover:scale-105 shadow-lg"
              >
                Começar Agora! 🚀
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl p-6 shadow-md">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Teste Personalizado</h3>
                <p className="text-sm text-gray-600">Mini teste de 10 questões para descobrir seu nível</p>
              </div>
              <div className="bg-white rounded-xl p-6 shadow-md">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Brain className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Plano Diário</h3>
                <p className="text-sm text-gray-600">Atividades personalizadas de 15 minutos por dia</p>
              </div>
              <div className="bg-white rounded-xl p-6 shadow-md">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Progresso Visual</h3>
                <p className="text-sm text-gray-600">Acompanhe sua evolução com pontos e streaks</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Oi, {userData?.name || 'estudante'}! 👋
          </h1>
          <p className="text-xl text-gray-600">
            Pronto para mais um dia de aprendizado?
          </p>
        </div>

        {/* Daily Plan Card */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-4">
              <Target className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Plano de Hoje - 15 Minutos</h2>
              <p className="text-gray-600">Sua rotina diária de inglês</p>
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">📚 Vocabulário</h3>
              <p className="text-blue-700 text-sm">5 novas palavras do seu nível</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <h3 className="font-semibold text-green-900 mb-2">🎧 Listening</h3>
              <p className="text-green-700 text-sm">Áudio de 3 minutos com exercícios</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <h3 className="font-semibold text-purple-900 mb-2">✍️ Grammar</h3>
              <p className="text-purple-700 text-sm">Mini lição + exercício prático</p>
            </div>
            <div className="bg-orange-50 rounded-lg p-4">
              <h3 className="font-semibold text-orange-900 mb-2">🗣️ Speaking</h3>
              <p className="text-orange-700 text-sm">Pratique pronúncia por 2 minutos</p>
            </div>
          </div>

          <button
            onClick={() => navigate('/daily-practice')}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-all transform hover:scale-105 shadow-lg"
          >
            Começar Prática Diária 🚀
          </button>
        </div>

        {/* User Progress */}
        {userData && (
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-md text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-green-600">🔥</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Streak</h3>
              <p className="text-3xl font-bold text-green-600">{userData.streak || 0} dias</p>
              <p className="text-xs text-gray-500 mt-1">
                {userData.lastPractice ? 
                  `Última prática: ${new Date(userData.lastPractice.toDate()).toLocaleDateString('pt-BR')}` : 
                  'Primeira vez aqui!'
                }
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-md text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-600">⭐</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Pontos</h3>
              <p className="text-3xl font-bold text-blue-600">{userData.points || 0}</p>
              <p className="text-xs text-gray-500 mt-1">
                {userData.points > 0 ? 'Continue assim!' : 'Complete exercícios para ganhar pontos!'}
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-md text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-600">⏱️</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Tempo Total</h3>
              <p className="text-3xl font-bold text-purple-600">{formatStudyTime(userData.totalStudyTime || 0)}</p>
              <p className="text-xs text-gray-500 mt-1">
                {userData.totalStudyTime > 0 ? 'Tempo bem investido!' : 'Comece a praticar!'}
              </p>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          <button
            onClick={() => navigate('/placement-test')}
            className="bg-white hover:bg-gray-50 rounded-xl p-6 shadow-md text-left transition-all hover:shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">📝 Refazer Teste de Nível</h3>
                <p className="text-gray-600">Atualize seu nível e veja seu progresso</p>
              </div>
              <ArrowRight className="w-6 h-6 text-gray-400" />
            </div>
          </button>
          
          <button
            onClick={() => navigate('/resources')}
            className="bg-white hover:bg-gray-50 rounded-xl p-6 shadow-md text-left transition-all hover:shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">📚 Recursos de Aprendizado</h3>
                <p className="text-gray-600">Materiais extras para seu nível</p>
              </div>
              <ArrowRight className="w-6 h-6 text-gray-400" />
            </div>
          </button>
        </div>

        {/* Placement Test Popup for New Users */}
        {showPlacementPopup && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 transform transition-all">
              {/* Close Button */}
              <button
                onClick={handleClosePopup}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              {/* Popup Content */}
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-3xl">🎯</span>
                </div>
                
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  Oiiii! 👋✨
                </h2>
                
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Antes de você explorar essa plataforma incrível, vamos fazer um <strong>mini teste super rápido</strong> para medirmos seu conhecimento de inglês! 
                </p>
                
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 mb-6">
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold">⏱️ Apenas 5-7 minutos</span><br/>
                    <span className="text-gray-600">10 questões divertidas para descobrir seu nível!</span>
                  </p>
                </div>
                
                <div className="space-y-3">
                  <button
                    onClick={handleStartPlacementTest}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 shadow-lg"
                  >
                    Vamos lá! 🚀
                  </button>
                  
                  <button
                    onClick={handleClosePopup}
                    className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-6 rounded-lg transition-colors"
                  >
                    Depois, prometo! 😅
                  </button>
                </div>
                
                <p className="text-xs text-gray-500 mt-4">
                  💡 Dica: Quanto mais cedo você fizer o teste, mais personalizado será seu aprendizado!
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;

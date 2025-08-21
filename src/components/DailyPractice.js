import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { doc, updateDoc, getDoc, increment } from 'firebase/firestore';
import { db } from '../firebase/config';
import { TranslatableWord, TranslatablePhrase, TranslatableText } from './TranslationHelper';
import { Headphones, Mic, BookOpen, MessageSquare } from 'lucide-react';

function DailyPractice() {
  const { currentUser } = useAuth();
  const [currentExercise, setCurrentExercise] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [userData, setUserData] = useState(null);
  const [startTime, setStartTime] = useState(null);

  // Start timer when component mounts
  useEffect(() => {
    setStartTime(Date.now());
    
    // Fetch current user data
    const fetchUserData = async () => {
      if (currentUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists()) {
            setUserData(userDoc.data());
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        }
      }
    };
    
    fetchUserData();
  }, [currentUser]);

  // Save study time when component unmounts
  useEffect(() => {
    return () => {
      if (startTime && currentUser) {
        const studyTime = Math.floor((Date.now() - startTime) / 1000); // in seconds
        saveStudyTime(studyTime);
      }
    };
  }, [startTime, currentUser]);

  const saveStudyTime = async (studyTime) => {
    if (currentUser && studyTime > 0) {
      try {
        await updateDoc(doc(db, 'users', currentUser.uid), {
          totalStudyTime: increment(studyTime)
        });
      } catch (error) {
        console.error('Error saving study time:', error);
      }
    }
  };

  const saveProgress = async (pointsEarned = 0, streakIncrement = 0) => {
    if (currentUser) {
      try {
        const userRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userRef);
        
        if (userDoc.exists()) {
          const currentData = userDoc.data();
          const today = new Date().toDateString();
          const lastPracticeDate = currentData.lastPractice ? new Date(currentData.lastPractice.toDate()).toDateString() : null;
          
          let newStreak = currentData.streak || 0;
          let newPoints = currentData.points || 0;
          
          // Check if this is a consecutive day
          if (lastPracticeDate === today) {
            // Already practiced today, just add points
            newPoints += pointsEarned;
          } else if (lastPracticeDate === new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString()) {
            // Consecutive day, increment streak
            newStreak += 1;
            newPoints += pointsEarned;
          } else {
            // Break in streak, reset to 1
            newStreak = 1;
            newPoints += pointsEarned;
          }
          
          await updateDoc(userRef, {
            points: newPoints,
            streak: newStreak,
            lastPractice: new Date()
          });
          
          // Update local state
          setUserData(prev => ({
            ...prev,
            points: newPoints,
            streak: newStreak,
            lastPractice: new Date()
          }));
        }
      } catch (error) {
        console.error('Error saving progress:', error);
      }
    }
  };

  const exercises = [
    {
      type: 'fill-blanks',
      title: 'Complete as lacunas com as palavras corretas',
      icon: BookOpen,
      color: 'blue',
      points: 10,
      content: [
        {
          phrase: "Good morning! How ___ you today?",
          blanks: ["are"],
          answer: "are",
          translation: "Bom dia! Como você está hoje?",
          context: "Saudação matinal e pergunta sobre bem-estar"
        },
        {
          phrase: "I ___ to study English every day",
          blanks: ["want"],
          answer: "want",
          translation: "Eu quero estudar inglês todos os dias",
          context: "Expressando desejo e rotina"
        },
        {
          phrase: "She ___ beautiful and intelligent",
          blanks: ["is"],
          answer: "is",
          translation: "Ela é bonita e inteligente",
          context: "Descrevendo características de alguém"
        }
      ]
    },
    {
      type: 'translation',
      title: 'Traduza as frases para português',
      icon: MessageSquare,
      color: 'green',
      points: 15,
      content: [
        {
          phrase: "Nice to meet you!",
          translation: "Prazer em conhecê-lo/a!",
          context: "Expressão de prazer ao conhecer alguém"
        },
        {
          phrase: "What time is it?",
          translation: "Que horas são?",
          context: "Perguntando sobre o horário"
        },
        {
          phrase: "I love learning new languages",
          translation: "Eu amo aprender novos idiomas",
          context: "Expressando paixão por aprendizado"
        }
      ]
    },
    {
      type: 'vocabulary',
      title: 'Vocabulário do dia',
      icon: BookOpen,
      color: 'purple',
      points: 20,
      content: [
        {
          word: "beautiful",
          translation: "bonito/a",
          context: "Adjetivo para descrever algo agradável aos olhos",
          example: "What a beautiful day!"
        },
        {
          word: "important",
          translation: "importante",
          context: "Algo que tem grande valor ou significado",
          example: "Education is very important."
        },
        {
          word: "difficult",
          translation: "difícil",
          context: "Algo que requer esforço para fazer",
          example: "This exercise is difficult."
        }
      ]
    },
    {
      type: 'conversation',
      title: 'Diálogo do dia',
      icon: MessageSquare,
      color: 'orange',
      points: 25,
      content: [
        {
          speaker: "Maria",
          text: "Hello! How are you today?",
          translation: "Olá! Como você está hoje?",
          context: "Saudação e pergunta sobre bem-estar"
        },
        {
          speaker: "João",
          text: "I'm fine, thank you! And you?",
          translation: "Estou bem, obrigado! E você?",
          context: "Respondendo à saudação e retribuindo a pergunta"
        },
        {
          speaker: "Maria",
          text: "I'm great! Let's study English together!",
          translation: "Estou ótima! Vamos estudar inglês juntos!",
          context: "Expressando entusiasmo e fazendo proposta"
        }
      ]
    },
    {
      type: 'listening',
      title: '🎧 Exercício de Listening',
      icon: Headphones,
      color: 'indigo',
      description: "Pratique sua compreensão auditiva com áudios gerados por IA",
      action: "Ir para Listening",
      route: '/listening-exercise',
      points: 30
    },
    {
      type: 'speaking',
      title: '🗣️ Exercício de Speaking',
      icon: Mic,
      color: 'pink',
      description: "Pratique sua pronúncia e receba feedback em tempo real",
      action: "Ir para Speaking",
      route: '/speaking-exercise',
      points: 35
    }
  ];

  const handleAnswerChange = (exerciseIndex, itemIndex, value) => {
    setUserAnswers(prev => ({
      ...prev,
      [`${exerciseIndex}-${itemIndex}`]: value
    }));
  };

  const checkAnswers = async () => {
    setShowResults(true);
    
    // Calculate points earned
    let correctAnswers = 0;
    const currentEx = exercises[currentExercise];
    
    if (currentEx.type === 'fill-blanks') {
      currentEx.content.forEach((item, itemIndex) => {
        const userAnswer = userAnswers[`${currentExercise}-${itemIndex}`];
        if (userAnswer && userAnswer.toLowerCase() === item.answer.toLowerCase()) {
          correctAnswers++;
        }
      });
      
      // Award points based on performance
      const pointsEarned = Math.floor((correctAnswers / currentEx.content.length) * currentEx.points);
      if (pointsEarned > 0) {
        await saveProgress(pointsEarned, 1);
      }
    }
  };

  const resetExercise = () => {
    setUserAnswers({});
    setShowResults(false);
  };

  const nextExercise = () => {
    if (currentExercise < exercises.length - 1) {
      setCurrentExercise(currentExercise + 1);
      setUserAnswers({});
      setShowResults(false);
    }
  };

  const previousExercise = () => {
    if (currentExercise > 0) {
      setCurrentExercise(currentExercise - 1);
      setUserAnswers({});
      setShowResults(false);
    }
  };

  const currentEx = exercises[currentExercise];

  // Special handling for Listening and Speaking exercises
  if (currentEx.type === 'listening' || currentEx.type === 'speaking') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              🎯 Prática Diária de Inglês
            </h1>
            <p className="text-lg text-gray-600">
              Exercício {currentExercise + 1} de {exercises.length}: {currentEx.title}
            </p>
            <div className="mt-4">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${((currentExercise + 1) / exercises.length) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Special Exercise Card */}
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className={`w-24 h-24 bg-gradient-to-br from-${currentEx.color}-500 to-${currentEx.color}-600 rounded-full flex items-center justify-center mx-auto mb-6`}>
              <currentEx.icon className="w-12 h-12 text-white" />
            </div>
            
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {currentEx.title}
            </h2>
            
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              {currentEx.description}
            </p>
            
            <div className="bg-blue-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-700">
                <strong>🎁 Pontos disponíveis:</strong> {currentEx.points} pontos
              </p>
            </div>
            
            <div className="space-y-4">
              <button
                onClick={() => window.location.href = currentEx.route}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-xl transition-all transform hover:scale-105"
              >
                {currentEx.action} 🚀
              </button>
              
              <button
                onClick={() => setCurrentExercise(currentExercise + 1)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-6 rounded-xl transition-all"
              >
                Pular este exercício ⏭️
              </button>
            </div>
          </div>

          {/* Navigation */}
          <div className="mt-8 flex justify-between items-center">
            <button
              onClick={() => setCurrentExercise(Math.max(0, currentExercise - 1))}
              disabled={currentExercise === 0}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                currentExercise === 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gray-600 hover:bg-gray-700 text-white hover:scale-105'
              }`}
            >
              ← Anterior
            </button>

            <div className="text-sm text-gray-500">
              {currentExercise + 1} de {exercises.length} exercícios
            </div>

            <button
              onClick={() => setCurrentExercise(currentExercise + 1)}
              disabled={currentExercise === exercises.length - 1}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                currentExercise === exercises.length - 1
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white hover:scale-105'
              }`}
            >
              Próximo →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🎯 Prática Diária de Inglês
          </h1>
          <p className="text-lg text-gray-600">
            Exercício {currentExercise + 1} de {exercises.length}: {currentEx.title}
          </p>
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${((currentExercise + 1) / exercises.length) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Exercise Content */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className={`w-16 h-16 bg-gradient-to-br from-${currentEx.color}-500 to-${currentEx.color}-600 rounded-full flex items-center justify-center mr-4`}>
                <currentEx.icon className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {currentEx.title}
                </h2>
                <p className="text-sm text-gray-600">
                  🎁 {currentEx.points} pontos disponíveis
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {currentEx.content.map((item, itemIndex) => (
              <div key={itemIndex} className="border-l-4 border-blue-500 pl-6 py-4 bg-blue-50 rounded-r-lg">
                {currentEx.type === 'fill-blanks' && (
                  <div>
                    <div className="mb-4">
                      <span className="text-lg font-medium text-gray-800">
                        {item.phrase.split('___').map((part, partIndex) => (
                          <span key={partIndex}>
                            {part}
                            {partIndex < item.phrase.split('___').length - 1 && (
                              <input
                                type="text"
                                className="inline-block w-24 h-8 bg-white border-2 border-blue-300 rounded mx-2 text-center text-blue-600 font-bold focus:outline-none focus:border-blue-500"
                                value={userAnswers[`${currentExercise}-${itemIndex}`] || ''}
                                onChange={(e) => handleAnswerChange(currentExercise, itemIndex, e.target.value)}
                                placeholder="..."
                              />
                            )}
                          </span>
                        ))}
                      </span>
                    </div>
                    
                    {/* Translation helper */}
                    <TranslatablePhrase
                      phrase={item.phrase.replace('___', `[${item.answer}]`)}
                      translation={item.translation}
                      context={item.context}
                    />
                    
                    {/* Answer feedback */}
                    {showResults && (
                      <div className={`mt-3 p-3 rounded-lg ${
                        userAnswers[`${currentExercise}-${itemIndex}`]?.toLowerCase() === item.answer.toLowerCase()
                          ? 'bg-green-100 border border-green-300'
                          : 'bg-red-100 border border-red-300'
                      }`}>
                        <div className="font-medium">
                          {userAnswers[`${currentExercise}-${itemIndex}`]?.toLowerCase() === item.answer.toLowerCase()
                            ? '✅ Correto!'
                            : '❌ Incorreto!'
                          }
                        </div>
                        <div className="text-sm text-gray-600">
                          Resposta correta: <strong>{item.answer}</strong>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {currentEx.type === 'translation' && (
                  <div>
                    <div className="mb-4">
                      <TranslatablePhrase
                        phrase={item.phrase}
                        translation={item.translation}
                        context={item.context}
                      />
                    </div>
                  </div>
                )}

                {currentEx.type === 'vocabulary' && (
                  <div>
                    <div className="mb-4">
                      <TranslatableWord word={item.word} />
                      <p className="text-sm text-gray-600 mt-2">
                        {item.example}
                      </p>
                    </div>
                  </div>
                )}

                {currentEx.type === 'conversation' && (
                  <div>
                    <div className="mb-4">
                      <div className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                          {item.speaker.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-blue-600 mb-1">
                            {item.speaker}:
                          </div>
                          <TranslatablePhrase
                            phrase={item.text}
                            translation={item.translation}
                            context={item.context}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Exercise Actions */}
          <div className="mt-8 flex justify-between items-center">
            <button
              onClick={previousExercise}
              disabled={currentExercise === 0}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                currentExercise === 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white hover:scale-105'
              }`}
            >
              ← Anterior
            </button>

            <div className="flex space-x-3">
              {!showResults ? (
                <button
                  onClick={checkAnswers}
                  className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-all hover:scale-105"
                >
                  Verificar Respostas ✅
                </button>
              ) : (
                <button
                  onClick={resetExercise}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-all hover:scale-105"
                >
                  Tentar Novamente 🔄
                </button>
              )}
            </div>

            <button
              onClick={nextExercise}
              disabled={currentExercise === exercises.length - 1}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                currentExercise === exercises.length - 1
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white hover:scale-105'
              }`}
            >
              Próximo →
            </button>
          </div>
        </div>

        {/* Translation Tips */}
        <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">
            💡 Dicas de Tradução
          </h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <strong>Palavras azuis:</strong> Passe o mouse para ver tradução
            </div>
            <div>
              <strong>Ícone do olho:</strong> Clique para revelar tradução completa
            </div>
            <div>
              <strong>Contexto:</strong> Entenda quando usar cada expressão
            </div>
            <div>
              <strong>Exemplos:</strong> Veja como usar em frases reais
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DailyPractice;

import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { TranslatableWord, TranslatablePhrase, TranslatableText } from './TranslationHelper';

function PlacementTest() {
  const { currentUser } = useAuth();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [userLevel, setUserLevel] = useState('');

  useEffect(() => {
    // Mark that user has completed the placement test
    if (currentUser) {
      localStorage.setItem(`placementTest_${currentUser.uid}`, 'completed');
      sessionStorage.removeItem(`newUser_${currentUser.uid}`); // Clear new user flag
    }
  }, [currentUser]);

  const questions = [
    // Listening Questions (3)
    {
      type: 'listening',
      question: "Listen to the audio and choose the correct response:",
      audio: "Hello, how are you today?",
      options: [
        "I'm fine, thank you",
        "Goodbye, see you later",
        "My name is John",
        "I'm from Brazil"
      ],
      correct: 0,
      explanation: "The audio says 'Hello, how are you today?' and the appropriate response is 'I'm fine, thank you'"
    },
    {
      type: 'listening',
      question: "Listen and choose the word you hear:",
      audio: "beautiful",
      options: ["beautiful", "wonderful", "amazing", "perfect"],
      correct: 0,
      explanation: "The audio clearly says 'beautiful'"
    },
    {
      type: 'listening',
      question: "Listen to the sentence and choose the missing word:",
      audio: "I ___ to school every day",
      options: ["go", "went", "going", "goes"],
      correct: 0,
      explanation: "The sentence is in present simple: 'I go to school every day'"
    },

    // Reading Questions (3)
    {
      type: 'reading',
      question: "Read this text and answer the question:",
      text: "Maria is a student. She studies English every day. She loves learning new words and practicing with her friends.",
      questionText: "What does Maria love?",
      options: [
        "Studying math",
        "Learning new words",
        "Playing sports",
        "Watching TV"
      ],
      correct: 1,
      explanation: "The text clearly states 'She loves learning new words'"
    },
    {
      type: 'reading',
      question: "Read and complete the sentence:",
      text: "The weather is ___ today. I can see the sun shining.",
      options: ["cold", "hot", "beautiful", "rainy"],
      correct: 2,
      explanation: "Since the sun is shining, the weather is beautiful"
    },
    {
      type: 'reading',
      question: "Read this email and choose the best response:",
      text: "Hi! I'm going to the party tonight. Would you like to come with me?",
      options: [
        "Yes, I'd love to!",
        "I don't know",
        "Maybe later",
        "I'm busy"
      ],
      correct: 0,
      explanation: "The most enthusiastic and appropriate response is 'Yes, I'd love to!'"
    },

    // Speaking/Writing/Pronunciation Questions (4)
    {
      type: 'speaking',
      question: "How would you ask someone's name in English?",
      options: [
        "What's your name?",
        "How old are you?",
        "Where are you from?",
        "How are you?"
      ],
      correct: 0,
      explanation: "The correct way to ask someone's name is 'What's your name?'"
    },
    {
      type: 'writing',
      question: "Complete this sentence with the correct verb form:",
      text: "She ___ English very well.",
      options: ["speak", "speaks", "speaking", "spoke"],
      correct: 1,
      explanation: "With 'she' (third person singular), we use 'speaks'"
    },
    {
      type: 'pronunciation',
      question: "Which word has the same vowel sound as 'cat'?",
      options: ["car", "cake", "cut", "cute"],
      correct: 2,
      explanation: "Both 'cat' and 'cut' have the same short 'a' vowel sound"
    },
    {
      type: 'grammar',
      question: "Choose the correct sentence:",
      options: [
        "I am going to the store",
        "I going to the store",
        "I goes to the store",
        "I go to the store yesterday"
      ],
      correct: 0,
      explanation: "The correct present continuous form is 'I am going to the store'"
    }
  ];

  const handleAnswer = (questionIndex, answerIndex) => {
    setAnswers(prev => ({
      ...prev,
      [questionIndex]: answerIndex
    }));
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((question, index) => {
      if (answers[index] === question.correct) {
        correct++;
      }
    });
    return correct;
  };

  const determineLevel = (score) => {
    if (score >= 8) return 'Avançado';
    if (score >= 5) return 'Intermediário';
    return 'Iniciante';
  };

  const submitTest = () => {
    const score = calculateScore();
    const level = determineLevel(score);
    setUserLevel(level);
    setShowResults(true);
  };

  const resetTest = () => {
    setCurrentQuestion(0);
    setAnswers({});
    setShowResults(false);
    setUserLevel('');
  };

  const currentQ = questions[currentQuestion];

  if (showResults) {
    const score = calculateScore();
    const level = determineLevel(score);
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-8">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">🎯</span>
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Resultado do Teste de Nível!
            </h1>
            
            <div className="mb-8">
              <div className="text-6xl font-bold text-blue-600 mb-2">
                {score}/{questions.length}
              </div>
              <div className="text-xl text-gray-600">
                Pontuação: {Math.round((score / questions.length) * 100)}%
              </div>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-green-50 p-6 rounded-xl mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Seu Nível: {level}
              </h2>
              <p className="text-gray-600">
                {level === 'Avançado' && "Parabéns! Você tem um excelente domínio do inglês!"}
                {level === 'Intermediário' && "Muito bom! Continue praticando para avançar ainda mais!"}
                {level === 'Iniciante' && "Ótimo começo! Vamos construir uma base sólida juntos!"}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {score}
                </div>
                <div className="text-sm text-gray-600">Respostas Corretas</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {questions.length - score}
                </div>
                <div className="text-sm text-gray-600">Respostas Incorretas</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {level}
                </div>
                <div className="text-sm text-gray-600">Nível Atual</div>
              </div>
            </div>

            <button
              onClick={resetTest}
              className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white font-bold py-3 px-8 rounded-xl transition-all hover:scale-105"
            >
              🔄 Fazer Teste Novamente
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🎓 Teste de Nível de Inglês
          </h1>
          <p className="text-lg text-gray-600">
            Questão {currentQuestion + 1} de {questions.length}
          </p>
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {currentQ.question}
            </h2>

            {/* Question Content */}
            {currentQ.type === 'listening' && (
              <div className="bg-blue-50 p-4 rounded-lg mb-4">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">🎧</span>
                  <div>
                    <p className="font-medium text-blue-800">Áudio:</p>
                    <TranslatablePhrase
                      phrase={currentQ.audio}
                      translation="Clique no ícone do olho para ver a tradução"
                      context="Esta é a frase que você deve ouvir no áudio"
                    />
                  </div>
                </div>
              </div>
            )}

            {currentQ.type === 'reading' && (
              <div className="bg-green-50 p-4 rounded-lg mb-4">
                <div className="flex items-start space-x-3">
                  <span className="text-2xl">📖</span>
                  <div>
                    <p className="font-medium text-green-800 mb-2">Texto:</p>
                    <TranslatableText text={currentQ.text} />
                    {currentQ.questionText && (
                      <p className="font-medium text-green-800 mt-2">
                        Pergunta: {currentQ.questionText}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {currentQ.type === 'speaking' && (
              <div className="bg-purple-50 p-4 rounded-lg mb-4">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">🗣️</span>
                  <p className="font-medium text-purple-800">
                    Escolha a melhor resposta para esta situação
                  </p>
                </div>
              </div>
            )}

            {currentQ.type === 'writing' && (
              <div className="bg-orange-50 p-4 rounded-lg mb-4">
                <div className="flex items-start space-x-3">
                  <span className="text-2xl">✍️</span>
                  <div>
                    <p className="font-medium text-orange-800 mb-2">Complete a frase:</p>
                    <TranslatablePhrase
                      phrase={currentQ.text}
                      translation="Clique no ícone do olho para ver a tradução"
                      context="Complete a lacuna com a forma correta do verbo"
                    />
                  </div>
                </div>
              </div>
            )}

            {currentQ.type === 'pronunciation' && (
              <div className="bg-yellow-50 p-4 rounded-lg mb-4">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">🔊</span>
                  <p className="font-medium text-yellow-800">
                    Identifique palavras com o mesmo som
                  </p>
                </div>
              </div>
            )}

            {currentQ.type === 'grammar' && (
              <div className="bg-indigo-50 p-4 rounded-lg mb-4">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">📚</span>
                  <p className="font-medium text-indigo-800">
                    Escolha a frase gramaticalmente correta
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Answer Options */}
          <div className="space-y-3 mb-6">
            {currentQ.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswer(currentQuestion, index)}
                className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                  answers[currentQuestion] === index
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    answers[currentQuestion] === index
                      ? 'border-blue-500 bg-blue-500 text-white'
                      : 'border-gray-300 text-gray-400'
                  }`}>
                    {answers[currentQuestion] === index ? '✓' : String.fromCharCode(65 + index)}
                  </div>
                  <span className="font-medium">
                    <TranslatableText text={option} />
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Navigation */}
          <div className="flex justify-between items-center">
            <button
              onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
              disabled={currentQuestion === 0}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                currentQuestion === 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gray-600 hover:bg-gray-700 text-white hover:scale-105'
              }`}
            >
              ← Anterior
            </button>

            <div className="text-sm text-gray-500">
              {Object.keys(answers).length} de {questions.length} respondidas
            </div>

            {currentQuestion < questions.length - 1 ? (
              <button
                onClick={() => setCurrentQuestion(currentQuestion + 1)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-all hover:scale-105"
              >
                Próxima →
              </button>
            ) : (
              <button
                onClick={submitTest}
                disabled={Object.keys(answers).length < questions.length}
                className={`px-6 py-3 rounded-lg font-bold transition-all ${
                  Object.keys(answers).length < questions.length
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white hover:scale-105'
                }`}
              >
                🎯 Ver Resultados
              </button>
            )}
          </div>
        </div>

        {/* Translation Help */}
        <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">
            💡 Como usar as traduções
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

export default PlacementTest;

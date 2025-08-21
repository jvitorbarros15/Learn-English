import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, CheckCircle, XCircle, RefreshCw, Mic, Headphones } from 'lucide-react';
import openaiService from '../services/openaiService';
import { TranslatableWord, TranslatablePhrase } from './TranslationHelper';

function ListeningExercise() {
  const [currentExercise, setCurrentExercise] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState('alloy');
  const [score, setScore] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);

  const audioRef = useRef(null);

  const exercises = [
    {
      id: 1,
      title: 'Saudações e Apresentações',
      audioText: "Hello! My name is Sarah. I'm from Canada. Nice to meet you!",
      translation: "Olá! Meu nome é Sarah. Eu sou do Canadá. Prazer em conhecê-lo/a!",
      context: "Apresentação formal em inglês",
      options: [
        "Hello! My name is Sarah. I'm from Canada. Nice to meet you!",
        "Goodbye! I'm going home now. See you later!",
        "How are you today? I'm feeling great!",
        "What time is it? I need to check my watch."
      ],
      correct: 0,
      difficulty: 'beginner'
    },
    {
      id: 2,
      title: 'Pedindo Direções',
      audioText: "Excuse me, could you tell me how to get to the nearest subway station?",
      translation: "Desculpe, você poderia me dizer como chegar à estação de metrô mais próxima?",
      context: "Pedindo informações na rua",
      options: [
        "Excuse me, could you tell me how to get to the nearest subway station?",
        "I'm sorry, I don't speak English very well.",
        "The weather is beautiful today, isn't it?",
        "What would you like to eat for dinner?"
      ],
      correct: 0,
      difficulty: 'intermediate'
    },
    {
      id: 3,
      title: 'Fazendo Pedidos',
      audioText: "I'd like to order a large coffee and a blueberry muffin, please.",
      translation: "Eu gostaria de pedir um café grande e um muffin de mirtilo, por favor.",
      context: "Fazendo pedido em uma cafeteria",
      options: [
        "I'd like to order a large coffee and a blueberry muffin, please.",
        "The movie starts at 8 PM tonight.",
        "Can you help me with my homework?",
        "I love listening to music on weekends."
      ],
      correct: 0,
      difficulty: 'intermediate'
    },
    {
      id: 4,
      title: 'Conversa Casual',
      audioText: "What do you usually do on weekends? I like going to the movies and trying new restaurants.",
      translation: "O que você costuma fazer nos fins de semana? Eu gosto de ir ao cinema e experimentar novos restaurantes.",
      context: "Conversa casual sobre hobbies",
      options: [
        "What do you usually do on weekends? I like going to the movies and trying new restaurants.",
        "The bus is running late today due to traffic.",
        "I need to buy groceries for dinner tonight.",
        "Have you finished reading that book I recommended?"
      ],
      correct: 0,
      difficulty: 'advanced'
    },
    {
      id: 5,
      title: 'Expressando Opiniões',
      audioText: "In my opinion, learning a new language opens up so many opportunities for personal and professional growth.",
      translation: "Na minha opinião, aprender um novo idioma abre muitas oportunidades para crescimento pessoal e profissional.",
      context: "Expressando opinião sobre aprendizado",
      options: [
        "In my opinion, learning a new language opens up so many opportunities for personal and professional growth.",
        "The library is closed on Sundays and holidays.",
        "I forgot to bring my umbrella and it's raining.",
        "What's your favorite type of music?"
      ],
      correct: 0,
      difficulty: 'advanced'
    }
  ];

  const currentEx = exercises[currentExercise];

  // Generate audio when exercise changes
  useEffect(() => {
    if (currentEx) {
      generateAudio(currentEx.audioText);
    }
  }, [currentExercise]);

  const generateAudio = async (text) => {
    try {
      setLoading(true);
      const url = await openaiService.textToSpeech(text, selectedVoice);
      setAudioUrl(url);
      setLoading(false);
    } catch (error) {
      console.error('Error generating audio:', error);
      setLoading(false);
    }
  };

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  const handleAnswerSubmit = () => {
    const correct = userAnswer === currentEx.options[currentEx.correct];
    setIsCorrect(correct);
    setShowResults(true);
    
    if (correct) {
      setScore(score + 1);
    }
    setTotalAnswered(totalAnswered + 1);
  };

  const handleNextExercise = () => {
    if (currentExercise < exercises.length - 1) {
      setCurrentExercise(currentExercise + 1);
      setUserAnswer('');
      setShowResults(false);
      setIsCorrect(false);
    }
  };

  const handlePreviousExercise = () => {
    if (currentExercise > 0) {
      setCurrentExercise(currentExercise - 1);
      setUserAnswer('');
      setShowResults(false);
      setIsCorrect(false);
    }
  };

  const handleRetry = () => {
    setUserAnswer('');
    setShowResults(false);
    setIsCorrect(false);
  };

  const handleVoiceChange = (voice) => {
    setSelectedVoice(voice);
    if (currentEx) {
      generateAudio(currentEx.audioText);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🎧 Exercícios de Listening
          </h1>
          <p className="text-lg text-gray-600">
            Exercício {currentExercise + 1} de {exercises.length}: {currentEx.title}
          </p>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${((currentExercise + 1) / exercises.length) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Score */}
          <div className="mt-4 flex justify-center space-x-8">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{score}</div>
              <div className="text-sm text-gray-600">Corretas</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{totalAnswered}</div>
              <div className="text-sm text-gray-600">Respondidas</div>
            </div>
          </div>
        </div>

        {/* Exercise Card */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* Voice Selection */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
              <Headphones className="w-5 h-5 mr-2" />
              Escolha a Voz
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {openaiService.getAvailableVoices().map((voice) => (
                <button
                  key={voice.id}
                  onClick={() => handleVoiceChange(voice.id)}
                  className={`p-2 rounded-lg text-sm font-medium transition-all ${
                    selectedVoice === voice.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <div className="font-bold">{voice.name}</div>
                  <div className="text-xs opacity-75">{voice.gender}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Audio Player */}
          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-900 mb-3 flex items-center">
              <Volume2 className="w-5 h-5 mr-2" />
              Ouça o Áudio
            </h3>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={handlePlayPause}
                disabled={loading || !audioUrl}
                className={`p-4 rounded-full transition-all ${
                  loading || !audioUrl
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : isPlaying
                    ? 'bg-red-500 hover:bg-red-600 text-white'
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                }`}
              >
                {loading ? (
                  <RefreshCw className="w-6 h-6 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-6 h-6" />
                ) : (
                  <Play className="w-6 h-6" />
                )}
              </button>
              
              <div className="flex-1">
                <div className="text-sm text-gray-600 mb-1">
                  {loading ? 'Gerando áudio...' : 'Clique para ouvir'}
                </div>
                <div className="text-xs text-gray-500">
                  Voz: {openaiService.getAvailableVoices().find(v => v.id === selectedVoice)?.name}
                </div>
              </div>
            </div>

            {/* Hidden Audio Element */}
            {audioUrl && (
              <audio
                ref={audioRef}
                src={audioUrl}
                onEnded={handleAudioEnded}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
              />
            )}
          </div>

          {/* Exercise Content */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">
                {currentEx.title}
              </h3>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(currentEx.difficulty)}`}>
                {currentEx.difficulty}
              </span>
            </div>

            {/* Context */}
            <div className="mb-4 p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-400">
              <p className="text-sm text-yellow-800">
                <strong>Contexto:</strong> {currentEx.context}
              </p>
            </div>

            {/* Translation Helper */}
            <div className="mb-4">
              <TranslatablePhrase
                phrase={currentEx.audioText}
                translation={currentEx.translation}
                context={currentEx.context}
              />
            </div>
          </div>

          {/* Answer Options */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Qual frase você ouviu?
            </h3>
            
            <div className="space-y-3">
              {currentEx.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => setUserAnswer(option)}
                  className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                    userAnswer === option
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      userAnswer === option
                        ? 'border-blue-500 bg-blue-500 text-white'
                        : 'border-gray-300 text-gray-400'
                    }`}>
                      {userAnswer === option ? '✓' : String.fromCharCode(65 + index)}
                    </div>
                    <span className="font-medium">
                      <TranslatableText text={option} />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Results */}
          {showResults && (
            <div className={`mb-6 p-4 rounded-lg border-2 ${
              isCorrect
                ? 'bg-green-100 border-green-300'
                : 'bg-red-100 border-red-300'
            }`}>
              <div className="flex items-center space-x-3 mb-2">
                {isCorrect ? (
                  <CheckCircle className="w-6 h-6 text-green-600" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-600" />
                )}
                <div className="font-bold text-lg">
                  {isCorrect ? '✅ Correto!' : '❌ Incorreto!'}
                </div>
              </div>
              
              {!isCorrect && (
                <div className="text-sm text-gray-700">
                  <strong>Resposta correta:</strong> {currentEx.options[currentEx.correct]}
                </div>
              )}
              
              <div className="mt-3">
                <button
                  onClick={handleRetry}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-all"
                >
                  🔄 Tentar Novamente
                </button>
              </div>
            </div>
          )}

          {/* Exercise Actions */}
          <div className="flex justify-between items-center">
            <button
              onClick={handlePreviousExercise}
              disabled={currentExercise === 0}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                currentExercise === 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gray-600 hover:bg-gray-700 text-white hover:scale-105'
              }`}
            >
              ← Anterior
            </button>

            <div className="flex space-x-3">
              {!showResults ? (
                <button
                  onClick={handleAnswerSubmit}
                  disabled={!userAnswer}
                  className={`px-6 py-3 rounded-lg font-bold transition-all ${
                    !userAnswer
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-green-600 hover:bg-green-700 text-white hover:scale-105'
                  }`}
                >
                  Verificar Resposta ✅
                </button>
              ) : (
                <button
                  onClick={handleNextExercise}
                  disabled={currentExercise === exercises.length - 1}
                  className={`px-6 py-3 rounded-lg font-bold transition-all ${
                    currentExercise === exercises.length - 1
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 text-white hover:scale-105'
                  }`}
                >
                  Próximo Exercício →
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">
            💡 Dicas para Listening
          </h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <strong>🎧 Ouça várias vezes:</strong> Reproduza o áudio quantas vezes precisar
            </div>
            <div>
              <strong>🗣️ Repita em voz alta:</strong> Pratique a pronúncia das frases
            </div>
            <div>
              <strong>📝 Anote palavras-chave:</strong> Foque nas palavras principais
            </div>
            <div>
              <strong>🎯 Contexto é tudo:</strong> Use o contexto para entender melhor
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ListeningExercise;





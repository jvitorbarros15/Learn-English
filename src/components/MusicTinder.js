import React, { useState, useEffect, useRef } from 'react';
import { Heart, X, Music2, RefreshCw, ExternalLink, Play, Pause, BookOpen } from 'lucide-react';
import spotifyService from '../services/spotifyService';

function MusicTinder() {
  const [currentSong, setCurrentSong] = useState(null);
  const [songs, setSongs] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSpotifyConnected, setIsSpotifyConnected] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showEmbed, setShowEmbed] = useState(false);
  const [likedSongs, setLikedSongs] = useState([]);
  const [showLibrary, setShowLibrary] = useState(false);
  const [swipeDirection, setSwipeDirection] = useState(null);
  const [seenSongs, setSeenSongs] = useState(new Set());
  const [showExercises, setShowExercises] = useState(false);
  const [currentExerciseSong, setCurrentExerciseSong] = useState(null);
  
  const audioRef = useRef(null);

  useEffect(() => {
    checkSpotifyAuth();
    loadLikedSongs();
    loadSeenSongs();
  }, []);

  useEffect(() => {
    if (isSpotifyConnected) {
      fetchSongs();
    }
  }, [isSpotifyConnected]);

  useEffect(() => {
    if (currentIndex < songs.length && songs.length > 0) {
      // Find the next unseen song
      let nextUnseenIndex = currentIndex;
      while (nextUnseenIndex < songs.length && seenSongs.has(songs[nextUnseenIndex].id)) {
        nextUnseenIndex++;
      }
      
      // If we found an unseen song, use it; otherwise, end of songs
      if (nextUnseenIndex < songs.length) {
        setCurrentSong(songs[nextUnseenIndex]);
        setCurrentIndex(nextUnseenIndex);
        setShowEmbed(false);
        setIsPlaying(false);
        setSwipeDirection(null);
        
        // Set audio source if preview is available
        if (audioRef.current && songs[nextUnseenIndex].previewUrl) {
          audioRef.current.src = songs[nextUnseenIndex].previewUrl;
          audioRef.current.load();
        }
      } else {
        // All remaining songs have been seen
        setCurrentSong(null);
      }
    }
  }, [currentIndex, songs, seenSongs]);

  const checkSpotifyAuth = () => {
    const isAuth = spotifyService.isAuthenticated();
    setIsSpotifyConnected(isAuth);
    if (!isAuth) {
      setLoading(false);
    }
  };

  const connectSpotify = () => {
    spotifyService.logout();
    const authUrl = spotifyService.getAuthUrl();
    window.location.href = authUrl;
  };

  const loadLikedSongs = () => {
    const saved = localStorage.getItem('likedSongs');
    if (saved) {
      setLikedSongs(JSON.parse(saved));
    }
  };

  const saveLikedSong = (song) => {
    // Check if song is already in library to prevent duplicates
    const isDuplicate = likedSongs.some(likedSong => likedSong.id === song.id);
    
    if (!isDuplicate) {
      const updated = [...likedSongs, { ...song, likedAt: new Date().toISOString() }];
      setLikedSongs(updated);
      localStorage.setItem('likedSongs', JSON.stringify(updated));
    } else {
      // Show feedback that song is already in library
      console.log(`Song "${song.title}" is already in your library!`);
    }
  };

  const loadSeenSongs = () => {
    const saved = localStorage.getItem('seenSongs');
    if (saved) {
      setSeenSongs(new Set(JSON.parse(saved)));
    }
  };

  const saveSeenSong = (songId) => {
    const updated = new Set([...seenSongs, songId]);
    setSeenSongs(updated);
    localStorage.setItem('seenSongs', JSON.stringify(Array.from(updated)));
  };

  const removeLikedSong = (songId) => {
    const updated = likedSongs.filter(song => song.id !== songId);
    setLikedSongs(updated);
    localStorage.setItem('likedSongs', JSON.stringify(updated));
  };

  const fetchSongs = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('=== Starting to fetch songs ===');
      
      // Use the playlist that has working previews
      const playlistId = '5CcCaUYWYgrYebCC50SnEF'; // SONGS WE ALL KNOW😛
      console.log('Playlist ID:', playlistId);
      
      const fetchedSongs = await spotifyService.getPlaylistSongs(playlistId, 20); // Get more songs
      console.log('Fetched songs result:', fetchedSongs);
      console.log('Fetched songs length:', fetchedSongs?.length || 0);
      
      if (fetchedSongs && fetchedSongs.length > 0) {
        console.log('Setting songs in state:', fetchedSongs);
        setSongs(fetchedSongs);
        setCurrentIndex(0);
      } else {
        console.log('No songs found, throwing error');
        throw new Error('Nenhuma música encontrada nesta playlist.');
      }
      
    } catch (error) {
      console.error('Error fetching songs:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePlayPause = () => {
    if (!currentSong) return;

    if (currentSong.previewUrl) {
      // Use preview URL if available
      if (audioRef.current) {
        if (isPlaying) {
          audioRef.current.pause();
        } else {
          audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
      }
    } else {
      // Show Spotify embed for preview
      setShowEmbed(!showEmbed);
    }
  };

  const handleSwipeLeft = () => {
    if (currentSong) {
      setSwipeDirection('left');
      saveSeenSong(currentSong.id); // Mark song as seen
      
      setTimeout(() => {
        if (currentIndex < songs.length - 1) {
          setCurrentIndex(currentIndex + 1);
        } else {
          // End of songs
          setCurrentSong(null);
        }
      }, 300);
    }
  };

  const handleSwipeRight = () => {
    if (currentSong) {
      // Check if song is already in library
      const isAlreadyLiked = likedSongs.some(song => song.id === currentSong.id);
      
      if (isAlreadyLiked) {
        // Show feedback that song is already liked
        alert(`🎵 "${currentSong.title}" já está na sua biblioteca!\n\nVocê pode encontrá-la na biblioteca.`);
        return;
      }
      
      setSwipeDirection('right');
      saveLikedSong(currentSong);
      saveSeenSong(currentSong.id); // Mark song as seen
      
      setTimeout(() => {
        // Move to next song
        if (currentIndex < songs.length - 1) {
          setCurrentIndex(currentIndex + 1);
        } else {
          // End of songs
          setCurrentSong(null);
        }
      }, 300);
    }
  };

  const refreshSongs = () => {
    setCurrentIndex(0);
    setError(null);
    setSeenSongs(new Set()); // Reset seen songs
    localStorage.removeItem('seenSongs'); // Clear from localStorage
    fetchSongs();
  };

  const openInSpotify = () => {
    if (currentSong?.externalUrl) {
      window.open(currentSong.externalUrl, '_blank');
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  const handleAudioPlay = () => {
    setIsPlaying(true);
  };

  const handleAudioPause = () => {
    setIsPlaying(false);
  };

  const toggleLibrary = () => {
    setShowLibrary(!showLibrary);
  };

  const startExercises = (song) => {
    setCurrentExerciseSong(song);
    setShowExercises(true);
  };

  const closeExercises = () => {
    setShowExercises(false);
    setCurrentExerciseSong(null);
  };

  const generateExercises = (song) => {
    // Generate different types of exercises based on the song
    const exercises = [
      {
        type: 'fill-blanks',
        title: 'Complete as lacunas',
        content: [
          {
            phrase: "I'm feeling so ___ today",
            blanks: ["happy"],
            translation: "Estou me sentindo tão feliz hoje",
            context: "Expressar estado emocional positivo"
          },
          {
            phrase: "The ___ is shining bright",
            blanks: ["sun"],
            translation: "O sol está brilhando intensamente",
            context: "Descrever o clima"
          },
          {
            phrase: "I want to ___ with you",
            blanks: ["dance"],
            translation: "Eu quero dançar com você",
            context: "Expressar desejo de interação"
          }
        ]
      },
      {
        type: 'translation',
        title: 'Traduza para português',
        content: [
          {
            phrase: "I can't stop thinking about you",
            translation: "Não consigo parar de pensar em você",
            context: "Expressar sentimentos românticos"
          },
          {
            phrase: "Let's make this moment last forever",
            translation: "Vamos fazer este momento durar para sempre",
            context: "Expressar desejo de permanência"
          },
          {
            phrase: "You're the one I've been waiting for",
            translation: "Você é a pessoa que eu estava esperando",
            context: "Expressar encontro de alma gêmea"
          }
        ]
      },
      {
        type: 'vocabulary',
        title: 'Vocabulário da música',
        content: [
          {
            word: "melody",
            translation: "melodia",
            context: "Sequência de notas musicais",
            example: "The melody of this song is beautiful"
          },
          {
            word: "rhythm",
            translation: "ritmo",
            context: "Padrão de batidas na música",
            example: "I love the rhythm of this track"
          },
          {
            word: "harmony",
            translation: "harmonia",
            context: "Combinação de sons agradáveis",
            example: "The harmony is perfect"
          }
        ]
      }
    ];
    
    return exercises;
  };

  // Show Spotify connection screen
  if (!isSpotifyConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-8">
            <Music2 className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            🎵 Conecte com Spotify
          </h1>
          <p className="text-gray-600 mb-8">
            Para usar o Music Tinder, você precisa conectar sua conta Spotify.
          </p>
          <button
            onClick={connectSpotify}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-8 rounded-xl transition-all"
          >
            <Music2 className="w-6 h-6 inline mr-2" />
            Conectar com Spotify
          </button>
        </div>
      </div>
    );
  }

  // Show loading screen
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <RefreshCw className="w-12 h-12 text-white animate-spin" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Carregando Músicas... 🎵
          </h2>
        </div>
      </div>
    );
  }

  // Show error screen
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Erro ao Carregar 😔
          </h2>
          <p className="text-gray-600 mb-6">
            {error}
          </p>
          <button
            onClick={refreshSongs}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-3 px-6 rounded-lg transition-all"
          >
            Tentar Novamente 🎵
          </button>
        </div>
      </div>
    );
  }

  // Show end of songs screen
  if (!currentSong || songs.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Music2 className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            🎵 Acabaram as músicas!
          </h2>
          <p className="text-gray-600 mb-4">
            Você já viu todas as {songs.length} músicas desta playlist.
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Músicas curtidas: {likedSongs.length} | Músicas vistas: {seenSongs.size}
          </p>
          
          <div className="flex flex-col space-y-3">
            <button
              onClick={refreshSongs}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-3 px-6 rounded-lg transition-all"
            >
              🔄 Ver Todas Novamente
            </button>
            
            {likedSongs.length > 0 && (
              <button
                onClick={toggleLibrary}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-all"
              >
                📚 Ver Biblioteca ({likedSongs.length})
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Show exercises screen
  if (showExercises && currentExerciseSong) {
    const exercises = generateExercises(currentExerciseSong);
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          {/* Exercises Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={closeExercises}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-all flex items-center space-x-2"
              >
                <BookOpen className="w-5 h-5" />
                <span>Voltar à Biblioteca</span>
              </button>
              
              <h1 className="text-3xl font-bold text-gray-900">
                🎓 Exercícios de Inglês
              </h1>
              
              <div className="w-32"></div> {/* Spacer */}
            </div>
            <p className="text-gray-600">
              Treine inglês com: <span className="font-bold text-blue-600">{currentExerciseSong.title}</span> - {currentExerciseSong.artist}
            </p>
          </div>

          {/* Exercises Content */}
          <div className="space-y-8">
            {exercises.map((exercise, exerciseIndex) => (
              <div key={exerciseIndex} className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
                  {exercise.title}
                </h2>
                
                <div className="space-y-6">
                  {exercise.content.map((item, itemIndex) => (
                    <div key={itemIndex} className="border-l-4 border-blue-500 pl-6 py-4 bg-blue-50 rounded-r-lg">
                      {exercise.type === 'fill-blanks' && (
                        <div>
                          <div className="mb-3">
                            <span className="text-lg font-medium text-gray-800">
                              {item.phrase.split('___').map((part, partIndex) => (
                                <span key={partIndex}>
                                  {part}
                                  {partIndex < item.phrase.split('___').length - 1 && (
                                    <span className="inline-block w-20 h-6 bg-white border-2 border-blue-300 rounded mx-2 text-center text-blue-600 font-bold">
                                      {item.blanks[0]}
                                    </span>
                                  )}
                                </span>
                              ))}
                            </span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <button
                              className="text-blue-600 hover:text-blue-800 text-sm font-medium underline"
                              onMouseEnter={(e) => {
                                e.target.nextSibling.style.display = 'block';
                              }}
                              onMouseLeave={(e) => {
                                e.target.nextSibling.style.display = 'none';
                              }}
                            >
                              Tradução da frase
                            </button>
                            <div 
                              className="hidden bg-white p-3 rounded-lg shadow-lg border border-gray-200 text-sm text-gray-700 max-w-xs"
                              style={{ position: 'absolute', zIndex: 10 }}
                            >
                              <strong>Tradução:</strong> {item.translation}
                              <br />
                              <strong>Contexto:</strong> {item.context}
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {exercise.type === 'translation' && (
                        <div>
                          <div className="mb-3">
                            <p className="text-lg font-medium text-gray-800 mb-2">
                              {item.phrase}
                            </p>
                            <div className="flex items-center space-x-3">
                              <button
                                className="text-blue-600 hover:text-blue-800 text-sm font-medium underline"
                                onMouseEnter={(e) => {
                                  e.target.nextSibling.style.display = 'block';
                                }}
                                onMouseLeave={(e) => {
                                  e.target.nextSibling.style.display = 'none';
                                }}
                              >
                                Tradução
                              </button>
                              <div 
                                className="hidden bg-white p-3 rounded-lg shadow-lg border border-gray-200 text-sm text-gray-700 max-w-xs"
                                style={{ position: 'absolute', zIndex: 10 }}
                              >
                                <strong>Tradução:</strong> {item.translation}
                                <br />
                                <strong>Contexto:</strong> {item.context}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {exercise.type === 'vocabulary' && (
                        <div>
                          <div className="mb-3">
                            <p className="text-lg font-medium text-gray-800 mb-2">
                              <span 
                                className="text-blue-600 cursor-help"
                                onMouseEnter={(e) => {
                                  e.target.nextSibling.style.display = 'block';
                                }}
                                onMouseLeave={(e) => {
                                  e.target.nextSibling.style.display = 'none';
                                }}
                              >
                                {item.word}
                              </span>
                              <div 
                                className="hidden bg-white p-3 rounded-lg shadow-lg border border-gray-200 text-sm text-gray-700 max-w-xs absolute"
                                style={{ zIndex: 10 }}
                              >
                                <strong>Tradução:</strong> {item.translation}
                                <br />
                                <strong>Contexto:</strong> {item.context}
                                <br />
                                <strong>Exemplo:</strong> {item.example}
                              </div>
                            </p>
                            <p className="text-sm text-gray-600">
                              {item.example}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Exercise Actions */}
          <div className="mt-8 text-center">
            <button
              onClick={closeExercises}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-all"
            >
              🎵 Voltar à Biblioteca
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show library screen
  if (showLibrary) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          {/* Library Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={toggleLibrary}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-all flex items-center space-x-2"
              >
                <Music2 className="w-5 h-5" />
                <span>Voltar ao Tinder</span>
              </button>
              
              <h1 className="text-3xl font-bold text-gray-900">
                📚 Sua Biblioteca de Músicas
              </h1>
              
              <div className="w-32"></div> {/* Spacer */}
            </div>
            <p className="text-gray-600">
              Treine inglês com as músicas que você curtiu! 🎵
            </p>
          </div>

          {/* Library Content */}
          {likedSongs.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
                <Heart className="w-12 h-12 text-gray-400" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Nenhuma música curtida ainda 😔
              </h2>
              <p className="text-gray-600 mb-6">
                Volte ao Music Tinder e comece a curtir músicas para treinar inglês!
              </p>
              <button
                onClick={toggleLibrary}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-3 px-6 rounded-lg transition-all"
              >
                Voltar ao Tinder 🎵
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {likedSongs.map((song, index) => (
                <div key={song.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all transform hover:scale-105">
                  {/* Song Image */}
                  <div className="relative h-48 bg-gradient-to-br from-purple-500 to-pink-500">
                    {song.imageUrl ? (
                      <img 
                        src={song.imageUrl} 
                        alt={song.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Music2 className="w-16 h-16 text-white opacity-80 absolute inset-0 m-auto" />
                    )}
                    
                    {/* Like Badge */}
                    <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                      ❤️ Curtida
                    </div>
                  </div>
                  
                  {/* Song Info */}
                  <div className="p-4">
                    <h3 className="font-bold text-lg text-gray-900 mb-1 truncate">
                      {song.title}
                    </h3>
                    <p className="text-gray-600 mb-2 truncate">
                      {song.artist}
                    </p>
                    <p className="text-sm text-gray-500 mb-4 truncate">
                      {song.album}
                    </p>
                    
                    {/* Action Buttons */}
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => window.open(song.externalUrl, '_blank')}
                        className="bg-green-600 hover:bg-green-700 text-white text-xs font-medium py-2 px-2 rounded-lg transition-all flex items-center justify-center space-x-1"
                        title="Abrir no Spotify"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span className="hidden sm:inline">Spotify</span>
                      </button>
                      <button
                        onClick={() => startExercises(song)}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium py-2 px-2 rounded-lg transition-all flex items-center justify-center space-x-1"
                        title="Treinar inglês"
                      >
                        <BookOpen className="w-3 h-3" />
                        <span className="hidden sm:inline">Treinar</span>
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Tem certeza que quer remover "${song.title}" da sua biblioteca?`)) {
                            removeLikedSong(song.id);
                          }
                        }}
                        className="bg-red-600 hover:bg-red-700 text-white text-xs font-medium py-2 px-2 rounded-lg transition-all flex items-center justify-center space-x-1"
                        title="Remover da biblioteca"
                      >
                        <X className="w-3 h-3" />
                        <span className="hidden sm:inline">Remover</span>
                      </button>
                    </div>
                    
                    {/* Liked Date */}
                    <p className="text-xs text-gray-400 mt-3 text-center">
                      Curtida em {new Date(song.likedAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Main swipe interface
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 py-8">
      <div className="max-w-md mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={toggleLibrary}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all flex items-center space-x-2"
            >
              <BookOpen className="w-5 h-5" />
              <span>Biblioteca ({likedSongs.length})</span>
            </button>
            
            <h1 className="text-3xl font-bold text-gray-900">
              🎵 Music Tinder
            </h1>
            
            <div className="w-24"></div> {/* Spacer for centering */}
          </div>
          <p className="text-gray-600">
            Swipe para direita se gostar da música!
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Restam {songs.length - seenSongs.size} músicas para ver
          </p>
        </div>

        {/* Song Card */}
        <div className={`bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-300 transform ${
          swipeDirection === 'left' ? 'translate-x-[-100%] opacity-0' :
          swipeDirection === 'right' ? 'translate-x-[100%] opacity-0' :
          'translate-x-0 opacity-100'
        }`}>
          {/* Song Image */}
          <div className="relative h-80 bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center overflow-hidden">
            {currentSong.imageUrl ? (
              <img 
                src={currentSong.imageUrl} 
                alt={currentSong.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <Music2 className="w-24 h-24 text-white opacity-80" />
            )}
            
            {/* Swipe Direction Overlay */}
            {swipeDirection && (
              <div className={`absolute inset-0 flex items-center justify-center text-white text-6xl font-bold ${
                swipeDirection === 'right' ? 'bg-green-500 bg-opacity-80' : 'bg-red-500 bg-opacity-80'
              }`}>
                {swipeDirection === 'right' ? '❤️' : '❌'}
              </div>
            )}
            
            {/* Already Liked Badge */}
            {!swipeDirection && likedSongs.some(song => song.id === currentSong?.id) && (
              <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                ❤️ Já Curtida
              </div>
            )}
            
            <div className="absolute bottom-4 left-4 right-4">
              <div className="bg-black bg-opacity-50 text-white p-3 rounded-lg">
                <h2 className="text-xl font-bold">{currentSong.title}</h2>
                <p className="text-sm opacity-90">{currentSong.artist}</p>
                <p className="text-xs opacity-75">{currentSong.album}</p>
              </div>
            </div>
          </div>

          {/* Audio Controls */}
          <div className="p-6">
            <div className="flex items-center justify-center mb-6 space-x-4">
              <button
                onClick={handlePlayPause}
                className={`w-16 h-16 rounded-full flex items-center justify-center text-white transition-all ${
                  currentSong?.previewUrl 
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600' 
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
                title={currentSong?.previewUrl ? 'Tocar Preview' : 'Mostrar Preview no Spotify'}
              >
                {currentSong?.previewUrl ? (
                  isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8" />
                ) : (
                  <Play className="w-8 h-8" />
                )}
              </button>
              
              <button
                onClick={openInSpotify}
                className="w-16 h-16 bg-green-600 hover:bg-green-700 rounded-full flex items-center justify-center text-white transition-all"
                title="Abrir no Spotify"
              >
                <ExternalLink className="w-8 h-8" />
              </button>
            </div>
            
            <p className="text-center text-sm text-gray-600 mb-4">
              {currentSong?.previewUrl 
                ? '🎵 Clique no botão rosa para ouvir o preview' 
                : '🎵 Clique no botão azul para mostrar o preview no Spotify'
              }
            </p>

            {/* Spotify Embed for Preview */}
            {showEmbed && currentSong && (
              <div className="mb-6">
                <div className="bg-gray-100 rounded-lg p-4">
                  <p className="text-center text-sm text-gray-600 mb-3">
                    🎵 Preview da música no Spotify:
                  </p>
                  <iframe
                    src={`https://open.spotify.com/embed/track/${currentSong.id}?utm_source=generator`}
                    width="100%"
                    height="80"
                    frameBorder="0"
                    allowFullScreen=""
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    style={{ borderRadius: '8px' }}
                  ></iframe>
                </div>
              </div>
            )}
            
            {/* Swipe Buttons */}
            <div className="flex space-x-4">
              <button
                onClick={handleSwipeLeft}
                className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold py-4 px-6 rounded-xl transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center space-x-2 shadow-lg"
              >
                <X className="w-6 h-6" />
                <span>Passar</span>
              </button>
              <button
                onClick={handleSwipeRight}
                className={`flex-1 font-bold py-4 px-6 rounded-xl transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center space-x-2 shadow-lg ${
                  likedSongs.some(song => song.id === currentSong?.id)
                    ? 'bg-gray-500 hover:bg-gray-600 cursor-not-allowed'
                    : 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700'
                }`}
                disabled={likedSongs.some(song => song.id === currentSong?.id)}
              >
                <Heart className="w-6 h-6" />
                <span>
                  {likedSongs.some(song => song.id === currentSong?.id) ? 'Já Curtida' : 'Gostar'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Música {seenSongs.size + 1} de {songs.length}
          </p>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
            <div 
              className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${((seenSongs.size + 1) / songs.length) * 100}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {songs.length - seenSongs.size} músicas restantes
          </p>
        </div>

        {/* Refresh Button */}
        <div className="mt-6 text-center">
          <button
            onClick={refreshSongs}
            className="bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4 inline mr-2" />
            Atualizar Músicas
          </button>
        </div>
      </div>

      {/* Hidden Audio Element for Preview */}
      <audio
        ref={audioRef}
        onEnded={handleAudioEnded}
        onPlay={handleAudioPlay}
        onPause={handleAudioPause}
        preload="none"
      />
    </div>
  );
}

export default MusicTinder;


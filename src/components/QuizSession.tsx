import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AICharacter } from './AICharacter';
import { Question, getAIFeedback, generateSpeech, analyzeStudentState, StudentAnalysis, smartMatchOption } from '../services/gemini';
import { playBase64Audio } from '../utils/audio';
import { CheckCircle2, XCircle, Mic, ArrowRight, Trophy, Camera, User, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { cn, stripMarkdown } from '../utils';

interface QuizSessionProps {
  subject: string;
  questions: Question[];
  studentName: string;
  teacher: any;
  openaiKey?: string;
  initialMode?: 'touch' | 'voice';
  onComplete: (
    score: number, 
    feedback: string, 
    smartScore?: number, 
    avgConfidence?: number, 
    primaryEmotion?: string
  ) => void;
}

export const QuizSession: React.FC<QuizSessionProps> = ({ subject, questions, studentName, teacher, openaiKey, initialMode = 'touch', onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [transcription, setTranscription] = useState("");
  const [showExplanation, setShowExplanation] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());
  const [responses, setResponses] = useState<any[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [studentAnalyses, setStudentAnalyses] = useState<StudentAnalysis[]>([]);
  const [cameraActive, setCameraActive] = useState(false);
  const [answeringMode, setAnsweringMode] = useState<'touch' | 'voice'>(initialMode);
  const [isAutoListening, setIsAutoListening] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nextTimerRef = useRef<NodeJS.Timeout | null>(null);

  const currentQuestion = questions[currentIndex];

  const speak = async (text: string, mood: string = 'warm', autoListen: boolean = false) => {
    if (isPlaying) return;
    setIsPlaying(true);
    
    const cleanText = stripMarkdown(text);
    const base64Audio = await generateSpeech(cleanText, teacher.personality, mood);
    
    const onEnd = () => {
      setIsPlaying(false);
      if (autoListen && answeringMode === 'voice' && !selectedOption) {
        startListening();
      }
    };

    if (base64Audio) {
      try {
        await playBase64Audio(base64Audio);
        onEnd();
      } catch (e) {
        console.error('Web Audio API failed, falling back to basic Audio element', e);
        const audio = new Audio(`data:audio/wav;base64,${base64Audio}`);
        audio.onended = onEnd;
        audio.onerror = () => {
          console.error('Audio element failed, falling back to browser TTS');
          fallbackToBrowserTTS(cleanText, onEnd);
        };
        audio.play().catch(() => fallbackToBrowserTTS(cleanText, onEnd));
      }
    } else {
      fallbackToBrowserTTS(cleanText, onEnd);
    }
  };

  const fallbackToBrowserTTS = (text: string, onEnd?: () => void) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.onend = () => {
      setIsPlaying(false);
      if (onEnd) onEnd();
    };
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (currentQuestion) {
      speak(currentQuestion.text, 'question', true);
      setStartTime(Date.now());
      // Capture student state at the start of each question
      setTimeout(captureStudentState, 2000);
    }
  }, [currentIndex, currentQuestion, answeringMode]);

  useEffect(() => {
    startCamera();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (nextTimerRef.current) {
        clearTimeout(nextTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (cameraActive && !selectedOption) {
      interval = setInterval(captureStudentState, 5000);
    }
    return () => clearInterval(interval);
  }, [cameraActive, selectedOption]);

  const startCamera = async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        // Small delay to ensure hardware is released
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      // Try ideal constraints first
      const constraints = { 
        video: { 
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 }
        } 
      };

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (e: any) {
        console.warn("Ideal camera constraints failed, trying simple constraints:", e);
        // Fallback to simplest constraints
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }
      
      streamRef.current = stream;
      setCameraActive(true);
    } catch (err: any) {
      console.error("Error accessing camera:", err);
      setCameraActive(false);
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        alert("Camera access was denied. Please allow camera access in your browser settings to see yourself and get AI feedback!");
      } else if (err.name === 'NotReadableError' || err.name === 'AbortError') {
        alert("Your camera is already being used by another app. Please close other apps using the camera and try again!");
      } else {
        alert("We couldn't start your camera. Please check your connection and try again!");
      }
    }
  };

  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(e => console.error("Error playing video:", e));
    }
  }, [cameraActive]);

  const captureStudentState = async () => {
    if (!videoRef.current || !canvasRef.current || !cameraActive) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const base64Image = canvas.toDataURL('image/jpeg', 0.5).split(',')[1];

    const analysis = await analyzeStudentState(base64Image);
    setStudentAnalyses(prev => [...prev, analysis]);
  };

  const handleOptionClick = (option: string) => {
    if (selectedOption) return;
    
    setSelectedOption(option);
    const correct = option === currentQuestion.correctAnswer;
    setIsCorrect(correct);
    
    const responseTime = Date.now() - startTime;
    
    // Capture state again during the answer
    captureStudentState();

    setResponses(prev => [...prev, {
      questionId: currentQuestion.id,
      correct,
      responseTime,
      option
    }]);

    if (correct) {
      setScore(prev => prev + 1);
      const praises = [
        "Excellent! That is correct.",
        "Well done! You got it right!",
        "Perfect! You are doing great!",
        "Correct! I am so proud of you!"
      ];
      speak(praises[Math.floor(Math.random() * praises.length)], 'excited');
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } else {
      const encouragements = [
        "Good try! Let me explain.",
        "Not quite, but you are learning! Here is why.",
        "Almost! Let's look at the correct answer together.",
        "Don't worry, mistakes help us learn! Here is the explanation."
      ];
      speak(encouragements[Math.floor(Math.random() * encouragements.length)], 'calm');
    }
    
    setShowExplanation(true);

    // Automated transition after 2 seconds (faster for "immediate" feel)
    if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
    nextTimerRef.current = setTimeout(() => {
      nextQuestion();
    }, 2000);
  };

  const nextQuestion = async () => {
    if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
    
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsCorrect(null);
      setShowExplanation(false);
    } else {
      // Calculate final metrics including "IQ" (Smart Score)
      const avgConfidence = studentAnalyses.length > 0 
        ? Math.round(studentAnalyses.reduce((acc, curr) => acc + curr.confidence, 0) / studentAnalyses.length)
        : 70;
      
      const emotions = studentAnalyses.map(a => a.emotion);
      const primaryEmotion = emotions.length > 0 
        ? emotions.sort((a,b) => emotions.filter(v => v===a).length - emotions.filter(v => v===b).length).pop() 
        : "Happy";

      const accuracy = (score / questions.length) * 100;
      const smartScore = Math.round((accuracy * 0.6) + (avgConfidence * 0.4));

      const results = { 
        subject, 
        score, 
        total: questions.length, 
        responses, 
        analyses: studentAnalyses,
        smartScore
      };

      const feedback = await getAIFeedback(results, studentName, teacher);
      onComplete(score, feedback, smartScore, avgConfidence, primaryEmotion);
    }
  };

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("Speech recognition not supported in this browser.");
      return;
    }
    
    setIsListening(true);
    setTranscription("");
    // @ts-ignore
    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = 'en-NG';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      setTranscription(transcript);
      console.log("Voice transcript:", transcript);
      
      if (event.results[0].isFinal) {
        const matchedOption = currentQuestion.options.find(opt => 
          transcript.includes(opt.toLowerCase())
        );
        
        if (matchedOption) {
          handleOptionClick(matchedOption);
        } else {
          // Try smart matching if simple match fails
          smartMatchOption(transcript, currentQuestion.options, openaiKey).then(smartMatch => {
            if (smartMatch) {
              handleOptionClick(smartMatch);
            } else {
              // Try to match by index (e.g., "first one", "option one")
              const numberWords = ['one', 'two', 'three', 'four'];
              const index = numberWords.findIndex(word => transcript.includes(word));
              if (index !== -1 && currentQuestion.options[index]) {
                handleOptionClick(currentQuestion.options[index]);
              }
            }
          });
        }
        setIsListening(false);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      setIsListening(false);
      if (event.error === 'not-allowed') {
        alert("Microphone access was denied. Please check your browser settings.");
      }
    };
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-8 flex flex-col gap-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 bg-amber-400 rounded-3xl shadow-lg shadow-amber-200 flex items-center justify-center font-black text-2xl text-white border-2 border-white/20">
            {currentIndex + 1}
          </div>
          <div>
            <h2 className="text-3xl font-black font-display text-slate-900">{subject} Quiz</h2>
            <div className="flex gap-2 mt-2">
              <button 
                onClick={() => setAnsweringMode('touch')}
                  className={cn(
                    "text-[10px] px-4 py-1.5 rounded-xl font-black uppercase tracking-widest transition-all border",
                    answeringMode === 'touch' 
                      ? "bg-slate-900 text-white border-slate-900 shadow-md" 
                      : "bg-white text-slate-500 border-slate-100 hover:border-slate-200"
                  )}
              >
                Touch Mode
              </button>
                  <button 
                    onClick={() => setAnsweringMode('voice')}
                    className={cn(
                      "text-[10px] px-4 py-1.5 rounded-xl font-black uppercase tracking-widest transition-all border",
                      answeringMode === 'voice' 
                        ? "bg-primary text-white border-primary shadow-md shadow-primary/20" 
                        : "bg-white text-slate-500 border-slate-100 hover:border-slate-200"
                    )}
                  >
                    Voice Mode
                  </button>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100">
          <Trophy className="text-amber-500 w-6 h-6" />
          <span className="font-black text-xl text-slate-800">{score}<span className="text-slate-400 mx-1">/</span>{questions.length}</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_2fr] gap-10 items-start">
        <div className="flex flex-col gap-6 sticky top-8">
          {/* AI Teacher Preview */}
          <div className="relative w-full aspect-square bg-slate-900 rounded-[2.5rem] border-2 border-white/10 overflow-hidden shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
            <div className="absolute top-6 left-6 z-20 flex items-center gap-2 bg-black/20 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
              <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
              <span className="text-white text-[9px] font-black uppercase tracking-widest">Teacher</span>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <AICharacter 
                config={teacher}
                mood={isPlaying ? 'talking' : (selectedOption ? (isCorrect ? 'happy' : 'thinking') : 'happy')} 
              />
            </div>
          </div>

          {/* Student Camera Preview */}
          <div className="relative w-full aspect-video bg-slate-800 rounded-[2rem] border-2 border-white/5 overflow-hidden shadow-xl group">
            <div className="absolute top-4 left-4 z-30 flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-xl backdrop-blur-md border border-white/10">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              <span className="text-white text-[9px] font-black uppercase tracking-wider">Live Perception</span>
            </div>
            {!cameraActive ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-4 p-6 text-center">
                <div className="w-16 h-16 bg-white/5 rounded-3xl flex items-center justify-center border border-white/5">
                  <Camera size={32} className="text-slate-500" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-400">Camera is Off</p>
                  <p className="text-[10px] text-slate-600 leading-relaxed">We use your camera to analyze your confidence and emotions!</p>
                </div>
                <button 
                  onClick={startCamera}
                  className="px-6 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest text-white border border-white/10 transition-all"
                >
                  Start Camera
                </button>
              </div>
            ) : (
              <>
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted 
                  className="w-full h-full object-cover mirror"
                />
                <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-xl backdrop-blur-md border border-white/10">
                  <User size={14} className="text-white" />
                  <span className="text-white text-[10px] font-black uppercase tracking-widest">{studentName}</span>
                </div>
                {isListening && (
                  <div className="absolute inset-0 bg-primary/20 flex items-center justify-center z-10 pointer-events-none backdrop-blur-[2px]">
                    <div className="flex gap-1.5 items-end h-12">
                      {[1, 2, 3, 4, 5].map(i => (
                        <motion.div
                          key={i}
                          animate={{ height: [12, 40, 12] }}
                          transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.1 }}
                          className="w-1.5 bg-white rounded-full shadow-lg"
                        />
                      ))}
                    </div>
                  </div>
                )}
                {studentAnalyses.length > 0 && (
                  <div className="absolute top-4 right-4 z-20 bg-emerald-500 text-white px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg animate-in fade-in slide-in-from-top-2 border border-white/20">
                    {studentAnalyses[studentAnalyses.length - 1].emotion}
                  </div>
                )}
              </>
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>

          <div className="cartoon-card p-5 bg-white text-sm font-medium italic w-full text-center border-slate-100 shadow-sm">
            {answeringMode === 'voice' ? (
              <p className="text-primary font-bold animate-pulse">"I'm listening for your voice, {studentName}!"</p>
            ) : (
              <p className="text-slate-500">"I'm watching your progress, {studentName}!"</p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-8">
          <motion.div 
            key={currentIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="cartoon-card p-10 sm:p-14 bg-white relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-32 -mt-32" />
            <p className="text-3xl font-black text-slate-800 mb-12 relative z-10 leading-tight">{currentQuestion.text}</p>
            
            <div className="grid grid-cols-1 gap-4 relative z-10">
              {currentQuestion.options.map((option) => (
                <button
                  key={option}
                  onClick={() => handleOptionClick(option)}
                  disabled={!!selectedOption}
                  className={cn(
                    "cartoon-button text-left py-6 px-8 transition-all border-2",
                    selectedOption === option 
                      ? (isCorrect ? "bg-emerald-500 text-white border-emerald-600 shadow-lg shadow-emerald-200" : "bg-rose-500 text-white border-rose-600 shadow-lg shadow-rose-200")
                      : "bg-white border-slate-50 hover:border-primary/30 hover:bg-slate-50/50",
                    selectedOption && option === currentQuestion.correctAnswer && !isCorrect && "bg-emerald-50 border-emerald-200 text-emerald-700"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xl">{option}</span>
                    {selectedOption === option && (
                      isCorrect ? <CheckCircle2 className="w-8 h-8" /> : <XCircle className="w-8 h-8" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </motion.div>

          <AnimatePresence>
            {showExplanation && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="cartoon-card p-8 bg-amber-50 border-amber-100 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-100/50 rounded-full -mr-16 -mt-16" />
                <div className="flex items-start gap-4 relative z-10">
                  <div className="p-2 bg-white rounded-xl shadow-sm border border-amber-200">
                    <Sparkles className="text-amber-500" />
                  </div>
                  <div>
                    <p className="font-black text-amber-900 uppercase tracking-widest text-[10px] mb-2">{teacher.name} says:</p>
                    <p className="text-amber-800 text-lg font-medium leading-relaxed">{currentQuestion.explanation}</p>
                  </div>
                </div>
                <button 
                  onClick={nextQuestion}
                  className="cartoon-button bg-primary text-white mt-8 flex items-center gap-3 ml-auto py-3 px-8 shadow-lg shadow-primary/20 relative z-10"
                >
                  <span className="font-bold">Next Question</span> <ArrowRight className="w-5 h-5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {!selectedOption && answeringMode === 'touch' && (
            <button
              onClick={startListening}
              className={cn(
                "cartoon-button self-center flex flex-col items-center gap-3 min-w-[280px] py-6 px-10 shadow-xl transition-all",
                isListening ? "bg-rose-500 text-white animate-pulse border-rose-600 shadow-rose-200" : "bg-indigo-600 text-white border-indigo-700 shadow-indigo-200"
              )}
            >
              <div className="flex items-center gap-3">
                <Mic className={cn("w-6 h-6", isListening && "animate-bounce")} /> 
                <span className="font-bold text-xl">{isListening ? "Listening..." : "Answer with Voice"}</span>
              </div>
              {isListening && transcription && (
                <p className="text-xs font-medium italic opacity-80 bg-black/10 px-3 py-1 rounded-lg">"{transcription}"</p>
              )}
            </button>
          )}

          {!selectedOption && answeringMode === 'voice' && (
            <div className="flex flex-col items-center gap-4 py-8">
              <div className={cn(
                "w-24 h-24 rounded-[2rem] flex items-center justify-center transition-all border-4 shadow-2xl",
                isListening ? "bg-rose-500 text-white animate-pulse border-rose-400 shadow-rose-200" : "bg-slate-50 text-slate-300 border-slate-100 shadow-none"
              )}>
                <Mic size={48} />
              </div>
              <div className="text-center space-y-2">
                <p className="text-lg font-black text-slate-800 uppercase tracking-widest">
                  {isListening ? (transcription || "Speak now...") : "Waiting for you..."}
                </p>
                <button 
                  onClick={startListening}
                  className="text-xs font-bold underline text-slate-400 hover:text-primary transition-colors"
                >
                  Click if I'm not hearing you
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

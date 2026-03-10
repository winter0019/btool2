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
    <div className="max-w-4xl mx-auto p-6 flex flex-col gap-8">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-accent rounded-full border-4 border-slate-900 flex items-center justify-center font-bold">
            {currentIndex + 1}
          </div>
          <div>
            <h2 className="text-2xl font-bold font-display">{subject} Quiz</h2>
            <div className="flex gap-2 mt-1">
              <button 
                onClick={() => setAnsweringMode('touch')}
                className={cn(
                  "text-[10px] px-2 py-0.5 rounded-full border-2 border-slate-900 font-bold transition-all",
                  answeringMode === 'touch' ? "bg-secondary text-white" : "bg-white"
                )}
              >
                Touch Mode
              </button>
              <button 
                onClick={() => setAnsweringMode('voice')}
                className={cn(
                  "text-[10px] px-2 py-0.5 rounded-full border-2 border-slate-900 font-bold transition-all",
                  answeringMode === 'voice' ? "bg-primary text-white" : "bg-white"
                )}
              >
                Voice Mode
              </button>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border-4 border-slate-900">
          <Trophy className="text-yellow-500" />
          <span className="font-bold">{score} / {questions.length}</span>
        </div>
      </div>

      <div className="grid md:grid-cols-[1fr_2fr] gap-8 items-start">
        <div className="flex flex-col gap-4 sticky top-6">
          {/* AI Teacher Preview */}
          <div className="relative w-full aspect-square bg-slate-900 rounded-3xl border-8 border-slate-800 overflow-hidden shadow-xl">
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
            <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-white text-[10px] font-bold uppercase tracking-widest">Teacher</span>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <AICharacter 
                config={teacher}
                mood={isPlaying ? 'talking' : (selectedOption ? (isCorrect ? 'happy' : 'thinking') : 'happy')} 
              />
            </div>
          </div>

          {/* Student Camera Preview */}
          <div className="relative w-full aspect-video bg-slate-800 rounded-2xl border-4 border-slate-700 overflow-hidden shadow-lg group">
            <div className="absolute top-2 left-2 z-30 flex items-center gap-1.5 bg-black/60 px-2 py-1 rounded-full backdrop-blur-md border border-white/10">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              <span className="text-white text-[9px] font-bold uppercase tracking-wider">Live Perception</span>
            </div>
            {!cameraActive ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-4 p-4 text-center">
                <Camera size={32} />
                <div className="space-y-1">
                  <p className="text-xs font-bold">Camera is Off</p>
                  <p className="text-[10px] text-slate-400">We need your camera to see your smart smile!</p>
                </div>
                <button 
                  onClick={startCamera}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-bold text-white border border-white/20 transition-all"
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
                <div className="absolute bottom-2 left-2 z-20 flex items-center gap-2 bg-black/40 px-2 py-1 rounded-full backdrop-blur-sm">
                  <User size={12} className="text-white" />
                  <span className="text-white text-[10px] font-bold uppercase tracking-widest">{studentName}</span>
                </div>
                {isListening && (
                  <div className="absolute inset-0 bg-primary/10 flex items-center justify-center z-10 pointer-events-none">
                    <div className="flex gap-1 items-end h-8">
                      {[1, 2, 3, 4, 5].map(i => (
                        <motion.div
                          key={i}
                          animate={{ height: [8, 24, 8] }}
                          transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.1 }}
                          className="w-1 bg-primary rounded-full"
                        />
                      ))}
                    </div>
                  </div>
                )}
                {studentAnalyses.length > 0 && (
                  <div className="absolute top-2 right-2 z-20 bg-accent/90 text-slate-900 px-2 py-1 rounded-lg text-[10px] font-bold shadow-lg animate-in fade-in slide-in-from-top-1">
                    Emotion: {studentAnalyses[studentAnalyses.length - 1].emotion}
                  </div>
                )}
              </>
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>

          <div className="cartoon-card p-4 bg-white text-sm italic w-full text-center">
            {answeringMode === 'voice' ? (
              <p className="text-primary font-bold animate-pulse">"I'm listening for your voice, {studentName}!"</p>
            ) : (
              <p>"I'm watching your progress, {studentName}!"</p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <motion.div 
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="cartoon-card p-8 bg-white"
          >
            <p className="text-2xl font-medium mb-8">{currentQuestion.text}</p>
            
            <div className="grid grid-cols-1 gap-4">
              {currentQuestion.options.map((option) => (
                <button
                  key={option}
                  onClick={() => handleOptionClick(option)}
                  disabled={!!selectedOption}
                  className={cn(
                    "cartoon-button text-left transition-all",
                    selectedOption === option 
                      ? (isCorrect ? "bg-green-400" : "bg-red-400")
                      : "bg-white hover:bg-slate-50",
                    selectedOption && option === currentQuestion.correctAnswer && !isCorrect && "bg-green-200"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span>{option}</span>
                    {selectedOption === option && (
                      isCorrect ? <CheckCircle2 /> : <XCircle />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </motion.div>

          <AnimatePresence>
            {showExplanation && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="cartoon-card p-6 bg-accent/20 border-accent"
              >
                <p className="font-bold mb-2">{teacher.name} says:</p>
                <p>{currentQuestion.explanation}</p>
                <button 
                  onClick={nextQuestion}
                  className="cartoon-button bg-primary text-white mt-4 flex items-center gap-2 ml-auto"
                >
                  Next Question <ArrowRight />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {!selectedOption && answeringMode === 'touch' && (
            <button
              onClick={startListening}
              className={cn(
                "cartoon-button self-center flex flex-col items-center gap-2 min-w-[200px]",
                isListening ? "bg-red-500 text-white animate-pulse" : "bg-secondary text-white"
              )}
            >
              <div className="flex items-center gap-2">
                <Mic /> {isListening ? "Listening..." : "Answer with Voice"}
              </div>
              {isListening && transcription && (
                <p className="text-[10px] italic opacity-80">"{transcription}"</p>
              )}
            </button>
          )}

          {!selectedOption && answeringMode === 'voice' && (
            <div className="flex flex-col items-center gap-2">
              <div className={cn(
                "w-16 h-16 rounded-full flex items-center justify-center transition-all",
                isListening ? "bg-red-500 text-white animate-ping" : "bg-slate-200 text-slate-400"
              )}>
                <Mic size={32} />
              </div>
              <p className="text-xs font-bold text-slate-500">
                {isListening ? (transcription || "Speak now...") : "Waiting for you to speak..."}
              </p>
              <button 
                onClick={startListening}
                className="text-[10px] underline text-slate-400"
              >
                Click if I'm not hearing you
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

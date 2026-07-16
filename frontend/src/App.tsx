import { useState, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import {
  FileText,
  UploadCloud,
  Moon,
  Sun,
  Trash2,
  Calendar,
  Briefcase,
  GraduationCap,
  Hammer,
  FolderGit2,
  Clock,
  ChevronLeft,
  Mail,
  Phone,
  MapPin,
  Globe,
  Award,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import type { ResumeData, HistoryItem } from "./types/resume";
import { JsonViewer } from "./components/JsonViewer";

type ProgressStep = "idle" | "extracting" | "ai_parsing" | "validating" | "done";

export default function App() {
  // Theme state (default dark)
  const [darkMode, setDarkMode] = useState(true);

  // File parsing states
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressStep, setProgressStep] = useState<ProgressStep>("idle");
  const [progressPercent, setProgressPercent] = useState(0);
  const [statusLog, setStatusLog] = useState<string>("");
  const [result, setResult] = useState<ResumeData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Resume list / history state
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [selectedFileName, setSelectedFileName] = useState<string>("");

  // Tab navigation in Profile Explorer
  const [activeTab, setActiveTab] = useState<
    "overview" | "experience" | "education" | "skills" | "projects"
  >("overview");

  // Effect to load history and configure initial theme
  useEffect(() => {
    // Load theme
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light") {
      setDarkMode(false);
      document.documentElement.classList.remove("dark");
    } else {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }

    // Load history
    const savedHistory = localStorage.getItem("resume_history");
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Theme toggle
  const toggleTheme = () => {
    if (darkMode) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setDarkMode(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setDarkMode(true);
    }
  };

  // Upload/Parse trigger
  const onDrop = (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    const targetFile = acceptedFiles[0];
    setError(null);
    setSelectedFileName(targetFile.name);
    parseResumeFile(targetFile);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024, // 20 MB
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
        ".docx",
      ],
      "application/msword": [".doc"],
      "text/plain": [".txt"],
    },
  });

  // Simulated progress stages to match API processing call
  const startProgressSimulation = (abortController: AbortController) => {
    setProgressStep("extracting");
    setProgressPercent(10);
    setStatusLog("Reading document structure and raw bytes...");

    const interval = setInterval(() => {
      if (abortController.signal.aborted) {
        clearInterval(interval);
        return;
      }

      setProgressPercent((prev) => {
        if (prev < 35) {
          if (prev === 28) {
            setProgressStep("ai_parsing");
            setStatusLog("Connected to OpenAI. Sending prompt instructions and text payload...");
          }
          return prev + 2;
        } else if (prev < 75) {
          if (prev === 50) {
            setStatusLog("AI engine running structured output inference using gpt-4o-mini...");
          }
          return prev + 1;
        } else if (prev < 95) {
          if (prev === 80) {
            setProgressStep("validating");
            setStatusLog("JSON schema payload received. Verifying Zod type constraints...");
          }
          return prev + 0.5;
        }
        return prev;
      });
    }, 150);

    return () => clearInterval(interval);
  };

  const parseResumeFile = async (selectedFile: File) => {
    setIsProcessing(true);
    setResult(null);
    setError(null);

    const abortController = new AbortController();
    const clearProgress = startProgressSimulation(abortController);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      // Perform backend POST API request
      const response = await fetch("http://localhost:5001/api/parser/resume", {
        method: "POST",
        body: formData,
        signal: abortController.signal,
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.message || "Failed to process the uploaded file.");
      }

      if (json.success && json.data) {
        // Complete the loader
        setProgressPercent(100);
        setProgressStep("done");
        setStatusLog("Parse complete!");

        setTimeout(() => {
          setResult(json.data);
          addToHistory(selectedFile.name, json.data);
          setIsProcessing(false);
        }, 500);
      } else {
        throw new Error("Invalid API response format.");
      }
    } catch (err: any) {
      abortController.abort();
      console.error("Upload error", err);
      
      let friendlyError = err.message;
      if (err.name === "AbortError") {
        friendlyError = "Parsing request timed out.";
      } else if (err.message.includes("Failed to fetch")) {
        friendlyError =
          "Cannot connect to the backend server. Please verify the backend is running on port 5001.";
      }
      
      setError(friendlyError);
      setIsProcessing(false);
      setProgressStep("idle");
    } finally {
      clearProgress();
    }
  };

  // Cache history
  const addToHistory = (name: string, data: ResumeData) => {
    const newItem: HistoryItem = {
      id: Math.random().toString(36).substring(2, 9),
      name,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "short",
      }),
      data,
    };

    const updated = [newItem, ...history.slice(0, 9)]; // Keep last 10 entries
    setHistory(updated);
    localStorage.setItem("resume_history", JSON.stringify(updated));
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter((item) => item.id !== id);
    setHistory(updated);
    localStorage.setItem("resume_history", JSON.stringify(updated));
    if (result && history.find((h) => h.id === id)?.data === result) {
      setResult(null);
    }
  };

  const loadFromHistory = (item: HistoryItem) => {
    setResult(item.data);
    setSelectedFileName(item.name);
    setError(null);
  };

  const resetParser = () => {
    setResult(null);
    setError(null);
    setProgressStep("idle");
    setProgressPercent(0);
  };

  return (
    <div className="relative min-h-screen flex flex-col font-sans transition-colors duration-300 bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 overflow-x-hidden">
      {/* Background Glowing Ambient Accents */}
      <div
        className="glow-bg w-[400px] h-[400px] bg-purple-500/10 dark:bg-purple-600/10 top-[-10%] left-[-10%]"
        style={{ animation: "pulseGlow 10s infinite" }}
      ></div>
      <div
        className="glow-bg w-[500px] h-[500px] bg-indigo-500/10 dark:bg-indigo-600/10 bottom-[-10%] right-[-10%]"
        style={{ animation: "pulseGlow 15s infinite" }}
      ></div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/70 dark:border-zinc-800/80 dark:bg-zinc-950/70 backdrop-blur-md transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-purple-600 to-indigo-600 text-white rounded-xl shadow-lg shadow-purple-500/25">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="font-extrabold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-500 bg-clip-text text-transparent dark:from-purple-400 dark:to-indigo-400">
                ANTIGRAVITY PARSER
              </h1>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">
                AI-Powered ATS Extraction Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/55 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              GPT-4o-mini active
            </span>

            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-300 transition-all shadow-sm"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10 flex flex-col justify-center">
        {/* Error Alert */}
        {error && (
          <div className="mb-6 flex gap-3 p-4 rounded-xl border border-red-200 bg-red-50 text-red-800 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-300">
            <AlertCircle className="w-5.5 h-5.5 shrink-0 text-red-600 dark:text-red-400" />
            <div className="text-sm">
              <span className="font-bold">Extraction Error:</span> {error}
              {error.includes("connect to the backend") && (
                <div className="mt-2 text-xs opacity-90 leading-relaxed">
                  Make sure you have created your <code className="px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-950 font-mono text-[11px]">.env</code> file in the <code className="px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-950 font-mono text-[11px]">backend/</code> directory with a valid <code className="px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-950 font-mono text-[11px]">OPENAI_API_KEY</code>, and started the server with <code className="px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-950 font-mono text-[11px]">npm run dev</code>.
                </div>
              )}
            </div>
          </div>
        )}

        {/* STATE 1: IDLE */}
        {!isProcessing && !result && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Upload Zone (Left/Center) */}
            <div className="lg:col-span-2 space-y-6">
              <div className="text-center lg:text-left space-y-2">
                <h2 className="text-3xl font-extrabold tracking-tight">
                  Convert resumes to structured JSON
                </h2>
                <p className="text-zinc-500 dark:text-zinc-400">
                  Upload resumes in PDF, Word, or Text formats to instantaneously normalize personal data, education history, work timeline, skills categories, and projects.
                </p>
              </div>

              {/* Upload Card */}
              <div
                {...getRootProps()}
                className={`relative group cursor-pointer border-2 border-dashed rounded-2xl p-12 flex flex-col items-center justify-center text-center transition-all ${
                  isDragActive
                    ? "border-purple-500 bg-purple-50/10 dark:bg-purple-950/10 shadow-lg shadow-purple-500/5 scale-[1.01]"
                    : "border-zinc-300 dark:border-zinc-800 hover:border-purple-400 dark:hover:border-purple-600 bg-white dark:bg-zinc-900/40 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/60"
                }`}
              >
                <input {...getInputProps()} />

                <div className="w-16 h-16 mb-4 rounded-full bg-purple-50 dark:bg-purple-950/40 flex items-center justify-center text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform shadow-inner">
                  <UploadCloud className="w-8 h-8" />
                </div>

                <h3 className="font-bold text-lg mb-1">
                  Drag & drop your resume file here
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6 max-w-xs leading-relaxed">
                  Support PDF, DOCX, DOC, or TXT formats (up to 20MB)
                </p>

                <button className="px-5 py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md shadow-purple-500/20 hover:shadow-lg transition-all active:scale-[0.98]">
                  Browse Files
                </button>
              </div>

              {/* Quick Specs Info Card */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: "PDF Parsing", text: "pdf-parse extraction" },
                  { label: "Word Parsing", text: "doc & docx native extraction" },
                  { label: "OpenAI Engine", text: "gpt-4o-mini structured schema" },
                  { label: "Zod Schema", text: "strict format verification" },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/20 text-center"
                  >
                    <div className="text-xs font-bold text-purple-600 dark:text-purple-400 mb-1">
                      {item.label}
                    </div>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                      {item.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Uploads Cache Sidebar (Right) */}
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-6 flex flex-col min-h-[350px]">
              <div className="flex items-center gap-2 mb-4 border-b border-zinc-100 dark:border-zinc-800 pb-3">
                <Clock className="w-4 h-4 text-purple-500" />
                <h3 className="font-bold text-sm">Recent Uploads</h3>
                {history.length > 0 && (
                  <span className="ml-auto px-2 py-0.5 rounded-md text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
                    {history.length}
                  </span>
                )}
              </div>

              {history.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
                  <FileText className="w-8 h-8 text-zinc-300 dark:text-zinc-700 mb-2" />
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    No recent uploads found. Parsed documents will be cached here.
                  </p>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[320px] pr-1">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => loadFromHistory(item)}
                      className="group cursor-pointer flex items-center justify-between p-3 rounded-xl border border-zinc-150 hover:border-purple-300 dark:border-zinc-800 hover:dark:border-purple-900/60 bg-zinc-50 dark:bg-zinc-950/40 hover:bg-purple-50/20 dark:hover:bg-purple-950/10 transition-all"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-purple-500 shrink-0" />
                        <div className="min-w-0">
                          <p className="font-bold text-xs truncate max-w-[140px] text-zinc-800 dark:text-zinc-200">
                            {item.name}
                          </p>
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                            {item.timestamp}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={(e) => deleteHistoryItem(item.id, e)}
                        className="p-1 rounded-lg text-zinc-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* STATE 2: PROCESSING (PIPELINE LOADING) */}
        {isProcessing && (
          <div className="max-w-xl w-full mx-auto p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl text-center space-y-6">
            <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-purple-500/10 dark:border-purple-400/10"></div>
              <div className="absolute inset-0 rounded-full border-4 border-t-purple-600 border-r-indigo-600 animate-spin"></div>
              <FileText className="w-8 h-8 text-purple-600 dark:text-purple-400" />
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-xl">Extracting Profile Details</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {selectedFileName}
              </p>
            </div>

            {/* Pipeline Stage Indicators */}
            <div className="grid grid-cols-3 gap-2 py-2">
              {[
                { key: "extracting", label: "Text Extraction" },
                { key: "ai_parsing", label: "OpenAI Parser" },
                { key: "validating", label: "Schema Validation" },
              ].map((step, index) => {
                const stepOrder = ["extracting", "ai_parsing", "validating", "done"];
                const currentIdx = stepOrder.indexOf(progressStep);
                const stepIdx = stepOrder.indexOf(step.key);

                let badgeStyle =
                  "bg-zinc-100 text-zinc-400 dark:bg-zinc-800/40 dark:text-zinc-600";
                if (currentIdx === stepIdx) {
                  badgeStyle =
                    "bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400 border border-purple-400/30 animate-pulse";
                } else if (currentIdx > stepIdx) {
                  badgeStyle =
                    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-500/20";
                }

                return (
                  <div key={index} className={`p-2 rounded-lg text-center ${badgeStyle}`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider">
                      Stage 0{index + 1}
                    </div>
                    <div className="text-xs font-semibold truncate">
                      {step.label}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-500 h-full rounded-full transition-all duration-300 shadow-lg shadow-purple-500/40"
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                <span>{statusLog}</span>
                <span>{Math.round(progressPercent)}%</span>
              </div>
            </div>
          </div>
        )}

        {/* STATE 3: RESULTS PRESENTATION */}
        {!isProcessing && result && (
          <div className="space-y-6">
            {/* Top Results Navigation */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={resetParser}
                  className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors shadow-sm shrink-0"
                  title="Upload another"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div>
                  <h2 className="font-extrabold text-xl leading-none">
                    {result.personal.fullName || "Candidate Profile"}
                  </h2>
                  <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 break-all">
                    Source: {selectedFileName}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-purple-50 text-purple-700 border border-purple-200/50 dark:bg-purple-950/30 dark:text-purple-400 dark:border-purple-900/30">
                  Parsed Successfully
                </span>
                <button
                  onClick={resetParser}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:opacity-90 shadow-md shadow-purple-500/20 active:scale-[0.98] transition-all"
                >
                  Parse New File
                </button>
              </div>
            </div>

            {/* Split Panels Dashboard */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
              {/* Left Pane - Profile Visualizer (3/5 width) */}
              <div className="lg:col-span-3 space-y-6">
                {/* Header Information Card */}
                <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-xl flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
                  {/* Glowing core */}
                  <div className="absolute right-0 top-0 w-32 h-32 bg-purple-500/5 dark:bg-purple-500/5 blur-2xl pointer-events-none rounded-full"></div>

                  {/* Experience Score Gauge */}
                  <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="48"
                        cy="48"
                        r="40"
                        className="stroke-zinc-100 dark:stroke-zinc-800"
                        strokeWidth="8"
                        fill="transparent"
                      />
                      <circle
                        cx="48"
                        cy="48"
                        r="40"
                        className="stroke-purple-600 dark:stroke-purple-500"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={251.2}
                        strokeDashoffset={
                          result.totalExperienceYears
                            ? 251.2 - (251.2 * Math.min(result.totalExperienceYears, 15)) / 15
                            : 251.2
                        }
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center">
                      <span className="text-xl font-extrabold">
                        {result.totalExperienceYears !== null ? result.totalExperienceYears : "—"}
                      </span>
                      <span className="text-[9px] uppercase tracking-wider font-semibold text-zinc-500">
                        Years Exp
                      </span>
                    </div>
                  </div>

                  {/* Contact / Quick Info Card */}
                  <div className="flex-1 space-y-3 min-w-0 w-full">
                    <div>
                      <h3 className="font-extrabold text-2xl truncate">
                        {result.personal.fullName || "Candidate Name"}
                      </h3>
                      {result.summary && (
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
                          {result.summary}
                        </p>
                      )}
                    </div>

                    {/* Metadata Badges */}
                    <div className="flex flex-wrap gap-2.5 pt-1">
                      {result.personal.email && (
                        <a
                          href={`mailto:${result.personal.email}`}
                          className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5 text-purple-500" />
                          <span className="truncate max-w-[150px]">{result.personal.email}</span>
                        </a>
                      )}
                      {result.personal.phone && (
                        <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300">
                          <Phone className="w-3.5 h-3.5 text-indigo-500" />
                          <span>{result.personal.phone}</span>
                        </span>
                      )}
                      {result.personal.location && (
                        <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300">
                          <MapPin className="w-3.5 h-3.5 text-blue-500" />
                          <span>{result.personal.location}</span>
                        </span>
                      )}
                    </div>

                    {/* Social Media Link Badges */}
                    <div className="flex flex-wrap gap-2 border-t border-zinc-100 dark:border-zinc-800 pt-3">
                      {result.personal.linkedin && (
                        <a
                          href={result.personal.linkedin}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-650 dark:text-zinc-350 hover:text-purple-600 transition-all flex items-center justify-center"
                          title="LinkedIn Profile"
                        >
                          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                            <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                          </svg>
                        </a>
                      )}
                      {result.personal.github && (
                        <a
                          href={result.personal.github}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-650 dark:text-zinc-350 hover:text-purple-600 transition-all flex items-center justify-center"
                          title="GitHub Profile"
                        >
                          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                          </svg>
                        </a>
                      )}
                      {result.personal.portfolio && (
                        <a
                          href={result.personal.portfolio}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-650 dark:text-zinc-350 hover:text-purple-600 transition-all"
                          title="Portfolio Site"
                        >
                          <Globe className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Sub Tab Navigation */}
                <div className="flex border-b border-zinc-200 dark:border-zinc-800 gap-1.5 overflow-x-auto pb-px">
                  {[
                    { id: "overview", label: "Overview", icon: FileText },
                    { id: "experience", label: "Experience", icon: Briefcase },
                    { id: "education", label: "Education & Projects", icon: GraduationCap },
                    { id: "skills", label: "Skills Categories", icon: Hammer },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id || (tab.id === "education" && activeTab === "projects");
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-1.5 px-4 py-2.5 border-b-2 text-xs font-bold whitespace-nowrap transition-all ${
                          isActive
                            ? "border-purple-600 text-purple-600 dark:border-purple-500 dark:text-purple-400"
                            : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                        }`}
                      >
                        <Icon className="w-4.5 h-4.5" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Tab Views */}
                <div className="space-y-6">
                  {/* OVERVIEW TAB */}
                  {activeTab === "overview" && (
                    <div className="space-y-6 animate-fade-in">
                      {/* Summary */}
                      <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/20 space-y-3">
                        <h4 className="font-extrabold text-sm uppercase tracking-wider text-purple-600 dark:text-purple-400">
                          Professional Summary
                        </h4>
                        <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                          {result.summary || "No summary profile provided."}
                        </p>
                      </div>

                      {/* Certifications */}
                      <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/20 space-y-4">
                        <h4 className="font-extrabold text-sm uppercase tracking-wider text-purple-600 dark:text-purple-400 flex items-center gap-2">
                          <Award className="w-4 h-4" />
                          Certifications ({result.certifications.length})
                        </h4>
                        {result.certifications.length === 0 ? (
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            No certifications found.
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-2.5">
                            {result.certifications.map((cert, index) => (
                              <span
                                key={index}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-purple-200/50 bg-purple-50/50 text-purple-700 dark:border-purple-900/30 dark:bg-purple-950/20 dark:text-purple-300"
                              >
                                {cert}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* EXPERIENCE TAB */}
                  {activeTab === "experience" && (
                    <div className="space-y-6 animate-fade-in">
                      {result.experience.length === 0 ? (
                        <div className="p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/20 text-center">
                          <Briefcase className="w-8 h-8 text-zinc-300 dark:text-zinc-700 mx-auto mb-2" />
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            No professional experience listed.
                          </p>
                        </div>
                      ) : (
                        <div className="relative border-l border-zinc-200 dark:border-zinc-800 ml-3.5 pl-6 space-y-8">
                          {result.experience.map((exp, index) => (
                            <div key={index} className="relative">
                              {/* Timeline dot */}
                              <span className="absolute -left-[31px] top-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-950 ring-4 ring-white dark:ring-zinc-950 border border-purple-600 dark:border-purple-400">
                                <span className="h-2 w-2 rounded-full bg-purple-600 dark:bg-purple-400"></span>
                              </span>

                              <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/20 hover:border-purple-300 dark:hover:border-purple-900/60 transition-all space-y-3 shadow-sm">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                                  <div>
                                    <h4 className="font-extrabold text-base text-zinc-800 dark:text-zinc-100">
                                      {exp.title}
                                    </h4>
                                    <p className="font-semibold text-xs text-purple-600 dark:text-purple-400">
                                      {exp.company}
                                    </p>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200/20 shrink-0">
                                      <Calendar className="w-3 h-3 text-zinc-400" />
                                      {exp.startDate || "?"} — {exp.currentlyWorking ? "Present" : exp.endDate || "?"}
                                    </span>
                                    {exp.durationMonths && (
                                      <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-600 border border-purple-200/20 dark:bg-purple-950/40 dark:text-purple-400 dark:border-purple-900/20 text-[10px] font-bold shrink-0">
                                        {exp.durationMonths >= 12
                                          ? `${Math.floor(exp.durationMonths / 12)}y ${exp.durationMonths % 12}m`
                                          : `${exp.durationMonths} months`}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <ul className="list-disc list-outside ml-4 space-y-1 text-xs text-zinc-600 dark:text-zinc-300">
                                  {exp.responsibilities.map((resp, idx) => (
                                    <li key={idx} className="leading-relaxed">
                                      {resp}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* EDUCATION & PROJECTS TAB */}
                  {activeTab === "education" && (
                    <div className="space-y-8 animate-fade-in">
                      {/* Education Area */}
                      <div className="space-y-4">
                        <h4 className="font-extrabold text-sm uppercase tracking-wider text-purple-600 dark:text-purple-400 flex items-center gap-2">
                          <GraduationCap className="w-4.5 h-4.5" />
                          Academic Education
                        </h4>

                        {result.education.length === 0 ? (
                          <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/20 text-center text-xs text-zinc-500">
                            No academic entries.
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {result.education.map((edu, index) => (
                              <div
                                key={index}
                                className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/20 space-y-2 hover:border-purple-200 dark:hover:border-purple-950/60 transition-all shadow-sm"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <h5 className="font-extrabold text-sm text-zinc-800 dark:text-zinc-200 leading-tight">
                                    {edu.degree}
                                  </h5>
                                  {edu.graduationYear && (
                                    <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 text-[10px] font-bold shrink-0 border border-zinc-200/20">
                                      {edu.graduationYear}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs font-semibold text-purple-600 dark:text-purple-400 leading-none">
                                  {edu.institution}
                                </p>
                                {edu.specialization && (
                                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                    Specialization: {edu.specialization}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Projects Area */}
                      <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                        <h4 className="font-extrabold text-sm uppercase tracking-wider text-purple-600 dark:text-purple-400 flex items-center gap-2">
                          <FolderGit2 className="w-4.5 h-4.5" />
                          Key Projects
                        </h4>

                        {result.projects.length === 0 ? (
                          <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/20 text-center text-xs text-zinc-500">
                            No projects found.
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {result.projects.map((proj, index) => (
                              <div
                                key={index}
                                className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/20 space-y-3 hover:border-purple-250 dark:hover:border-purple-900/40 transition-all shadow-sm"
                              >
                                <div>
                                  <h5 className="font-extrabold text-sm text-zinc-800 dark:text-zinc-200">
                                    {proj.name}
                                  </h5>
                                  <p className="text-xs text-zinc-650 dark:text-zinc-350 leading-relaxed mt-1">
                                    {proj.description}
                                  </p>
                                </div>

                                <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-zinc-100 dark:border-zinc-800/40">
                                  {proj.technologies.map((tech, idx) => (
                                    <span
                                      key={idx}
                                      className="px-2 py-0.5 rounded text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200/10"
                                    >
                                      {tech}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* SKILLS TAB */}
                  {activeTab === "skills" && (
                    <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/20 space-y-6 animate-fade-in shadow-sm">
                      {[
                        { key: "technical", label: "Core Technical", color: "from-blue-500/20 to-sky-500/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-900/30" },
                        { key: "frameworks", label: "Frameworks & Libraries", color: "from-purple-500/20 to-pink-500/20 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-900/30" },
                        { key: "tools", label: "Tools & Platforms", color: "from-emerald-500/20 to-teal-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/30" },
                        { key: "soft", label: "Soft Skills & Management", color: "from-orange-500/20 to-amber-500/20 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-900/30" },
                        { key: "languages", label: "Languages", color: "from-red-500/20 to-rose-500/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-900/30" },
                      ].map((category) => {
                        const list = result.skills[category.key as keyof typeof result.skills] || [];
                        if (list.length === 0) return null;
                        return (
                          <div key={category.key} className="space-y-2.5">
                            <h5 className="font-extrabold text-xs uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                              {category.label}
                            </h5>
                            <div className="flex flex-wrap gap-2">
                              {list.map((skill, i) => (
                                <span
                                  key={i}
                                  className={`px-3 py-1 rounded-lg text-xs font-semibold border bg-gradient-to-tr ${category.color}`}
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Pane - Collapsible interactive JSON View (2/5 width) */}
              <div className="lg:col-span-2 lg:sticky lg:top-24 h-[calc(100vh-140px)] min-h-[500px]">
                <JsonViewer data={result} fileName={selectedFileName} />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mini Footer */}
      <footer className="py-6 mt-auto border-t border-zinc-200/50 dark:border-zinc-800/40 text-center text-xs text-zinc-500 bg-white/40 dark:bg-zinc-950/20 backdrop-blur-sm">
        <p>Created by pairs. Powered by DeepMind Antigravity AI.</p>
      </footer>
    </div>
  );
}

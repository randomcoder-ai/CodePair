import Editor from "@monaco-editor/react";
import { BrainCircuitIcon, Loader2Icon, PlayIcon, SparklesIcon } from "lucide-react";
import { LANGUAGE_CONFIG } from "../data/problems";
import { useRef, useState } from "react";
import axios from "../lib/axios";

function CodeEditorPanel({
  selectedLanguage,
  code,
  isRunning,
  onLanguageChange,
  onCodeChange,
  onRunCode,
  sessionId,
  isHost,
}) {
  const editorRef = useRef(null);
  const [isExplaining, setIsExplaining] = useState(false);
  const [explanation, setExplanation] = useState(null);

  const handleEditorDidMount = (editor) => {
    editorRef.current = editor;
  };

  const handleExplainCode = async () => {
    if (!editorRef.current) return;

    setIsExplaining(true);
    setExplanation(null);

    try {
      const selection = editorRef.current.getModel().getValueInRange(editorRef.current.getSelection());
      const codeToExplain = selection || code;

      if (!codeToExplain.trim()) {
        alert("Please write some code first!");
        setIsExplaining(false);
        return;
      }

      const response = await axios.post("/ai/explain", {
        code: codeToExplain,
        language: LANGUAGE_CONFIG[selectedLanguage].name,
        sessionId: sessionId,
      });

      setExplanation(response.data.explanation);
      // Show modal
      document.getElementById("explanation_modal").showModal();
    } catch (error) {
      console.error("Error explaining code:", error);
      alert(error.response?.data?.error || "Failed to explain code. Please try again.");
    } finally {
      setIsExplaining(false);
    }
  };

  return (
    <div className="h-full bg-base-300 flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 bg-base-100 border-t border-base-300">
        <div className="flex items-center gap-3">
          <img
            src={LANGUAGE_CONFIG[selectedLanguage].icon}
            alt={LANGUAGE_CONFIG[selectedLanguage].name}
            className="size-6"
          />
          <select className="select select-sm" value={selectedLanguage} onChange={onLanguageChange}>
            {Object.entries(LANGUAGE_CONFIG).map(([key, lang]) => (
              <option key={key} value={key}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          {isHost && (
            <button
              className="btn btn-sm gap-2 btn-outline"
              disabled={isExplaining}
              onClick={handleExplainCode}
              title="Explain selected code or entire code (Host only)"
            >
              {isExplaining ? (
                <>
                  <Loader2Icon className="size-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <SparklesIcon className="size-4" />
                  Explain Code
                </>
              )}
            </button>
          )}

          <button className="btn btn-primary btn-sm gap-2" disabled={isRunning} onClick={onRunCode}>
            {isRunning ? (
              <>
                <Loader2Icon className="size-4 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <PlayIcon className="size-4" />
                Run Code
              </>
            )}
          </button>
        </div>
      </div>

      <div className="flex-1">
        <Editor
          height={"100%"}
          language={LANGUAGE_CONFIG[selectedLanguage].monacoLang}
          value={code}
          onChange={onCodeChange}
          onMount={handleEditorDidMount}
          theme="vs-dark"
          options={{
            fontSize: 16,
            lineNumbers: "on",
            scrollBeyondLastLine: false,
            automaticLayout: true,
            minimap: { enabled: false },
          }}
        />
      </div>

      {/* Explanation Modal */}
      <dialog id="explanation_modal" className="modal">
        <div className="modal-box max-w-2xl">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <BrainCircuitIcon className="size-5 text-primary" />
            Code Explanation
          </h3>
          <div className="py-4">
            {explanation && (
              <div className="prose prose-sm max-w-none">
                <div className="whitespace-pre-wrap text-base-content/90">{explanation}</div>
              </div>
            )}
          </div>
          <div className="modal-action">
            <form method="dialog">
              <button className="btn">Close</button>
            </form>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>
    </div>
  );
}
export default CodeEditorPanel;

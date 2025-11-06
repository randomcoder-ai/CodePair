import { BrainCircuitIcon, CheckCircle2Icon, Loader2Icon, XCircleIcon, CheckIcon, XIcon } from "lucide-react";
import { useState } from "react";
import axios from "../lib/axios";

function OutputPanel({ output, code, language, problemTitle, problemDescription, sessionId, isHost }) {
  const [isReviewing, setIsReviewing] = useState(false);
  const [review, setReview] = useState(null);

  const handleReviewCode = async () => {
    if (!code || !code.trim()) {
      alert("Please write some code first!");
      return;
    }

    setIsReviewing(true);
    setReview(null);

    try {
      const response = await axios.post("/ai/review", {
        code,
        language,
        problemTitle,
        problemDescription,
        sessionId: sessionId,
      });

      setReview(response.data.review);
      // Show modal
      document.getElementById("review_modal").showModal();
    } catch (error) {
      console.error("Error reviewing code:", error);
      alert(error.response?.data?.error || "Failed to review code. Please try again.");
    } finally {
      setIsReviewing(false);
    }
  };

  return (
    <div className="h-full bg-base-100 flex flex-col">
      <div className="px-4 py-2 bg-base-200 border-b border-base-300 flex items-center justify-between">
        <span className="font-semibold text-sm">Output</span>
        {isHost && (
          <button
            className="btn btn-xs gap-1.5 btn-outline"
            disabled={isReviewing}
            onClick={handleReviewCode}
            title="Get AI code review and suggestions (Host only)"
          >
            {isReviewing ? (
              <>
                <Loader2Icon className="size-3 animate-spin" />
                Reviewing...
              </>
            ) : (
              <>
                <BrainCircuitIcon className="size-3" />
                Get Review
              </>
            )}
          </button>
        )}
      </div>
      <div className="flex-1 overflow-auto p-4">
        {output === null ? (
          <p className="text-base-content/50 text-sm">Click "Run Code" to see the output here...</p>
        ) : output.success ? (
          <div className="space-y-4">
            {/* Test Results Section */}
            {output.testResults && (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-base flex items-center gap-2">
                    {output.testResults.allPassed ? (
                      <>
                        <CheckCircle2Icon className="size-5 text-success" />
                        <span className="text-success">All Test Cases Passed!</span>
                      </>
                    ) : (
                      <>
                        <XCircleIcon className="size-5 text-error" />
                        <span className="text-error">Some Test Cases Failed</span>
                      </>
                    )}
                  </h3>
                  <div className="badge badge-lg">
                    {output.testResults.passedCount} / {output.testResults.totalCount} Passed
                  </div>
                </div>

                <div className="space-y-2">
                  {output.testResults.testCases.map((testCase) => (
                    <div
                      key={testCase.id}
                      className={`border rounded-lg p-3 ${
                        testCase.passed
                          ? "border-success/30 bg-success/5"
                          : "border-error/30 bg-error/5"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm">Test Case {testCase.id}</span>
                        {testCase.passed ? (
                          <div className="flex items-center gap-1 text-success text-sm">
                            <CheckIcon className="size-4" />
                            Passed
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-error text-sm">
                            <XIcon className="size-4" />
                            Failed
                          </div>
                        )}
                      </div>
                      <div className="space-y-1 text-xs">
                        <div>
                          <span className="font-semibold text-base-content/70">Expected: </span>
                          <code className="text-base-content/90">{testCase.expected}</code>
                        </div>
                        <div>
                          <span className="font-semibold text-base-content/70">Got: </span>
                          <code
                            className={testCase.passed ? "text-success" : "text-error"}
                          >
                            {testCase.actual}
                          </code>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Raw Output Section */}
            <div>
              <h4 className="font-semibold text-sm mb-2 text-base-content/70">Console Output:</h4>
              <pre className="text-sm font-mono text-success whitespace-pre-wrap bg-base-200 p-3 rounded">
                {output.output}
              </pre>
            </div>
          </div>
        ) : (
          <div>
            {output.output && (
              <pre className="text-sm font-mono text-base-content whitespace-pre-wrap mb-2">
                {output.output}
              </pre>
            )}
            <pre className="text-sm font-mono text-error whitespace-pre-wrap">{output.error}</pre>
          </div>
        )}
      </div>

      {/* Code Review Modal */}
      <dialog id="review_modal" className="modal">
        <div className="modal-box max-w-3xl">
          <h3 className="font-bold text-lg flex items-center gap-2 mb-4">
            <BrainCircuitIcon className="size-5 text-primary" />
            AI Code Review
          </h3>

          {review && (
            <div className="space-y-4">
              {/* Score Badge */}
              <div className="flex items-center gap-3">
                <div className="text-4xl font-bold text-primary">{review.score}/100</div>
                <div className="text-sm text-base-content/70">{review.summary}</div>
              </div>

              <div className="divider my-2"></div>

              {/* Complexity Analysis */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-base-200 p-3 rounded-lg">
                  <h4 className="font-semibold text-sm mb-1">Time Complexity</h4>
                  <p className="text-sm text-base-content/80">{review.timeComplexity}</p>
                </div>
                <div className="bg-base-200 p-3 rounded-lg">
                  <h4 className="font-semibold text-sm mb-1">Space Complexity</h4>
                  <p className="text-sm text-base-content/80">{review.spaceComplexity}</p>
                </div>
              </div>

              {/* Strengths */}
              {review.strengths && review.strengths.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                    <CheckCircle2Icon className="size-4 text-success" />
                    Strengths
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-base-content/80">
                    {review.strengths.map((strength, idx) => (
                      <li key={idx}>{strength}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Improvements */}
              {review.improvements && review.improvements.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                    <BrainCircuitIcon className="size-4 text-warning" />
                    Suggestions for Improvement
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-base-content/80">
                    {review.improvements.map((improvement, idx) => (
                      <li key={idx}>{improvement}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Bugs */}
              {review.bugs && review.bugs.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                    <XCircleIcon className="size-4 text-error" />
                    Potential Issues
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-base-content/80">
                    {review.bugs.map((bug, idx) => (
                      <li key={idx}>{bug}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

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
export default OutputPanel;

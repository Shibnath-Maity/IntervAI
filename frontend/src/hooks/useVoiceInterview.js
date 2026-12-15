import { useCallback, useEffect, useRef, useState } from "react";

const getRecognitionCtor = () =>
  typeof window === "undefined"
    ? null
    : window.SpeechRecognition || window.webkitSpeechRecognition || null;

const getSynth = () =>
  typeof window === "undefined" ? null : window.speechSynthesis || null;

// Errors where retrying would just loop; stop auto-restart and tell the user.
const FATAL_ERRORS = new Set([
  "not-allowed",
  "service-not-allowed",
  "audio-capture",
  "language-not-supported",
  "network",
]);

const ERROR_MESSAGES = {
  "not-allowed": "Microphone access was blocked. Allow it in your browser settings.",
  "service-not-allowed": "Speech recognition is not allowed in this browser.",
  "audio-capture": "No microphone was found.",
  "language-not-supported": "This language is not supported for speech recognition.",
  network: "Speech recognition needs a network connection.",
};

// Chrome silently stops long utterances (~15s), so speak in sentence-sized chunks.
function splitIntoChunks(text, maxLength = 180) {
  const sentences = text.match(/[^.!?\n]+[.!?]*\s*/g) ?? [text];
  const chunks = [];
  let current = "";

  const push = () => {
    if (current.trim()) chunks.push(current.trim());
    current = "";
  };

  for (const sentence of sentences) {
    if (sentence.length > maxLength) {
      push();
      let part = "";
      for (const word of sentence.split(/\s+/)) {
        if ((part + " " + word).length > maxLength) {
          if (part) chunks.push(part.trim());
          part = word;
        } else {
          part += " " + word;
        }
      }
      if (part.trim()) chunks.push(part.trim());
    } else if ((current + sentence).length > maxLength) {
      push();
      current = sentence;
    } else {
      current += sentence;
    }
  }
  push();
  return chunks;
}

export default function useVoiceInterview({ lang = "en-US", rate = 0.95 } = {}) {
  const recognitionRef = useRef(null);
  const wantListeningRef = useRef(false); // true until the user explicitly stops
  const speakTokenRef = useRef(0); // invalidates stale speak() calls
  const utteranceRef = useRef(null); // keeps utterance alive (Chrome GC bug)

  const [supported] = useState(() => ({
    recognition: Boolean(getRecognitionCtor()),
    synthesis: Boolean(getSynth()),
  }));

  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState(null);

  const detach = (recognition) => {
    recognition.onstart = null;
    recognition.onresult = null;
    recognition.onerror = null;
    recognition.onend = null;
  };

  // Creates and starts one recognition session. Re-invoked on onend while the
  // user still wants to listen, because Chrome ends sessions after silence.
  const begin = useCallback(
    function begin() {
      const Ctor = getRecognitionCtor();
      if (!Ctor) return;

      const recognition = new Ctor();
      recognition.lang = lang;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setListening(true);

      recognition.onresult = (event) => {
        let finalText = "";
        let interimText = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0].transcript;
          if (result.isFinal) finalText += text + " ";
          else interimText += text;
        }

        if (finalText) {
          setTranscript((prev) => `${prev} ${finalText}`.trim());
        }
        setInterimTranscript(interimText);
      };

      recognition.onerror = (event) => {
        if (FATAL_ERRORS.has(event.error)) {
          wantListeningRef.current = false;
          setError(ERROR_MESSAGES[event.error] ?? `Microphone error: ${event.error}`);
        } else if (event.error !== "no-speech" && event.error !== "aborted") {
          setError(`Microphone error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        // Ignore events from an instance that has already been replaced.
        if (recognitionRef.current !== recognition) return;
        recognitionRef.current = null;

        if (wantListeningRef.current) {
          try {
            begin();
            return;
          } catch {
            wantListeningRef.current = false;
            setError("Microphone stopped unexpectedly. Please try again.");
          }
        }
        setListening(false);
        setInterimTranscript("");
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch {
        detach(recognition);
        recognitionRef.current = null;
        throw new Error("start-failed");
      }
    },
    [lang]
  );

  const stopSpeaking = useCallback(() => {
    speakTokenRef.current += 1;
    getSynth()?.cancel();
    utteranceRef.current = null;
    setSpeaking(false);
  }, []);

  const stopListening = useCallback(() => {
    wantListeningRef.current = false;
    recognitionRef.current?.stop();
  }, []);

  const startListening = useCallback(() => {
    if (!getRecognitionCtor()) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }
    if (recognitionRef.current) return; // already listening

    stopSpeaking(); // don't let the mic hear the interviewer
    setTranscript("");
    setInterimTranscript("");
    setError(null);
    wantListeningRef.current = true;

    try {
      begin();
    } catch {
      wantListeningRef.current = false;
      setListening(false);
      setError("Unable to start microphone. Please try again.");
    }
  }, [begin, stopSpeaking]);

  // Resolves true when finished, false if interrupted or unsupported.
  // Lets the interview flow do: await speak(question); startListening();
  const speak = useCallback(
    (text) =>
      new Promise((resolve) => {
        const synth = getSynth();
        const chunks = splitIntoChunks(text?.trim() ?? "");
        if (!synth || chunks.length === 0) {
          resolve(false);
          return;
        }

        stopListening();
        const token = ++speakTokenRef.current; // before cancel(), so old handlers go stale
        synth.cancel();

        let index = 0;
        const speakNext = () => {
          if (token !== speakTokenRef.current) {
            resolve(false);
            return;
          }
          if (index >= chunks.length) {
            utteranceRef.current = null;
            setSpeaking(false);
            resolve(true);
            return;
          }

          const utterance = new SpeechSynthesisUtterance(chunks[index++]);
          utterance.lang = lang;
          utterance.rate = rate;
          utterance.pitch = 1;
          utterance.volume = 1;
          utterance.onstart = () => {
            if (token === speakTokenRef.current) setSpeaking(true);
          };
          utterance.onend = speakNext;
          utterance.onerror = (event) => {
            if (token === speakTokenRef.current) {
              setSpeaking(false);
              if (event.error !== "canceled" && event.error !== "interrupted") {
                setError("Could not play interviewer voice.");
              }
            }
            resolve(false);
          };

          utteranceRef.current = utterance;
          synth.speak(utterance);
        };

        speakNext();
      }),
    [lang, rate, stopListening]
  );

  const clearTranscript = useCallback(() => {
    setTranscript("");
    setInterimTranscript("");
  }, []);

  useEffect(() => {
    return () => {
      wantListeningRef.current = false;
      const recognition = recognitionRef.current;
      if (recognition) {
        detach(recognition); // no setState after unmount
        recognition.abort();
        recognitionRef.current = null;
      }
      speakTokenRef.current += 1;
      getSynth()?.cancel();
    };
  }, []);

  return {
    supported,
    listening,
    speaking,
    transcript,
    interimTranscript,
    error,
    speak,
    stopSpeaking,
    startListening,
    stopListening,
    clearTranscript,
  };
}
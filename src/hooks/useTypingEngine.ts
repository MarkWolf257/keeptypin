import { type KeyboardEvent, useState } from "react";

export interface Difference {
  expected: string;
  input: string;
  status: "correct" | "incorrect" | "extra" | "missed";
}

export interface Metrics {
  errors: number;
  raw: number;
  wpm: number;
}

export function useTypingEngine(expectedText: string) {
  const expectedWords = expectedText.trim().split(" ");
  const [inputWords, setInputWords] = useState<string[]>([""]);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [wordIndex, setWordIndex] = useState(0);
  const [metrics, setMetrics] = useState<Metrics[]>([]);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [totalError, setTotalError] = useState(0);

  function isCompleted() {
    return expectedWords.length === inputWords.length &&
      expectedWords[expectedWords.length - 1] === inputWords[expectedWords.length - 1];
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (isCompleted()) return;

    const now = Date.now();
    if (startTime) {
      const index = Math.floor((now - startTime) / 1000);
      const totalKeys = inputWords.join(" ").length;
      const raw = (totalKeys * 60) / (5 * metrics.length + 1);
      const newError = totalError - metrics.reduce((acc, met) => acc + met.errors, 0);
      const currError =
        inputWords.slice(0, -1).filter((word, wi) => word !== expectedWords[wi]).length
        + newError > 0 ? 1 : 0;
      setMetrics([...metrics.slice(0, index), {
        errors: newError,
        raw: Math.floor(raw),
        wpm: Math.floor(Math.max(raw - (currError * 60 / (index + 1)), 0)),
      }]);
    }

    if (event.key === "Backspace") {
      if (event.ctrlKey) {
        if (inputWords[wordIndex].length === 0) {
          setInputWords([...inputWords.slice(0, -2), ""]);
          setWordIndex(i => Math.max(i - 1, 0));
        } else {
          setInputWords([...inputWords.slice(0, -1), ""]);
        }
      } else {
        if (inputWords[wordIndex].length === 0) {
          setInputWords(inputWords.slice(0, -1));
          setWordIndex(i => Math.max(i - 1, 0));
        } else {
          setInputWords([...inputWords.slice(0, -1), inputWords[wordIndex].slice(0, -1)]);
        }
      }
    } else if (event.key.length === 1) {
      if (startTime === null) {
        setStartTime(now);
      }

      if (event.key === " " && expectedWords[wordIndex].length !== inputWords[wordIndex].length) {
        setTotalCorrect(totalCorrect + 1);
        setTotalError(totalError + 1);
      } else if (event.key === " " || event.key === expectedWords[wordIndex][inputWords[wordIndex].length]) {
        setTotalCorrect(totalCorrect + 1);
      } else {
        setTotalError(totalError + 1);
      }

      if (event.key === " ") {
        setInputWords([...inputWords, ""]);
        setWordIndex(i => i + 1);
      } else {
        setInputWords([
          ...inputWords.slice(0, -1),
          inputWords[inputWords.length - 1] + event.key
        ]);
      }
    }
  }

  function getDiffs() {
    const diffs: Difference[] = [];
    let index = 0;

    for (let i = 0; i < inputWords.length; i++) {
      const expectedWord = expectedWords[i];
      const inputWord = inputWords[i];
      const length =
        i === inputWords.length - 1 ? inputWord.length : Math.max(expectedWord.length, inputWord.length);

      if (i > 0) {
        diffs.push({ expected: " ", input: " ", status: "correct" });
        index++;
      }

      for (let j = 0; j < length; j++) {
        if (expectedWord[j] === inputWord[j]) {
          diffs.push({ expected: expectedWord[j], input: inputWord[j], status: "correct" });
          index++;
        } else if (expectedWord[j] === undefined) {
          diffs.push({ expected: " ", input: inputWord[j], status: "extra" });
        } else if (inputWord[j] === undefined) {
          diffs.push({ expected: expectedWord[j], input: "", status: "missed" });
          index++;
        } else {
          diffs.push({ expected: expectedWord[j], input: inputWord[j], status: "incorrect" });
          index++;
        }
      }
    }

    return { diffs, index };
  }

  return {
    metrics,
    accuracy: totalCorrect * 100 / (totalCorrect + totalError),
    getDiffs,
    handleKeyDown,
    isCompleted,
  }
}
import TypingTest from "@/components/TypingTest.tsx";
import "@/App.css";
import { useTypingEngine } from "@/hooks/useTypingEngine.ts";
import TestResult from "@/components/TestResult.tsx";
import { useState } from "react";

const MAX_QUOTES_FILES = 171;

interface Quote {
  quote: string;
  source: string;
}

function TestWrapper({ quote }: { quote: Quote }) {
  const { metrics, accuracy, getDiffs, handleKeyDown, isCompleted } = useTypingEngine(quote.quote);

  function getDistribution() {
    const diffs = getDiffs().diffs;
    const dist = {
      correct: 0,
      incorrect: 0,
      extra: 0,
      missed: 0,
    }

    for (const diff of diffs) {
      dist[diff.status]++;
    }

    return dist;
  }

  return (
    <>
      { isCompleted() ?
        <TestResult metrics={ metrics } accuracy={ accuracy } dist={ getDistribution() } source={ quote.source } />:
        <TypingTest expectedText={ quote.quote } handleKeyDown={ handleKeyDown } { ...getDiffs() } />
      }
    </>
  )
}

export default function App() {
  const [quote, setQuote] = useState<Quote | null>(null);

  if (quote === null) {
    newTest();
  }

  async function newTest() {
    const today = new Date().toISOString().split("T")[0];
    let quotesDataString = localStorage.getItem("quotes-data");
    const lastFetchDate = localStorage.getItem("last-fetch-date");
    let fetchPromise: Promise<string>;

    if (lastFetchDate !== today || !quotesDataString) {
      const index = Math.floor(Math.random() * MAX_QUOTES_FILES);
      fetchPromise = fetch(`/data/quotes-${index}.json`, {})
        .then(res => res.json())
        .then(data => {
          const dataString = JSON.stringify(data);
          localStorage.setItem("quotes-data", dataString);
          localStorage.setItem("quotes-file-index", index.toString());
          localStorage.setItem("last-fetch-date", today);
          return dataString
        })
        .catch(e => {
          console.error(e);
          return "";
        });

      if (!quotesDataString) {
        quotesDataString = await fetchPromise;
        if (!quotesDataString) {
          setQuote({
            quote: "The appearance of this text implies there is a problem with your network connectivity.",
            source: "Check your internet connection!",
          });
          return
        }
      }
    }

    const quotesData = JSON.parse(quotesDataString);
    const index = Math.floor(Math.random() * quotesData.length);
    const quote = quotesData[index];
    setQuote(quote);
  }

  return (
    <main>
      <header>
        <nav aria-label="Main Navigation">
          <ul>
            <li><a href="/"><h1>keeptypin</h1></a></li>
          </ul>
        </nav>
      </header>
      { quote ? <TestWrapper key={ quote.quote } quote={ quote } /> : "Loading..." }
      <button className="new-test" aria-label="New Test" onClick={ newTest }>+</button>
    </main>
  );
}

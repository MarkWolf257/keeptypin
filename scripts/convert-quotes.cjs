// Download the files from kaggle wikiquote-en-simplified dataset
// Put them in the same folder as this script and run to get randomized json files

const { parse } = require("csv-parse/sync");
const fs = require("fs");
const path = require("path");

const quoteFile = fs.readFileSync(path.join(__dirname, "quotes-500-en-quotes.csv")).toString();
const sourceFile = fs.readFileSync(path.join(__dirname, "quotes-500-en-sources.csv")).toString();

const quotes = parse(quoteFile, {
  columns: true,
  skip_empty_lines: true,
});

const sources = parse(sourceFile, {
  columns: true,
  skip_empty_lines: true,
});

const sourceMap = {};
for (const source of sources) {
  sourceMap[source.source_id] = source;
}

let pool = [];
let count = 0;
while (quotes.length > 0) {
  const index = Math.floor(Math.random() * quotes.length);
  pool.push({
    quote: quotes[index].quote,
    source: sourceMap[quotes[index].source_id].name
  });
  [quotes[index], quotes[quotes.length - 1]] = [quotes[quotes.length - 1], quotes[index]];
  quotes.pop();
  if (pool.length === 1000) {
    console.log(`${count}\r`);
    fs.writeFileSync(path.join(__dirname, `data/quotes-${count}.json`), JSON.stringify(pool));
    pool = [];
    count++;
  }
}
fs.writeFileSync(path.join(__dirname, `data/quotes-${count}.json`), JSON.stringify(pool));

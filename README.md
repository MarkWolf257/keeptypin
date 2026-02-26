# keeptypin

This is a minimal clone of monkeytype with random quotes and no authentication.

## Generate quote files

The files are already present in the repository, but you want to generate them yourself you can download the
wikiquote-en-simplified Kaggle dataset, put the csv files in the scripts folder and run the convert-quotes script to
generate the static JSON files required by the app. Move the entire data folder to the public folder and make sure there
are 171 files inside it: quotes-0.json to quotes-170.json

You can also supply your own files. The format of the files are: quotes-{index}.json where index starts from 0 and goes
up by 1 for each file. Put these files inside the public/data folder and change the MAX_QUOTES_FILES variable in App.jsx
to the number of files provided.

## Run

This is a vite react app, running it is as simple as:

```bash
npm run dev
```

## Build

Similarly, building is as simple as:

```bash
npm run build
```

The output will be generated in dist folder.

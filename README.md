# CSV-Viewer

> **Live Demo:** https://zaryabchahil123.github.io/CSV-Viewer/

A lightweight, real-time browser-based CSV data visualizer built with vanilla JavaScript, CSS, and [PapaParse](https://www.papaparse.com/).

## Features

- **Live File Monitoring:** Uses the browser **File System Access API** (`window.showOpenFilePicker`) to watch the selected `.csv` file for modifications and refresh the table automatically.
- **Configurable Row Limit:** Control how many rows are rendered at once via the `Rows to display` input (default: `50`).
- **Clean Glassmorphic UI:** Responsive table container with loading and empty states.
- **Zero Build Step:** Pure HTML, CSS, and JavaScript — open directly or serve with any static server.

## Project Structure

```text
CSV-Viewer/
├── .github/workflows/validate.yml  # Static syntax & structure CI check
├── index.html                      # App layout and PapaParse CDN import
├── script.js                       # File System Access API polling & table rendering
├── style.css                       # Glassmorphic styling and responsive table layout
├── LICENSE                         # MIT License
└── README.md
```

## Usage

1. Open the **[Live Demo](https://zaryabchahil123.github.io/CSV-Viewer/)** or run locally:
   ```bash
   git clone https://github.com/zaryabchahil123/CSV-Viewer.git
   cd CSV-Viewer
   npx serve .
   ```
2. Click **Select CSV for Real-Time View**, choose any `.csv` file, and watch updates appear live as the file changes on disk.

> **Browser Support:** Requires a Chromium-based browser (Chrome, Edge, Brave) that supports `window.showOpenFilePicker`.

## License

This project is licensed under the [MIT License](LICENSE).
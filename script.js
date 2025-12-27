const { useState, useEffect, useRef } = React;

function App() {
  const [url, setUrl] = useState("");
  const [links, setLinks] = useState(
    JSON.parse(localStorage.getItem("links")) || {}
  );
  const [result, setResult] = useState("");

  const qrRef = useRef(null);
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    handleRedirect();
  }, []);

  useEffect(() => {
    if (result && qrRef.current) {
      QRCode.toCanvas(qrRef.current, result, { width: 180 });
    }
  }, [result]);

  useEffect(() => {
    renderChart();
  }, [links]);

  function shortenUrl() {
    if (!url) return alert("Enter a URL");

    const code = Math.random().toString(36).substring(2, 7);
    const updated = {
      ...links,
      [code]: { url, clicks: 0 }
    };

    localStorage.setItem("links", JSON.stringify(updated));
    setLinks(updated);
    setResult(`${window.location.origin}?${code}`);
    setUrl("");
  }

  function handleRedirect() {
    const code = window.location.search.substring(1);
    if (links[code]) {
      links[code].clicks++;
      localStorage.setItem("links", JSON.stringify(links));
      window.location.href = links[code].url;
    }
  }

  function renderChart() {
    const labels = Object.keys(links);
    const data = labels.map(k => links[k].clicks);

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    chartInstance.current = new Chart(chartRef.current, {
      type: "bar",
      data: {
        labels,
        datasets: [{
          label: "Clicks",
          data,
          backgroundColor: "#6c5ce7"
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  const totalClicks = Object.values(links)
    .reduce((sum, l) => sum + l.clicks, 0);

  return (
    <div className="container">
      <h1>🔗 TinyLink</h1>
      <p className="subtitle">URL Shortener with Analytics & QR</p>

      <input
        type="url"
        placeholder="Paste long URL"
        value={url}
        onChange={e => setUrl(e.target.value)}
      />

      <button onClick={shortenUrl}>Shorten URL</button>

      {result && (
        <div className="result">
          <a href={result} target="_blank">{result}</a>

          <canvas ref={qrRef}></canvas>
        </div>
      )}

      <h2>📊 Analytics</h2>

      <div className="stats">
        <p>🔗 Total Links: <b>{Object.keys(links).length}</b></p>
        <p>👆 Total Clicks: <b>{totalClicks}</b></p>
      </div>

      <canvas ref={chartRef}></canvas>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);

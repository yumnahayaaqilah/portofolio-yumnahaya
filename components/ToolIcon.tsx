import {
  siApacheairflow, siApachehadoop, siApachekafka, siApachespark, siDocker, siDuckdb, siFastapi, siFlutter, siGithubactions,
  siJavascript, siKeras, siLaravel, siLeaflet, siLocust, siMlflow, siMongodb, siNumpy, siPandas, siPhp, siPostgresql,
  siPytest, siPython, siPytorch, siR, siScikitlearn, siStreamlit, siTensorflow, siVercel,
} from "simple-icons";

const ICONS: Record<string, { path: string }> = {
  Python: siPython, PHP: siPhp, JavaScript: siJavascript, R: siR,
  "scikit-learn": siScikitlearn, PyTorch: siPytorch, TensorFlow: siTensorflow, Keras: siKeras, "TensorFlow Lite": siTensorflow, MLflow: siMlflow,
  "Apache Kafka": siApachekafka, "Apache Spark": siApachespark, "Spark Structured Streaming": siApachespark, HDFS: siApachehadoop,
  "Airflow (basic)": siApacheairflow, Airflow: siApacheairflow, PostgreSQL: siPostgresql, DuckDB: siDuckdb, MongoDB: siMongodb,
  Laravel: siLaravel, FastAPI: siFastapi, Docker: siDocker, "GitHub Actions": siGithubactions, pytest: siPytest, Locust: siLocust, Flutter: siFlutter,
  pandas: siPandas, NumPy: siNumpy, Streamlit: siStreamlit, Leaflet: siLeaflet, Vercel: siVercel,
};

/** Tools without a usable one-color logo get a plain sign of what they do. These are not their logos. */
const SIGNS: Record<string, string> = {
  SQL: "M4 5h16v14H4ZM4 10h16M10 10v9",
  MySQL: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Zm0 0v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  LightGBM: "M12 4v7M5 19v-5a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v5M12 11v8",
  River: "M2 7c3.3-3 5-3 7 0s4 3 7 0c1.8-2.3 3.5-2.5 6-1M2 13c3.3-3 5-3 7 0s4 3 7 0c1.8-2.3 3.5-2.5 6-1M2 19c3.3-3 5-3 7 0s4 3 7 0c1.8-2.3 3.5-2.5 6-1",
  "OR-Tools": "M7 19h8a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h8M3 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0M17 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
  PostGIS: "M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21ZM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  PHPUnit: "M4 4h16v16H4ZM8 12l3 3 5-6",
  "Power BI": "M5 20v-6M12 20V9M19 20V4",
  matplotlib: "M4 4v16h16M8 15l4-5 3 3 5-7",
  seaborn: "M3 19h18M4 19c5 0 4-13 8-13s3 13 8 13",
};

export const hasIcon = (name: string) => name in ICONS;

/** The logo of a tool, or a sign for it, in the text color. */
export default function ToolIcon({ name }: { name: string }) {
  if (!ICONS[name] && !SIGNS[name]) return null;
  return (
    <svg className="tool-icon" viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[name] ? (
        <path d={ICONS[name].path} fill="currentColor" />
      ) : (
        <path d={SIGNS[name]} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

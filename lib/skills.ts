import type { Project } from "./projects";

type Slug = Project["slug"];
const RUL: Slug = "predictive-maintenance";

export type Tool = { name: string; used: Slug[] };

/** `short` names the group in the tabs on small screens. Each tool lists the projects on this site that use it. An empty list means it was used in team projects not shown here. */
export const SKILLS: { group: string; short: string; tools: Tool[] }[] = [
  {
    group: "Languages",
    short: "Languages",
    tools: [
      { name: "Python", used: [RUL, "anemify", "streaming"] },
      { name: "SQL", used: ["streaming", "kostin"] },
      { name: "PHP", used: ["kostin"] },
      { name: "JavaScript", used: ["kostin"] },
      { name: "R", used: ["ames"] },
    ],
  },
  {
    group: "Machine learning",
    short: "Machine learning",
    tools: [
      { name: "scikit-learn", used: [RUL, "anemify", "streaming"] },
      { name: "PyTorch", used: [RUL] },
      { name: "TensorFlow", used: ["anemify"] },
      { name: "Keras", used: ["anemify"] },
      { name: "TensorFlow Lite", used: ["anemify"] },
      { name: "LightGBM", used: [RUL] },
      { name: "River", used: ["streaming"] },
      { name: "OR-Tools", used: [RUL] },
      { name: "MLflow", used: [RUL] },
    ],
  },
  {
    group: "Data and databases",
    short: "Data",
    tools: [
      { name: "Apache Kafka", used: ["streaming"] },
      { name: "Apache Spark", used: ["streaming"] },
      { name: "HDFS", used: ["streaming"] },
      { name: "Airflow (basic)", used: ["streaming"] },
      { name: "PostgreSQL", used: ["streaming", "kostin"] },
      { name: "PostGIS", used: ["kostin"] },
      { name: "DuckDB", used: ["streaming"] },
      { name: "MySQL", used: [] },
      { name: "MongoDB", used: [] },
    ],
  },
  {
    group: "Software and deployment",
    short: "Software",
    tools: [
      { name: "Laravel", used: ["kostin"] },
      { name: "FastAPI", used: [RUL] },
      { name: "Docker", used: [RUL, "streaming"] },
      { name: "GitHub Actions", used: [RUL] },
      { name: "PHPUnit", used: ["kostin"] },
      { name: "pytest", used: [RUL] },
      { name: "Locust", used: [RUL] },
      { name: "Flutter", used: ["anemify"] },
    ],
  },
  {
    group: "Analysis and dashboards",
    short: "Analysis",
    tools: [
      { name: "pandas", used: [RUL, "anemify", "streaming"] },
      { name: "NumPy", used: [RUL, "anemify", "streaming"] },
      { name: "Power BI", used: ["streaming"] },
      { name: "Streamlit", used: ["streaming"] },
      { name: "matplotlib", used: [RUL, "anemify"] },
      { name: "seaborn", used: [RUL] },
    ],
  },
];

export type Step = { title: string; body: string };
export type Metric = { label: string; value: string; unit?: string; note: string };
export type Area = "Machine learning" | "Data engineering" | "Data analysis" | "Software";
export const AREAS: Area[] = ["Machine learning", "Data engineering", "Data analysis", "Software"];

export type Project = {
  slug: "predictive-maintenance" | "anemify" | "streaming" | "kostin" | "ames";
  /** Short name, used in cards and navigation. */
  name: string;
  areas: Area[];
  role: string;
  when: string;
  /** The question the project answers, shown on the home page. */
  question: string;
  /** What it does and one result, in plain words. */
  headline: string;
  title: string;
  subtitle: string;
  context: string[];
  approach: Step[];
  insight: string;
  outcome: Metric[];
  limits: string[];
  tags: string[];
  repo: string;
  live?: string;
};

// The order here is the order on the site.
export const projects: Project[] = [
  {
    slug: "predictive-maintenance",
    name: "Predictive Maintenance",
    areas: ["Machine learning", "Software"],
    role: "Individual project",
    when: "Dec 2026",
    question: "Which engine should the workshop see first?",
    headline: "Estimates how many flights each jet engine has left, then plans the workshop around the ones that can't wait. On engines it had never seen, the error is 11.85 flights. Guessing the average gives 41.94.",
    title: "Deciding which jet engine to service first",
    subtitle:
      "A model that estimates how many flights an engine has left, and a scheduler that turns those estimates into a workshop plan.",
    context: [
      "Service an engine too early and you throw away useful life. Service it too late and it fails. When the workshop is full, someone also has to decide which engine waits.",
      "I trained on NASA's simulated engine data (C-MAPSS FD001): 100 engines recorded from first flight to failure, and 100 test engines that stop before failure. Then I tested whether the predictions lead to cheaper decisions, not only to a lower error.",
    ],
    approach: [
      {
        title: "Split by engine, test set opened once",
        body: "An engine never appears in both training and validation, because splitting by row would leak its future. Every model choice was made with 5-fold cross-validation before the test set was opened. I kept 14 of the 21 sensors; the other 7 are constant or add no accuracy.",
      },
      {
        title: "Four model families on the same folds",
        body: "Linear regression, LightGBM, a 1D-CNN and an LSTM. The average of three LSTMs had the lowest validation error (10.06), so it became the final model.",
      },
      {
        title: "An interval next to every prediction",
        body: "Conformal prediction adds a 90% interval, with a separate width for each range of predicted life. The scheduler plans from the lower end, so an uncertain engine can go first.",
      },
      {
        title: "A workshop plan with OR-Tools",
        body: "The scheduler decides which engine is serviced and when, given limited slots. I replayed 100 engines over their whole lives and compared it with fixed-age servicing and with a simple threshold rule.",
      },
      {
        title: "Served as an API",
        body: "FastAPI in Docker, with 51 tests, linting and an image build on every push. Limiting PyTorch to one thread cut the median response from 61 to 8 ms for a single user.",
      },
    ],
    insight:
      "Most of the saving comes from predicting remaining life at all. The optimizer adds another 2 to 6% over a well-tuned simple rule.",
    outcome: [
      { label: "Test error (RMSE)", value: "11.85", unit: "flights", note: "Average baseline 41.94, LightGBM 12.09" },
      { label: "Maintenance cost", value: "\u221235%", note: "In simulation, against fixed-age servicing. 23 to 46% depending on the cost assumptions" },
      { label: "Load test", value: "14,557", note: "Requests, with none failed, at up to 50 users at once" },
    ],
    limits: [
      "The data is simulated and has one type of failure. The costs are my own assumptions, so the saving is a simulation result.",
      "The 90% interval covered 84 of 100 test engines. I did not readjust it after seeing the test result.",
      "On the test set, the LSTM's lead over LightGBM is too small to call one better.",
    ],
    tags: ["Python", "PyTorch", "LightGBM", "OR-Tools", "FastAPI", "Docker", "MLflow", "GitHub Actions", "Locust"],
    repo: "https://github.com/yumnahayaaqilah/predictive-maintenance-rul",
  },
  {
    slug: "anemify",
    name: "Anemify",
    areas: ["Machine learning"],
    role: "Machine learning and on-device inference, in a team of 3",
    when: "Aug to Nov 2026",
    question: "Can a phone camera spot signs of anemia?",
    headline: "Reads a palm and an eyelid photo without internet, and turns away photos it can't judge. Palm photos alone reach a test AUC of 0.86.",
    title: "Screening for anemia with a phone camera, without internet",
    subtitle:
      "A model that reads palm and eyelid photos and runs fully offline on Android, validated per person to avoid leakage.",
    context: [
      "Anemia is confirmed with a blood test, which needs equipment and trained staff. Anemify explores whether a photo of the palm or the inner lower eyelid (conjunctiva) can flag who should get tested first.",
      "The main challenge was making the evaluation trustworthy. The public dataset has 4,260 palm images, but several patient IDs belong to the same person, so a random image split would let near-duplicate photos appear in both training and test sets. With only about 400 subjects for development, the model also had to stay simple enough not to overfit.",
    ],
    approach: [
      {
        title: "Subject-level validation",
        body: "Grouped 525 patient IDs into 502 subjects and used StratifiedGroupKFold (5×2), so no subject appears in both training and validation folds.",
      },
      {
        title: "Frozen backbone over fine-tuning",
        body: "Fine-tuning the last 20 layers of EfficientNetB0 (BatchNorm frozen, learning rate 1e-5, 8 epochs) did not improve validation AUC (palm 0.840 vs 0.845 frozen; conjunctiva 0.725 vs 0.731), and the gain over the embedding baseline was not significant (p = 0.26–0.59). With equal performance, I kept the simpler model: a frozen backbone with an MLP head of 164K–328K parameters. The frozen model already reached a training AUC of 1.0, so unfreezing more weights only added overfitting risk.",
      },
      {
        title: "Calibration and fusion",
        body: "Embedded Platt scaling inside the TFLite model. On development data, ECE dropped from 0.049 to 0.035 (palm) and from 0.076 to 0.012 (conjunctiva). Palm and eye scores are combined with PDR fusion, evaluated on 1,000 simulated pairs because the two datasets are not paired.",
      },
      {
        title: "On-device guardrails",
        body: "A guided camera with ROI crop, a photo quality check, and a Mahalanobis-distance OOD detector that rejects non-target images such as a keyboard. The detector reuses the same frozen embeddings, another reason to avoid fine-tuning. Parity tests confirmed that scores on an Android device match the Colab results.",
      },
    ],
    insight:
      "The eye model alone separates poorly (specificity 0.49). Its value comes from fusion with the palm score, which lifts test AUC from 0.86 to 0.89.",
    outcome: [
      { label: "Palm model", value: "0.86", note: "Test AUC. Sensitivity 0.91, specificity 0.67" },
      { label: "Fusion (simulated pairs)", value: "0.89", note: "Test AUC. Sensitivity 0.89, specificity 0.74" },
      { label: "Model size", value: "8.5", unit: "MB", note: "Runs offline; photos never leave the phone" },
    ],
    limits: [
      "Calibrated to the dataset (about 60% anemic), not to the real user population.",
      "Fusion assumes palm and eye photos are independent, which could not be tested with unpaired data.",
      "A screening aid, not a diagnosis.",
    ],
    tags: ["Python", "TensorFlow", "TensorFlow Lite", "EfficientNetB0", "scikit-learn", "Android"],
    repo: "https://github.com/Arettaaa/Anemify",
  },
  {
    slug: "streaming",
    name: "Streaming Purchase Intent",
    areas: ["Data engineering", "Machine learning"],
    role: "Individual Big Data course project",
    when: "Aug to Dec 2026",
    question: "Who will buy, three actions into a visit?",
    headline: "Scores shoppers while they are still on the site and learns from every outcome. Its top 5% buy 4.6 times more often than average.",
    title: "Scoring which shoppers will buy, while they are still browsing",
    subtitle:
      "A Kafka and Spark pipeline that scores each session at its third event and keeps learning, checked against an independent recomputation.",
    context: [
      "E-commerce sites want to know early in a session which shoppers are likely to buy, so they can act before the session ends. A model trained once on historical data goes stale, while retraining in batches delays new patterns.",
      "I built a streaming pipeline on 41.1M events from 8.97M sessions (a 10% session sample of the REES46 dataset, 7 months). It scores the 3.73M sessions that reach a third event and updates the model as purchase outcomes arrive. The second challenge was proof: a streaming system can silently drop or duplicate events, so every result needed independent verification.",
    ],
    approach: [
      {
        title: "Kappa ingestion",
        body: "A producer replays events into Kafka. One job mirrors the log into an HDFS Parquet lake, and Spark Structured Streaming consumes the same log for scoring. The lake can replay events into the same job to recompute results. Kafka and HDFS run in Docker.",
      },
      {
        title: "Online learning at the third event",
        body: "Online logistic regression (River) scores each session at its third event and learns from the outcome once the session resolves. Compared against a batch logistic regression, gradient boosting, an add-to-cart rule and a random baseline on the same test period.",
      },
      {
        title: "Idempotent writes to PostgreSQL",
        body: "Each micro-batch is written to an 8-table PostgreSQL schema together with its batch ID in one transaction; batches already recorded are skipped when Spark replays them. The producer resent 120,714 events as a block at the start of the topic. Raw data is never modified: a check script finds the block's end offset and the stream processor skips every event below it before sessions are built.",
      },
      {
        title: "Independent verification",
        body: "Recomputed all session labels with DuckDB as an answer key: 100% of 3,729,218 sessions match. Verified all 41,135,649 events against an independent recount across 14 categories. The HDFS lake has 0 duplicate offsets and 0 gaps.",
      },
      {
        title: "Daily batch job in Airflow",
        body: "A small DAG summarizes each day of scored sessions in PostgreSQL. It checks the source first, loads with a delete and insert so reruns are safe, then compares the count with the one the streaming pipeline keeps. A backfill of 213 days gave 3,729,218 sessions with no day that differs.",
      },
      {
        title: "Power BI report",
        body: "A four-page report on the PostgreSQL serving layer covers conversion, model performance, score segments, and category and time patterns. Data is shaped in SQL and lightly prepared in Power Query (type handling, cleanup), with a star-schema model and DAX measures for dynamic top-K precision, recall and lift.",
      },
    ],
    insight:
      "A model that learns as data arrives matches one trained on the full history (0.735 vs 0.734). Gradient boosting reaches only 0.744, so the next gain will come from better features, not a different algorithm.",
    outcome: [
      { label: "Online model", value: "0.735", note: "ROC-AUC. Batch LR 0.734, ECE 0.017" },
      { label: "Top 5% of scores", value: "4.6x", note: "Lift. Precision 42%; top 1% lift 5.9x" },
      { label: "Verification", value: "100%", note: "3,729,218 sessions match the DuckDB answer key" },
    ],
    limits: [
      "A high score shows likelihood, not the effect of an action. Targeting with discounts needs an A/B test or an uplift model.",
    ],
    tags: ["Apache Kafka", "Spark Structured Streaming", "HDFS", "River", "PostgreSQL", "DuckDB", "Streamlit", "Power BI", "DAX", "Airflow", "Docker"],
    repo: "https://github.com/yumnahayaaqilah/kappa-purchase-intent",
  },
  {
    slug: "kostin",
    name: "Kost.in",
    areas: ["Software"],
    role: "Project manager and backend developer in a team of 5",
    when: "Aug to Dec 2026",
    question: "How far is it really, on foot?",
    headline: "Ranks 94 boarding houses by the walk to campus, price and facilities. Of 59 that look within 1 km, 32 are more than ten minutes away on foot.",
    title: "Finding student housing by the walk, not the straight line",
    subtitle:
      "A web map of boarding houses around IPB's vocational campus. I led the team and built the Laravel backend, its tests and the deployment.",
    context: [
      "Accurate information about boarding houses near campus is hard to find and compare. Kost.in puts 94 of them on one map with their price, facilities and distance.",
      "The main question was how to measure distance. A straight line hides detours: for the 59 active houses within 1 km of campus, the median walking route was 1.79 times longer. So search, sorting and ranking all use the route on foot.",
    ],
    approach: [
      {
        title: "Roads from OpenStreetMap",
        body: "An import command downloads walkable roads around campus, with retries, and cuts them at every crossing: 75,190 roads become 143,477 segments in PostGIS. Existing data is only replaced when the download is complete.",
      },
      {
        title: "Routes inside the database",
        body: "pgRouting finds the shortest walk from each house to campus. The same road network draws the area you can reach within a chosen distance, which the map shows when you move the slider.",
      },
      {
        title: "A ranking people can follow",
        body: "Simple Additive Weighting: distance counts for 50%, price for 30% and facilities for 20%. Scores are relative to the houses that pass the current filters.",
      },
      {
        title: "Tested and deployed",
        body: "164 PHPUnit tests cover the API, admin pages, data import and ranking. I deployed it on Vercel with a managed PostgreSQL database.",
      },
    ],
    insight: "Of 59 houses within 1 km in a straight line, 32 are more than a 10-minute walk from campus.",
    outcome: [
      { label: "Boarding houses", value: "94", note: "Searchable on the live map" },
      { label: "Automated tests", value: "164", note: "PHPUnit, all passing" },
      { label: "Detour", value: "1.79x", note: "Median walking route against a straight line, for houses within 1 km" },
    ],
    limits: [
      "The 50/30/20 weights are a design choice. They were not fitted to what students actually pick.",
      "Walking routes depend on how complete OpenStreetMap is. Alleys that are missing need to be recorded and uploaded.",
    ],
    tags: ["Laravel", "PHP", "PostgreSQL", "PostGIS", "pgRouting", "JavaScript", "Leaflet", "PHPUnit", "Vercel"],
    repo: "https://github.com/Mahzaaiko/Kost.in",
    live: "https://kostin-svipb.vercel.app/",
  },
  {
    slug: "ames",
    name: "House Price Analysis",
    areas: ["Data analysis"],
    role: "Individual project",
    when: "2026",
    question: "What is a house price made of?",
    headline: "Nine features explain 80% of the variation in sale price across 2,930 houses.",
    title: "What drives a house price, and which houses belong together",
    subtitle: "An individual CRISP-DM project in R combining regression, classification and clustering on 2,930 houses.",
    context: [
      "The Ames Housing dataset has 2,930 sales with 81 variables, many of them overlapping measures of size and quality. The goal was to explain what drives price, classify listings as high or low priced, and find natural market segments, while keeping each model honest about what it can and cannot show.",
    ],
    approach: [
      {
        title: "Feature selection and leakage control",
        body: "Reduced the variables to 9 predictors for regression. For the high/low price classifier, price itself was kept out of the inputs to avoid leakage.",
      },
      { title: "Linear regression", body: "Predicts sale price from the 9 predictors and reports test error in dollars." },
      { title: "Decision tree classification", body: "Classifies high vs low price with rules that non-technical users can read." },
      {
        title: "K-Means segmentation",
        body: "Chose k = 2 where the elbow method and silhouette score (0.46) agree, then profiled each segment.",
      },
    ],
    insight:
      "Premium homes sell for nearly twice the price of mid-range homes ($266,872 vs $139,818), with higher build quality (7.6 vs 5.4) and larger living area (1,977 vs 1,273 sq ft).",
    outcome: [
      { label: "Regression", value: "R² 0.80", note: "Test MAE $23,088" },
      { label: "Classification", value: "F1 0.90", note: "Accuracy 0.89" },
      { label: "Clustering", value: "2", unit: "segments", note: "Silhouette 0.46, moderate separation" },
    ],
    limits: ["Price is right-skewed; the next step is a log-transformed target and non-linear models for premium homes."],
    tags: ["R", "CRISP-DM", "Linear Regression", "Decision Tree", "K-Means", "PCA"],
    repo: "https://github.com/yumnahayaaqilah/ames-housing-price-analysis",
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

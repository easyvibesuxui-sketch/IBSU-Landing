/* ============================================================
   IBSU Scientific Journals — sample articles
   A handful of representative articles per journal, used to
   populate the Current Issue, Archive and Article-detail pages.
   Article scholarship is English (as on the real journals);
   the surrounding UI is bilingual via the app.
   ============================================================ */
(function (w) {
  "use strict";

  // a, t = authors, title ; p = pages ; kw = keywords ; ab = abstract
  function A(id, title, authors, pages, keywords, abstract) {
    return { id: id, title: title, authors: authors, pages: pages, keywords: keywords, abstract: abstract };
  }

  var ARTICLES = {
    jebs: [
      A("jebs-9-2-01", "Self-Regulated Learning and Academic Achievement in Blended Higher-Education Settings",
        ["Natela Doghonadze", "Ekaterine Pipia"], "5–24",
        ["self-regulated learning", "blended learning", "higher education", "motivation"],
        "This study examines the relationship between self-regulated learning strategies and academic achievement among undergraduate students in blended-learning environments. Drawing on survey data from 312 students across three Georgian universities, the paper identifies metacognitive planning and effort regulation as the strongest predictors of performance, and discusses implications for course design."),
      A("jebs-9-2-02", "Teacher Professional Development and the Adoption of Formative Assessment",
        ["Maia Chkotua"], "25–43",
        ["formative assessment", "professional development", "secondary education"],
        "Using a mixed-methods design, this article explores how sustained professional-development programmes influence teachers' use of formative assessment. Results indicate that collaborative, school-embedded models produce more durable change in classroom practice than one-off workshops."),
      A("jebs-9-2-03", "Language Anxiety and Willingness to Communicate in EFL Classrooms",
        ["Ekaterine Pipia", "Tamar Mikeladze"], "44–61",
        ["language anxiety", "willingness to communicate", "EFL"],
        "This paper investigates the interplay between foreign-language anxiety and willingness to communicate among English-as-a-foreign-language learners. The findings suggest that supportive classroom climates and task-based activities significantly reduce anxiety and increase voluntary participation."),
      A("jebs-9-2-04", "Digital Equity in Emergency Remote Teaching: Evidence from the Black Sea Region",
        ["Kakhaber Djakeli"], "62–80",
        ["digital equity", "remote teaching", "access", "policy"],
        "Drawing on the experience of emergency remote teaching, this study analyses disparities in digital access and their effect on learning outcomes, proposing a regional policy framework for resilient and equitable education systems.")
    ],
    jh: [
      A("jh-13-1-01", "Metaphor and Identity in Contemporary Georgian Poetry",
        ["Manana Garibashvili"], "7–26",
        ["metaphor", "Georgian poetry", "identity", "cognitive linguistics"],
        "This article applies conceptual metaphor theory to a corpus of contemporary Georgian poetry, showing how spatial and bodily metaphors construct national and personal identity in the post-Soviet period."),
      A("jh-13-1-02", "Translating Cultural Realia: Strategies in Literary Translation from Georgian to English",
        ["Innes Merabishvili"], "27–45",
        ["translation studies", "realia", "literary translation"],
        "Focusing on culture-specific items, this paper compares domestication and foreignisation strategies in published English translations of Georgian prose, arguing for a context-sensitive hybrid approach."),
      A("jh-13-1-03", "Silence and Speech: A Philosophical Reading of Dialogue in Modernist Fiction",
        ["Tamar Shuali"], "46–63",
        ["philosophy of language", "modernism", "dialogue"],
        "Engaging with phenomenological accounts of language, this study reads silence as a meaningful communicative act in selected modernist novels, challenging speech-centred models of literary dialogue."),
      A("jh-13-1-04", "Historical Memory and Urban Space in the Black Sea Port Cities",
        ["Marika Tonska"], "64–82",
        ["historical memory", "urban studies", "Black Sea"],
        "This interdisciplinary paper examines how monuments and renamed streets in Black Sea port cities encode contested historical narratives, drawing on archival and ethnographic sources.")
    ],
    jb: [
      A("jb-13-1-01", "Foreign Direct Investment and Economic Growth in Emerging Black Sea Economies",
        ["Eka Sepashvili"], "5–27",
        ["FDI", "economic growth", "emerging markets", "panel data"],
        "Using panel data from 2000–2023, this study estimates the effect of foreign direct investment on economic growth across eight Black Sea economies, finding a positive but institution-dependent relationship."),
      A("jb-13-1-02", "Brand Trust and Consumer Loyalty in Digital Marketplaces",
        ["Kakhaber Djakeli"], "28–47",
        ["brand trust", "consumer loyalty", "e-commerce"],
        "This paper develops and tests a model linking perceived brand trust to repurchase intention in online marketplaces, highlighting the mediating role of perceived security and review credibility."),
      A("jb-13-1-03", "Determinants of Banking-Sector Stability in Transition Economies",
        ["Vakhtang Charaia", "Yılmaz Bayar"], "48–69",
        ["banking stability", "transition economies", "financial regulation"],
        "Analysing supervisory and macroeconomic indicators, this study identifies capital adequacy and credit-growth volatility as key determinants of banking-sector stability in transition economies."),
      A("jb-13-1-04", "Entrepreneurial Intention Among University Students: The Role of Education",
        ["Lela Jamagidze"], "70–88",
        ["entrepreneurship", "entrepreneurial intention", "higher education"],
        "Drawing on the theory of planned behaviour, this paper examines how entrepreneurship education shapes students' entrepreneurial intentions, with attitudes and perceived behavioural control emerging as the strongest mediators.")
    ],
    jtst: [
      A("jtst-13-1-01", "A Lightweight Deep-Learning Model for Real-Time Image Classification on Edge Devices",
        ["Tea Munjishvili", "Koba Gelashvili"], "5–23",
        ["deep learning", "edge computing", "image classification", "optimisation"],
        "This paper proposes a compact convolutional architecture optimised for resource-constrained edge devices, achieving competitive accuracy with substantially reduced inference latency and memory footprint."),
      A("jtst-13-1-02", "Fault-Tolerant Routing in Software-Defined Networks",
        ["Zurab Bosikashvili"], "24–42",
        ["SDN", "fault tolerance", "routing", "reliability"],
        "We present a routing algorithm for software-defined networks that maintains connectivity under multiple link failures, validated through large-scale simulation against existing approaches."),
      A("jtst-13-1-03", "Numerical Methods for a Class of Nonlinear Boundary-Value Problems",
        ["Hamlet Meladze", "Oleg Namicheishvili"], "43–60",
        ["numerical analysis", "boundary-value problems", "convergence"],
        "This article develops and analyses an iterative scheme for a class of nonlinear boundary-value problems, establishing convergence conditions and demonstrating accuracy on benchmark cases."),
      A("jtst-13-1-04", "Anomaly Detection in IoT Sensor Streams Using Unsupervised Learning",
        ["Koba Gelashvili"], "61–79",
        ["IoT", "anomaly detection", "unsupervised learning", "time series"],
        "We propose an unsupervised pipeline for detecting anomalies in high-frequency IoT sensor streams, combining dimensionality reduction with density-based clustering for low false-positive rates.")
    ],
    jss: [
      A("jss-13-1-01", "Small-State Foreign Policy and Regional Security in the South Caucasus",
        ["Nika Chitadze"], "7–28",
        ["small states", "foreign policy", "South Caucasus", "security"],
        "This paper analyses the strategic options available to small states in the South Caucasus, arguing that hedging and selective alignment best explain recent foreign-policy behaviour."),
      A("jss-13-1-02", "Judicial Independence and the Rule of Law in Transitional Democracies",
        ["Eka Akobia"], "29–49",
        ["judicial independence", "rule of law", "democratisation"],
        "Drawing on comparative indicators, this study examines the institutional preconditions for judicial independence and its contribution to consolidating the rule of law in transitional democracies."),
      A("jss-13-1-03", "Public Trust in Institutions: Survey Evidence from the Black Sea Region",
        ["Tornike Sharashenidze"], "50–68",
        ["public trust", "institutions", "survey research"],
        "Using representative survey data, this paper investigates the determinants of public trust in state institutions, finding perceived fairness and economic performance to be the strongest predictors."),
      A("jss-13-1-04", "Strategic Communication and Disinformation Resilience",
        ["Tracey German"], "69–87",
        ["strategic communication", "disinformation", "resilience"],
        "This article assesses national approaches to building societal resilience against disinformation, proposing an analytical framework that links media literacy, institutional transparency and strategic communication.")
    ]
  };

  w.JOURNAL_ARTICLES = ARTICLES;
})(window);

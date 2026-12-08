
<div align="center">

<img src="docs/assets/spotify-pulse-banner.svg" alt="Spotify Pulse Banner" width="100%"/>

# Spotify Pulse

### Interactive Music Analytics & Data Intelligence Dashboard

**Transforming raw music data into meaningful insights through interactive analytics, beautiful visualizations, and data storytelling.**

<br/>

<p>
  <a href="http://localhost:5173/" target="_blank">
    <img src="https://img.shields.io/badge/🚀_EXPLORE_DASHBOARD-1DB954?style=for-the-badge&logo=spotify&logoColor=white" alt="Explore Dashboard"/>
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black"/>
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white"/>
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white"/>
  <img src="https://img.shields.io/badge/Python-Data_Analysis-3776AB?style=flat-square&logo=python&logoColor=white"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-Styling-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white"/>
</p>

<br/>

**Created by Ayushi Shukla**

*Designed and developed with a focus on data storytelling, interactive analytics, and modern user experience.*

</div>

---

## Overview

**Spotify Pulse** is a modern, interactive music analytics dashboard designed to explore artist performance, music industry trends, collaborations, and global music insights.

The project combines a Python-powered data analysis pipeline with a React-based frontend to transform structured music data into meaningful visual insights.

Instead of presenting raw numbers in static tables, Spotify Pulse provides an intuitive analytical experience through interactive charts, filters, comparisons, and detailed visualizations.

### Project Highlights

- Interactive music analytics dashboard.
- Analysis of 500 artists across 14 dataset columns.
- Python-based data processing and analysis.
- Nine analytical views and a dedicated landing page.
- Interactive charts and visual comparisons.
- Artist-level exploration and drilldowns.
- CSV export functionality.
- Responsive interface with modern animations.

---

## Dashboard Preview

<div align="center">

| Dashboard Overview | Artist Analytics |
|:---:|:---:|
| ![Overview](docs/screenshots/overview.png) | ![Artists](docs/screenshots/artists.png) |

| Collaboration Insights | Global Analytics |
|:---:|:---:|
| ![Collaboration](docs/screenshots/collaboration.png) | ![Global](docs/screenshots/global.png) |

</div>

> Replace these image paths with actual screenshots from your project. GitHub will display the images once the files are added to the repository.

---

## Key Features

### 1. Interactive Analytics Dashboard

Explore music industry data through a collection of dedicated analytical views.

- Clean and intuitive dashboard layout.
- Interactive visualizations.
- Dynamic filtering.
- Detailed analytical summaries.
- Responsive dashboard experience.

### 2. Artist Analytics

Explore artist-level performance and compare different artists using the available dataset metrics.

- Artist rankings.
- Performance comparisons.
- Artist-level drilldowns.
- Data-driven insights.

### 3. Collaboration Analysis

Understand artist collaborations and explore relationships between artists.

- Collaboration patterns.
- Artist comparison.
- Featured artist analysis.
- Collaboration-based insights.

### 4. Global Music Insights

Explore the geographical dimensions available in the dataset.

- Country-level analysis.
- Global distribution insights.
- Comparative visualizations.
- Geographic data exploration.

### 5. Interactive Data Visualization

The dashboard uses interactive charts to make complex datasets easier to understand.

- Bar charts.
- Line charts.
- Comparative visualizations.
- Interactive chart tooltips.
- Data-driven visual summaries.

### 6. Smart Filtering

Explore the dataset using available filtering and selection controls.

- Filter analytical results.
- Explore specific artists.
- Compare different data segments.
- Drill down into relevant information.

### 7. CSV Export

Export supported analytical data for further exploration and reporting.

### 8. Responsive User Experience

The interface is designed to provide a consistent experience across different screen sizes.

- Responsive layouts.
- Modern UI components.
- Smooth transitions.
- Interactive elements.
- Clear visual hierarchy.

---

## Analytics Sections

Spotify Pulse includes nine dedicated analytical views along with a landing page.

| Section | Purpose |
|---|---|
| Landing Page | Project introduction and navigation |
| Overview | High-level music data insights |
| Artist Analytics | Artist performance exploration |
| Rankings | Artist ranking analysis |
| Collaboration | Artist collaboration insights |
| Global Analytics | Geographical data exploration |
| Comparisons | Comparative music analytics |
| Trends | Available dataset trend exploration |
| Data Explorer | Detailed dataset exploration |
| Insights | Analytical summaries |

*The exact information displayed in each view depends on the fields available in the underlying dataset.*

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | Component-based user interface |
| TypeScript | Type safety and maintainable code |
| Vite 8 | Development server and build tooling |
| Tailwind CSS | Utility-first styling |
| Framer Motion | Animations and transitions |
| Recharts | Interactive data visualization |

### Data Analysis

| Technology | Purpose |
|---|---|
| Python | Data analysis and processing |
| Pandas | Data manipulation |
| NumPy | Numerical computation |
| Matplotlib | Analytical chart generation |

### Architecture

- Static JSON-based data contract.
- Python-powered preprocessing.
- React-based dashboard rendering.
- Component-driven frontend architecture.

---

## System Architecture

```mermaid
flowchart TD
    A["Raw Music Dataset"] --> B["Python Analysis Pipeline"]
    B --> C["Data Cleaning & Processing"]
    C --> D["Statistical Analysis"]
    D --> E["Charts & Analytical Tables"]
    E --> F["Structured JSON Data"]
    F --> G["React + TypeScript Frontend"]
    G --> H["Interactive Dashboard"]
    H --> I["Charts, Filters & Insights"]
```

### How It Works

1. The source dataset is loaded into the Python analysis pipeline.
2. Pandas and NumPy are used for data processing and analysis.
3. Statistical summaries and analytical outputs are generated.
4. Processed data is structured for frontend consumption.
5. The React application loads the structured data.
6. Recharts visualizes the available metrics.
7. Users explore insights through interactive dashboard components.

---

## Data Pipeline

The project includes a Python-based analysis workflow.

### Processing Workflow

- Dataset loading.
- Data inspection.
- Data cleaning and validation.
- Numerical analysis.
- Artist-level aggregation.
- Collaboration analysis.
- Country and genre exploration where supported.
- Chart generation.
- Analytical table generation.
- Structured output preparation.

### Analysis Outputs

The original Python analysis script generates:

- Eight analytical charts.
- Six analytical tables.

These outputs support the frontend's data exploration and visualization experience.

---

## Dataset Information

Spotify Pulse uses a structured music dataset containing:

| Property | Details |
|---|---|
| Total Artists | 500 |
| Dataset Columns | 14 |
| Data Format | Structured tabular data |
| Processing | Python, Pandas and NumPy |
| Frontend Integration | Static JSON data contract |

### Dataset Considerations

The dashboard is built around the information actually available in the dataset.

Some important limitations:

- Track-level information is not available.
- Individual listener-level information is not available.
- Listening timestamps are not available.
- Device-level listening information is not available.
- Some country and genre groups contain limited observations.
- Flo Rida's lead-artist and featured-artist records require careful interpretation because of a known counting inconsistency of approximately 89 million.

**Important:** The dashboard should not be interpreted as a source of real-time Spotify streaming statistics. Its insights reflect the supplied dataset and its available fields.

---

## Project Structure

```text
spotify-pulse/
│
├── public/
│   └── data/
│       └── analytics.json
│
├── docs/
│   ├── assets/
│   │   └── banner.svg
│   │
│   └── screenshots/
│       ├── overview.png
│       ├── artists.png
│       ├── collaboration.png
│       ├── global.png
│       └── landing.png
│
├── src/
│   ├── components/
│   │
│   ├── pages/
│   │
│   ├── charts/
│   │
│   ├── data/
│   │
│   ├── hooks/
│   │
│   ├── types/
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── analysis/
│   └── analysis.py
│
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── README.md
└── .gitignore
```

*The structure above represents the intended organization. Adjust filenames and folders to match your actual repository.*

---

## Getting Started

Follow these steps to run Spotify Pulse locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Python 3
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project

```bash
cd spotify-pulse
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Open the Dashboard

Visit:

```text
http://localhost:5173/
```

The dashboard should now be accessible in your browser while the development server is running.

---

## Available Scripts

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build |

---

## Data Contract

The frontend consumes structured JSON data generated from the analytical workflow.

The JSON contract acts as the connection between the Python analysis pipeline and the React application.

### Data Flow

```text
Python Analysis
      |
      v
Processed Analytical Data
      |
      v
Structured JSON
      |
      v
React Frontend
      |
      v
Interactive Visualizations
```

This separation makes the application easier to maintain and allows the analytical pipeline and frontend to evolve independently.

---

## Analytical Methodology

Spotify Pulse focuses on making structured music data easier to interpret.

The analytical workflow emphasizes:

1. **Data Understanding:** Inspecting the available columns and understanding their meaning.
2. **Data Preparation:** Cleaning and preparing records for analysis.
3. **Aggregation:** Grouping relevant records for artist and category-level insights.
4. **Comparison:** Comparing available metrics across artists and groups.
5. **Visualization:** Presenting analytical outputs through charts and tables.
6. **Interpretation:** Communicating insights while respecting dataset limitations.

---

## Design Principles

The dashboard follows a set of modern product design principles:

- **Clarity:** Present important information without unnecessary complexity.
- **Consistency:** Maintain a consistent visual language across sections.
- **Interactivity:** Make data exploration intuitive.
- **Responsiveness:** Support different screen sizes.
- **Performance:** Keep the interface efficient and smooth.
- **Accessibility:** Use readable typography and clear visual hierarchy.
- **Data Integrity:** Avoid presenting unsupported conclusions.

---

## Testing & Verification

Before considering a build ready for deployment, verify the following:

- [ ] Dependencies install successfully.
- [ ] Development server starts successfully.
- [ ] Dashboard pages load correctly.
- [ ] JSON data loads correctly.
- [ ] Charts render with the expected values.
- [ ] Filters work as intended.
- [ ] Artist drilldowns work correctly.
- [ ] CSV export works correctly.
- [ ] Responsive layouts are checked.
- [ ] Production build completes successfully.

---

## Future Improvements

Potential directions for extending Spotify Pulse:

- Live Spotify API integration.
- Track-level analytics.
- Advanced artist comparison tools.
- More detailed geographical visualizations.
- Time-series music trend analysis.
- Enhanced filtering and search.
- Downloadable analytical reports.
- Additional data validation.
- More advanced recommendation insights.

---

## Project Goals

Spotify Pulse demonstrates how data analysis and frontend engineering can work together to create an engaging analytical product.

The project brings together:

- Data processing with Python.
- Statistical analysis with Pandas and NumPy.
- Interactive frontend development with React.
- Type-safe development with TypeScript.
- Data visualization with Recharts.
- Modern interface design and animation.

---

## Author

<div align="center">

### Ayushi Shukla👨‍💻

**AI/ML & Data Analytics Enthusiast**

Building interactive applications and exploring the intersection of data, technology, and artificial intelligence.


<div align="center">

### Spotify Pulse

**Turning Music Data Into Meaningful Insights.**

<br/>

Made with dedication by **Ayushi Shukla❤️**

<img src="https://img.shields.io/badge/Built_with-React_%26_Python-1DB954?style=for-the-badge&logo=spotify&logoColor=white" alt="Built with React and Python"/>

</div>

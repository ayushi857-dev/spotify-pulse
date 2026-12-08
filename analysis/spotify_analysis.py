
# Spotify Streaming Performance Analysis


import os
import numpy as np
import pandas as pd
import matplotlib

# Spotify Pulse change: use a non-interactive backend unless a display is wanted,
# so the script runs headless (CI / servers) without blocking on plt.show().
if os.environ.get("SPOTIFY_ANALYSIS_SHOW") != "1":
    matplotlib.use("Agg")

import matplotlib.pyplot as plt
import seaborn as sns


# Spotify Pulse change: paths are resolved from the repo root and can be overridden
# with the SPOTIFY_DATA_PATH environment variable (original path kept as a fallback).
_REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.environ.get(
    "SPOTIFY_DATA_PATH",
    os.path.join(_REPO_ROOT, "data", "raw", "spotify_streaming_performance.csv"),
)
if not os.path.exists(DATA_PATH):
    DATA_PATH = "projects/datavisuliajation/Spotify Streaming Performance Dataset.csv"
OUTPUT_DIR = os.path.join(_REPO_ROOT, "outputs")
CHART_DIR = os.path.join(OUTPUT_DIR, "charts")
SUMMARY_DIR = os.path.join(OUTPUT_DIR, "summary")

os.makedirs(CHART_DIR, exist_ok=True)
os.makedirs(SUMMARY_DIR, exist_ok=True)



print("\nLoading Spotify dataset...")

df = pd.read_csv(DATA_PATH)

print("Dataset loaded successfully.")
print(f"Rows    : {df.shape[0]}")
print(f"Columns : {df.shape[1]}")

print("\n" + "=" * 60)
print("DATASET OVERVIEW")
print("=" * 60)

print("\nFirst 5 rows:")
print(df.head())

print("\nDataset shape:")
print(df.shape)

print("\nColumn names:")
print(df.columns.tolist())

print("\nData types:")
print(df.dtypes)



# Remove unnecessary spaces from column names
df.columns = df.columns.str.strip()

print("\nColumn names after cleaning:")
print(df.columns.tolist())



print("\n" + "=" * 60)
print("MISSING VALUE CHECK")
print("=" * 60)

missing_values = df.isnull().sum()

print(missing_values)

if missing_values.sum() == 0:
    print("\nNo missing values found.")
else:
    print("\nMissing values found. Cleaning them...")



duplicate_count = df.duplicated().sum()

print(f"\nDuplicate rows found: {duplicate_count}")

if duplicate_count > 0:
    df = df.drop_duplicates()
    print("Duplicate rows removed.")
else:
    print("No duplicate rows found.")




print("\n" + "=" * 60)
print("UNIQUE VALUE CHECK")
print("=" * 60)

print("\nUnique genres:")
print(df["Primary Genre"].unique())

print("\nUnique countries:")
print(df["Country of Origin"].nunique())

print("\nUnique languages:")
print(df["Primary Language"].unique())

print("\nArtist types:")
print(df["Artist Type"].unique())



print("\n" + "=" * 60)
print("NUMPY STATISTICAL ANALYSIS")
print("=" * 60)

streams = df["Total Streams (in millions)"].to_numpy()

mean_streams = np.mean(streams)
median_streams = np.median(streams)
minimum_streams = np.min(streams)
maximum_streams = np.max(streams)
std_streams = np.std(streams)
percentile_90 = np.percentile(streams, 90)

print(f"\nAverage streams       : {mean_streams:,.2f} million")
print(f"Median streams        : {median_streams:,.2f} million")
print(f"Minimum streams       : {minimum_streams:,.2f} million")
print(f"Maximum streams       : {maximum_streams:,.2f} million")
print(f"Standard deviation    : {std_streams:,.2f} million")
print(f"90th percentile       : {percentile_90:,.2f} million")



print("\n" + "=" * 60)
print("TOP 10 ARTISTS")
print("=" * 60)

top_artists = (
    df.sort_values(
        by="Total Streams (in millions)",
        ascending=False
    )
    .head(10)
)

print(
    top_artists[
        ["Artist Name", "Primary Genre", "Total Streams (in millions)"]
    ].to_string(index=False)
)




print("\n" + "=" * 60)
print("GENRE ANALYSIS")
print("=" * 60)

genre_analysis = (
    df.groupby("Primary Genre")
    .agg(
        Artists=("Artist Name", "count"),
        Average_Streams=("Total Streams (in millions)", "mean"),
        Total_Streams=("Total Streams (in millions)", "sum")
    )
    .sort_values(
        by="Average_Streams",
        ascending=False
    )
)

print("\nGenre performance:")
print(genre_analysis)


print("\n" + "=" * 60)
print("COUNTRY ANALYSIS")
print("=" * 60)


country_analysis = (
    df.groupby("Country of Origin")
    .agg(
        Artists=("Artist Name", "count"),
        Average_Streams=("Total Streams (in millions)", "mean"),
        Total_Streams=("Total Streams (in millions)", "sum")
    )
    .sort_values(
        by="Average_Streams",
        ascending=False
    )
)

print("\nTop countries by average streams:")
print(country_analysis.head(10))




print("\n" + "=" * 60)
print("LANGUAGE ANALYSIS")
print("=" * 60)

language_analysis = (
    df.groupby("Primary Language")
    .agg(
        Artists=("Artist Name", "count"),
        Average_Streams=("Total Streams (in millions)", "mean"),
        Total_Streams=("Total Streams (in millions)", "sum")
    )
    .sort_values(
        by="Average_Streams",
        ascending=False
    )
)

print(language_analysis)



print("\n" + "=" * 60)
print("ARTIST TYPE ANALYSIS")
print("=" * 60)

artist_type_analysis = (
    df.groupby("Artist Type")
    .agg(
        Artists=("Artist Name", "count"),
        Average_Streams=("Total Streams (in millions)", "mean")
    )
    .sort_values(
        by="Average_Streams",
        ascending=False
    )
)

print(artist_type_analysis)



print("\n" + "=" * 60)
print("SOLO VS COLLABORATIVE STREAMS")
print("=" * 60)

solo_streams = df["Solo Streams (in millions)"].sum()
collaborative_streams = df["Collaborative Streams (in millions)"].sum()

total_stream_type = solo_streams + collaborative_streams

solo_percentage = (solo_streams / total_stream_type) * 100
collaborative_percentage = (
    collaborative_streams / total_stream_type
) * 100

print(f"\nTotal solo streams          : {solo_streams:,.2f} million")
print(f"Total collaborative streams : {collaborative_streams:,.2f} million")

print(f"\nSolo percentage             : {solo_percentage:.2f}%")
print(f"Collaborative percentage    : {collaborative_percentage:.2f}%")



print("\n" + "=" * 60)
print("CORRELATION ANALYSIS")
print("=" * 60)

numeric_columns = df.select_dtypes(include=np.number)

correlation_matrix = numeric_columns.corr()

print(correlation_matrix.round(2))



top_solo_artists = (
    df.sort_values(
        by="Solo Streams (in millions)",
        ascending=False
    )
    .head(10)
)

print("\n" + "=" * 60)
print("TOP ARTISTS BY SOLO STREAMS")
print("=" * 60)

print(
    top_solo_artists[
        [
            "Artist Name",
            "Solo Streams (in millions)",
            "% of Solo Streams"
        ]
    ].to_string(index=False)
)




top_collaborative_artists = (
    df.sort_values(
        by="Collaborative Streams (in millions)",
        ascending=False
    )
    .head(10)
)

print("\n" + "=" * 60)
print("TOP ARTISTS BY COLLABORATIVE STREAMS")
print("=" * 60)

print(
    top_collaborative_artists[
        [
            "Artist Name",
            "Collaborative Streams (in millions)",
            "% of Collaborative Streams"
        ]
    ].to_string(index=False)
)


sns.set_theme(style="whitegrid")



plt.figure(figsize=(12, 7))

sns.barplot(
    data=top_artists,
    x="Total Streams (in millions)",
    y="Artist Name"
)

plt.title("Top 10 Artists by Total Streams")
plt.xlabel("Total Streams (Millions)")
plt.ylabel("Artist")

plt.tight_layout()

plt.savefig(
    os.path.join(CHART_DIR, "top_10_artists.png"),
    dpi=300
)

plt.show()
plt.close()




genre_plot = genre_analysis.sort_values(
    by="Average_Streams",
    ascending=True
)

plt.figure(figsize=(11, 7))

sns.barplot(
    data=genre_plot,
    x="Average_Streams",
    y=genre_plot.index
)

plt.title("Average Streaming Performance by Genre")
plt.xlabel("Average Streams (Millions)")
plt.ylabel("Genre")

plt.tight_layout()

plt.savefig(
    os.path.join(CHART_DIR, "average_streams_by_genre.png"),
    dpi=300
)

plt.show()
plt.close()




top_countries = (
    country_analysis
    .head(10)
    .sort_values(
        by="Average_Streams",
        ascending=True
    )
)

plt.figure(figsize=(11, 7))

sns.barplot(
    data=top_countries,
    x="Average_Streams",
    y=top_countries.index
)

plt.title("Top 10 Countries by Average Streaming Performance")
plt.xlabel("Average Streams (Millions)")
plt.ylabel("Country")

plt.tight_layout()

plt.savefig(
    os.path.join(CHART_DIR, "country_streaming_performance.png"),
    dpi=300
)

plt.show()
plt.close()



stream_data = pd.Series(
    {
        "Solo Streams": solo_streams,
        "Collaborative Streams": collaborative_streams
    }
)

plt.figure(figsize=(8, 8))

plt.pie(
    stream_data.values,
    labels=stream_data.index,
    autopct="%1.1f%%",
    startangle=90
)

plt.title("Solo vs Collaborative Streaming Share")

plt.tight_layout()

plt.savefig(
    os.path.join(CHART_DIR, "solo_vs_collaborative.png"),
    dpi=300
)

plt.show()
plt.close()



plt.figure(figsize=(11, 7))

sns.scatterplot(
    data=df,
    x="Debut Year",
    y="Total Streams (in millions)"
)

plt.title("Debut Year vs Total Streams")
plt.xlabel("Debut Year")
plt.ylabel("Total Streams (Millions)")

plt.tight_layout()

plt.savefig(
    os.path.join(CHART_DIR, "debut_year_vs_streams.png"),
    dpi=300
)

plt.show()
plt.close()




plt.figure(figsize=(11, 7))

sns.histplot(
    data=df,
    x="Total Streams (in millions)",
    bins=30,
    kde=True
)

plt.title("Distribution of Total Streams")
plt.xlabel("Total Streams (Millions)")
plt.ylabel("Number of Artists")

plt.tight_layout()

plt.savefig(
    os.path.join(CHART_DIR, "streams_distribution.png"),
    dpi=300
)

plt.show()
plt.close()



plt.figure(figsize=(13, 9))

sns.heatmap(
    correlation_matrix,
    annot=True,
    fmt=".2f",
    cmap="coolwarm",
    linewidths=0.5
)

plt.title("Correlation Between Streaming Metrics")

plt.tight_layout()

plt.savefig(
    os.path.join(CHART_DIR, "correlation_heatmap.png"),
    dpi=300
)

plt.show()
plt.close()




plt.figure(figsize=(11, 7))

sns.scatterplot(
    data=df,
    x="Lead Streams (in millions)",
    y="Feature Streams (in millions)"
)

plt.title("Lead Streams vs Feature Streams")
plt.xlabel("Lead Streams (Millions)")
plt.ylabel("Feature Streams (Millions)")

plt.tight_layout()

plt.savefig(
    os.path.join(CHART_DIR, "lead_vs_feature_streams.png"),
    dpi=300
)

plt.show()
plt.close()




genre_analysis.to_csv(
    os.path.join(SUMMARY_DIR, "genre_analysis.csv")
)

country_analysis.to_csv(
    os.path.join(SUMMARY_DIR, "country_analysis.csv")
)

language_analysis.to_csv(
    os.path.join(SUMMARY_DIR, "language_analysis.csv")
)

artist_type_analysis.to_csv(
    os.path.join(SUMMARY_DIR, "artist_type_analysis.csv")
)

top_artists.to_csv(
    os.path.join(SUMMARY_DIR, "top_10_artists.csv"),
    index=False
)



best_artist = top_artists.iloc[0]["Artist Name"]

best_genre = genre_analysis.index[0]

best_country = country_analysis.index[0]

summary_text = f"""
Spotify Streaming Performance Analysis


Dataset size:
- Total records: {len(df)}
- Total columns: {len(df.columns)}

Overall streaming statistics:
- Average streams: {mean_streams:,.2f} million
- Median streams: {median_streams:,.2f} million
- Maximum streams: {maximum_streams:,.2f} million
- Minimum streams: {minimum_streams:,.2f} million

Key findings:
- Highest streamed artist: {best_artist}
- Highest average-performing genre: {best_genre}
- Highest average-performing country: {best_country}

Streaming split:
- Solo streams: {solo_percentage:.2f}%
- Collaborative streams: {collaborative_percentage:.2f}%

This analysis explores artist performance, genre trends,
country-level performance, streaming behavior and
relationships between different streaming metrics.
"""

with open(
    os.path.join(SUMMARY_DIR, "project_summary.txt"),
    "w",
    encoding="utf-8"
) as file:
    file.write(summary_text)

print("\n" + "=" * 60)
print("PROJECT COMPLETED SUCCESSFULLY")
print("=" * 60)

print(f"\nCharts saved in : {CHART_DIR}")
print(f"Tables saved in : {SUMMARY_DIR}")

print("\nGenerated charts:")

for file_name in os.listdir(CHART_DIR):
    print(" -", file_name)

print("\nSpotify analysis is complete.")
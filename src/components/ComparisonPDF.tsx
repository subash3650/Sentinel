import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import type { SentimentCounts } from '../types';

const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#ffffff',
    padding: 30,
  },
  section: {
    margin: 10,
    padding: 10,
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    marginBottom: 10,
  },
  text: {
    fontSize: 12,
    marginBottom: 5,
  },
  chart: {
    width: '100%',
    height: 300,
    marginVertical: 20,
  },
  comparisonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 20,
  },
  videoStats: {
    width: '48%',
    padding: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 5,
  }
});

interface Props {
  url1: string;
  url2: string;
  video1Counts: SentimentCounts;
  video2Counts: SentimentCounts;
  chartImages: {
    comparisonPieChart: string;
    comparisonBarChart: string;
  } | null;
}

export const ComparisonPDF: React.FC<Props> = ({
  url1,
  url2,
  video1Counts,
  video2Counts,
  chartImages,
}) => {
  const calculatePercentage = (counts: SentimentCounts) => {
    const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
    const positive = (counts.positive / total) * 100;
    const negative = (counts.negative / total) * 100;
    return { positive: positive.toFixed(1), negative: negative.toFixed(1) };
  };

  const video1Percentages = calculatePercentage(video1Counts);
  const video2Percentages = calculatePercentage(video2Counts);

  if (!chartImages) {
    return (
      <Document>
        <Page size="A4" style={styles.page}>
          <View style={styles.section}>
            <Text style={styles.title}>Loading charts...</Text>
          </View>
        </Page>
      </Document>
    );
  }

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.title}>Video Comparison Analysis Report</Text>
          
          <Text style={styles.subtitle}>Video URLs</Text>
          <Text style={styles.text}>Video 1: {url1}</Text>
          <Text style={styles.text}>Video 2: {url2}</Text>

          <View style={styles.comparisonContainer}>
            <View style={styles.videoStats}>
              <Text style={styles.subtitle}>Video 1 Statistics</Text>
              <Text style={styles.text}>Positive Comments: {video1Counts.positive}</Text>
              <Text style={styles.text}>Negative Comments: {video1Counts.negative}</Text>
              <Text style={styles.text}>Neutral Comments: {video1Counts.neutral}</Text>
              <Text style={styles.text}>Questions: {video1Counts.questions}</Text>
              <Text style={styles.text}>Attention Required: {video1Counts.attention}</Text>
              <Text style={styles.text}>Positive Percentage: {video1Percentages.positive}%</Text>
              <Text style={styles.text}>Negative Percentage: {video1Percentages.negative}%</Text>
            </View>
            
            <View style={styles.videoStats}>
              <Text style={styles.subtitle}>Video 2 Statistics</Text>
              <Text style={styles.text}>Positive Comments: {video2Counts.positive}</Text>
              <Text style={styles.text}>Negative Comments: {video2Counts.negative}</Text>
              <Text style={styles.text}>Neutral Comments: {video2Counts.neutral}</Text>
              <Text style={styles.text}>Questions: {video2Counts.questions}</Text>
              <Text style={styles.text}>Attention Required: {video2Counts.attention}</Text>
              <Text style={styles.text}>Positive Percentage: {video2Percentages.positive}%</Text>
              <Text style={styles.text}>Negative Percentage: {video2Percentages.negative}%</Text>
            </View>
          </View>

          <Text style={styles.subtitle}>Sentiment Distribution</Text>
          <Image src={chartImages.comparisonBarChart} style={styles.chart} />

          <Text style={styles.subtitle}>Positive vs Negative Comparison</Text>
          <Image src={chartImages.comparisonPieChart} style={styles.chart} />

          <Text style={styles.text}>
            Generated on: {new Date().toLocaleString()}
          </Text>
        </View>
      </Page>
    </Document>
  );
};
import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';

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
  thumbnail: {
    width: 200,
    height: 150,
    alignSelf: 'center',
    marginBottom: 20,
    objectFit: 'cover',
  },
  chart: {
    width: '100%',
    height: 300,
    marginVertical: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    flexWrap: 'wrap',
  },
  statBox: {
    padding: 10,
    marginBottom: 10,
    borderRadius: 5,
    width: '48%',
  },
});

interface Props {
  url: string;
  thumbnail: string;
  videoInfo: {
    publishedAt: string;
    totalComments: number;
  };
  sentimentCounts: {
    positive: number;
    negative: number;
    neutral: number;
    questions: number;
    attention: number;
  };
  comments: Array<{
    timestamp: string;
    sentiment: string;
  }>;
  chartImages: {
    pieChart: string;
    barChart: string;
  };
}

export const AnalysisPDF: React.FC<Props> = ({
  url,
  thumbnail,
  videoInfo,
  sentimentCounts,
  chartImages,
}) => {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.title}>YouTube Comment Analysis Report</Text>
          
          <Image
            src={thumbnail}
            style={styles.thumbnail}
          />

          <Text style={styles.subtitle}>Video Information</Text>
          <Text style={styles.text}>URL: {url}</Text>
          <Text style={styles.text}>
            Published: {new Date(videoInfo.publishedAt).toLocaleDateString()}
          </Text>
          <Text style={styles.text}>
            Total Comments: {videoInfo.totalComments.toLocaleString()}
          </Text>

          <Text style={styles.subtitle}>Sentiment Distribution</Text>
          <Image src={chartImages.pieChart} style={styles.chart} />

          <Text style={styles.subtitle}>Comments by Date</Text>
          <Image src={chartImages.barChart} style={styles.chart} />

          <Text style={styles.subtitle}>Sentiment Analysis Results</Text>
          <View style={styles.statsContainer}>
            <View style={[styles.statBox, { backgroundColor: '#E8F5E9' }]}>
              <Text style={styles.text}>Positive Comments</Text>
              <Text style={styles.text}>{sentimentCounts.positive}</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: '#FFEBEE' }]}>
              <Text style={styles.text}>Negative Comments</Text>
              <Text style={styles.text}>{sentimentCounts.negative}</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: '#FFF8E1' }]}>
              <Text style={styles.text}>Neutral Comments</Text>
              <Text style={styles.text}>{sentimentCounts.neutral}</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: '#F3E5F5' }]}>
              <Text style={styles.text}>Questions</Text>
              <Text style={styles.text}>{sentimentCounts.questions}</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: '#FFF3E0' }]}>
              <Text style={styles.text}>Attention Required</Text>
              <Text style={styles.text}>{sentimentCounts.attention}</Text>
            </View>
          </View>

          <Text style={styles.text}>
            Generated on: {new Date().toLocaleString()}
          </Text>
        </View>
      </Page>
    </Document>
  );
};
import React, { useState, useEffect, useCallback, KeyboardEvent } from 'react';
import { YoutubeIcon, Search, Download, History, X, Share2, ArrowRight, ArrowLeft } from 'lucide-react';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { extractVideoId, fetchVideoDetails, fetchComments } from '../utils/youtube';
import { analyzeSentiment } from '../utils/sentiment';
import { SentimentCharts } from './SentimentCharts';
import { ComparisonCharts } from './ComparisonCharts';
import { AnalysisPDF } from './AnalysisPDF';
import { ComparisonPDF } from './ComparisonPDF';
import type { Comment, SentimentCounts, AnalysisHistory } from '../types';

interface Props {
  onBack: () => void;
}

function SentimentAnalysis({ onBack }: Props) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [thumbnail, setThumbnail] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);
  const [filteredComments, setFilteredComments] = useState<Comment[]>([]);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [analysisHistory, setAnalysisHistory] = useState<AnalysisHistory[]>([]);
  const [videoInfo, setVideoInfo] = useState<{
    publishedAt: string;
    totalComments: number;
  } | null>(null);
  const [chartImages, setChartImages] = useState<{
    pieChart: string;
    barChart: string;
  } | null>(null);
  const [comparisonChartImages, setComparisonChartImages] = useState<{
    comparisonPieChart: string;
    comparisonBarChart: string;
  } | null>(null);
  const [shareMessage, setShareMessage] = useState('');
  
  // State for comparison feature
  const [showCompare, setShowCompare] = useState(false);
  const [compareUrls, setCompareUrls] = useState({ url1: '', url2: '' });
  const [compareResults, setCompareResults] = useState<{
    video1: { 
      sentimentCounts: SentimentCounts; 
      totalComments: number;
      thumbnail: string;
      publishedAt: string;
    } | null;
    video2: { 
      sentimentCounts: SentimentCounts; 
      totalComments: number;
      thumbnail: string;
      publishedAt: string;
    } | null;
  }>({ video1: null, video2: null });
  const [compareLoading, setCompareLoading] = useState(false);

  const sentimentCounts: SentimentCounts = {
    positive: comments.filter(c => c.sentiment === 'positive').length,
    negative: comments.filter(c => c.sentiment === 'negative').length,
    neutral: comments.filter(c => c.sentiment === 'neutral').length,
    questions: comments.filter(c => c.sentiment === 'questions').length,
    attention: comments.filter(c => c.sentiment === 'attention').length
  };

  useEffect(() => {
    const savedHistory = localStorage.getItem('analysisHistory');
    if (savedHistory) {
      setAnalysisHistory(JSON.parse(savedHistory));
    }
  }, []);

  useEffect(() => {
    setFilteredComments(
      selectedCategory 
        ? comments.filter(comment => comment.sentiment === selectedCategory)
        : comments
    );
  }, [selectedCategory, comments]);

  const handleShare = async () => {
    try {
      const shareData = {
        title: 'Tamil Comment Sentiment Analysis',
        text: `Check out this YouTube comment analysis for: ${url}`,
        url: window.location.href
      };

      if (navigator.share && navigator.canShare(shareData)) {
        await navigator.share(shareData);
        setShareMessage('Shared successfully!');
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setShareMessage('Link copied to clipboard!');
      }
      
      setTimeout(() => setShareMessage(''), 3000);
    } catch (err) {
      console.error('Error sharing:', err);
      setShareMessage('Failed to share. Please try again.');
      setTimeout(() => setShareMessage(''), 3000);
    }
  };

  const calculatePercentage = (counts: SentimentCounts) => {
    const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
    const positive = (counts.positive / total) * 100;
    const negative = (counts.negative / total) * 100;
    return { positive: positive.toFixed(1), negative: negative.toFixed(1) };
  };

  const analyzeVideo = async (videoUrl: string) => {
    const videoId = extractVideoId(videoUrl);
    if (!videoId) {
      throw new Error('Invalid YouTube URL');
    }

    const details = await fetchVideoDetails(videoId);
    const rawComments = await fetchComments(videoId);
    
    const analyzedComments = [];
    for (const comment of rawComments) {
      const sentiment = await analyzeSentiment(comment.text);
      analyzedComments.push({
        ...comment,
        sentiment,
      });
    }

    const counts: SentimentCounts = {
      positive: analyzedComments.filter(c => c.sentiment === 'positive').length,
      negative: analyzedComments.filter(c => c.sentiment === 'negative').length,
      neutral: analyzedComments.filter(c => c.sentiment === 'neutral').length,
      questions: analyzedComments.filter(c => c.sentiment === 'questions').length,
      attention: analyzedComments.filter(c => c.sentiment === 'attention').length
    };

    return {
      sentimentCounts: counts,
      totalComments: parseInt(details.statistics.commentCount, 10),
      thumbnail: details.thumbnails.medium.url,
      publishedAt: details.publishedAt
    };
  };

  const handleCompare = async () => {
    if (!compareUrls.url1 || !compareUrls.url2) {
      setError('Please enter both YouTube URLs');
      return;
    }

    try {
      setCompareLoading(true);
      setError('');
      setComparisonChartImages(null);

      const [video1Results, video2Results] = await Promise.all([
        analyzeVideo(compareUrls.url1),
        analyzeVideo(compareUrls.url2)
      ]);

      setCompareResults({
        video1: video1Results,
        video2: video2Results
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during comparison');
    } finally {
      setCompareLoading(false);
    }
  };

  const handleAnalyze = useCallback(async () => {
    if (!url.trim()) {
      setError('Please enter a YouTube URL');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSelectedCategory(null);
      setChartImages(null);
      
      const videoId = extractVideoId(url);
      if (!videoId) {
        throw new Error('Invalid YouTube URL');
      }

      const details = await fetchVideoDetails(videoId);
      setThumbnail(details.thumbnails.medium.url);
      setVideoInfo({
        publishedAt: details.publishedAt,
        totalComments: parseInt(details.statistics.commentCount, 10)
      });

      const rawComments = await fetchComments(videoId);
      
      const analyzedComments = [];
      for (const comment of rawComments) {
        const sentiment = await analyzeSentiment(comment.text);
        analyzedComments.push({
          ...comment,
          sentiment,
        });
      }

      setComments(analyzedComments);

      const newHistoryEntry: AnalysisHistory = {
        id: videoId,
        url,
        timestamp: new Date().toISOString(),
        thumbnail: details.thumbnails.medium.url,
        publishedAt: details.publishedAt,
        totalComments: parseInt(details.statistics.commentCount, 10),
        sentimentCounts: {
          positive: analyzedComments.filter(c => c.sentiment === 'positive').length,
          negative: analyzedComments.filter(c => c.sentiment === 'negative').length,
          neutral: analyzedComments.filter(c => c.sentiment === 'neutral').length,
          questions: analyzedComments.filter(c => c.sentiment === 'questions').length,
          attention: analyzedComments.filter(c => c.sentiment === 'attention').length
        }
      };

      const updatedHistory = [newHistoryEntry, ...analysisHistory.filter(h => h.id !== videoId)].slice(0, 10);
      setAnalysisHistory(updatedHistory);
      localStorage.setItem('analysisHistory', JSON.stringify(updatedHistory));

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [url, analysisHistory]);

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !loading) {
      handleAnalyze();
    }
  };

  const loadHistoryEntry = async (entry: AnalysisHistory) => {
    setUrl(entry.url);
    setShowHistory(false);
    await handleAnalyze();
  };

  const calculateSentimentScore = (counts: SentimentCounts) => {
    const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
    return ((counts.positive * 2 + counts.neutral - counts.negative) / total).toFixed(2);
  };

  const handleModeSwitch = (mode: 'single' | 'compare') => {
    if (mode === 'compare') {
      setShowCompare(true);
      // Reset single analysis states
      setUrl('');
      setThumbnail('');
      setComments([]);
      setFilteredComments([]);
      setVideoInfo(null);
      setChartImages(null);
      setSelectedCategory(null);
    } else {
      setShowCompare(false);
      // Reset comparison states
      setCompareUrls({ url1: '', url2: '' });
      setCompareResults({ video1: null, video2: null });
      setComparisonChartImages(null);
    }
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-purple-50 to-blue-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={onBack}
          className="mb-8 px-6 py-3 bg-gray-800 text-white rounded-xl hover:bg-gray-700 transition-all flex items-center gap-2 shadow-md hover:shadow-lg transform hover:-translate-y-1"
        >
          <ArrowLeft size={20} />
          Back to Platforms
        </button>

        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-5xl font-bold text-gray-800 mb-4 flex items-center justify-center">
            <YoutubeIcon className="mr-3 text-red-600 h-12 w-12 animate-pulse" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-red-600 via-purple-600 to-blue-600 animate-gradient">
              Tamil Comment Sentiment Analysis
            </span>
          </h1>
          <p className="text-xl text-gray-600 animate-fade-in-up">
            Analyze sentiments in Tamil, Tanglish, and English YouTube comments
          </p>
        </div>

        <div className="flex gap-4 mb-8 justify-center">
          <button
            onClick={() => handleModeSwitch('single')}
            className={`px-8 py-4 rounded-xl transition-all duration-300 flex items-center gap-2 ${
              !showCompare 
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg transform -translate-y-1' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <Search size={20} />
            Single Analysis
          </button>
          <button
            onClick={() => handleModeSwitch('compare')}
            className={`px-8 py-4 rounded-xl transition-all duration-300 flex items-center gap-2 ${
              showCompare 
                ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg transform -translate-y-1' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <ArrowRight size={20} />
            Compare Videos
          </button>
        </div>

        {showCompare ? (
          <div className="bg-white/80 backdrop-blur-lg rounded-xl shadow-lg p-8 mb-8 animate-fade-in">
            <h2 className="text-2xl font-bold mb-6 text-center">Compare Two Videos</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">First Video URL</label>
                <input
                  type="text"
                  value={compareUrls.url1}
                  onChange={(e) => setCompareUrls(prev => ({ ...prev, url1: e.target.value }))}
                  placeholder="Enter first YouTube URL"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Second Video URL</label>
                <input
                  type="text"
                  value={compareUrls.url2}
                  onChange={(e) => setCompareUrls(prev => ({ ...prev, url2: e.target.value }))}
                  placeholder="Enter second YouTube URL"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                />
              </div>
            </div>
            <button
              onClick={handleCompare}
              disabled={compareLoading}
              className="mt-6 w-full px-8 py-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl hover:from-purple-600 hover:to-purple-700 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg transform hover:-translate-y-1"
            >
              {compareLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Comparing...
                </div>
              ) : (
                <>
                  <ArrowRight className="mr-2" size={20} />
                  Compare Videos
                </>
              )}
            </button>

            {error && (
              <div className="mt-4 p-4 bg-red-50 border-l-4 border-red-500 rounded-md animate-fade-in">
                <p className="text-red-700">{error}</p>
              </div>
            )}

            {compareResults.video1 && compareResults.video2 && (
              <div className="mt-8 space-y-8 animate-fade-in">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-gray-50 rounded-xl p-6 shadow-md">
                    <h3 className="text-xl font-bold mb-4">Video 1</h3>
                    <img
                      src={compareResults.video1.thumbnail}
                      alt="Video 1 thumbnail"
                      className="w-full rounded-lg shadow-md mb-4 transform transition-all duration-300 hover:scale-105"
                    />
                    <p className="text-gray-600 mb-2">
                      Published: {new Date(compareResults.video1.publishedAt).toLocaleDateString()}
                    </p>
                    <p className="text-gray-600 mb-4">
                      Total Comments: {compareResults.video1.totalComments.toLocaleString()}
                    </p>
                    <div className="space-y-2">
                      <p>Positive Comments: {compareResults.video1.sentimentCounts.positive}</p>
                      <p>Negative Comments: {compareResults.video1.sentimentCounts.negative}</p>
                      <p>Neutral Comments: {compareResults.video1.sentimentCounts.neutral}</p>
                      <p>Questions: {compareResults.video1.sentimentCounts.questions}</p>
                      <p>Attention Required: {compareResults.video1.sentimentCounts.attention}</p>
                      <p className="font-bold mt-4">
                        Sentiment Score: {calculateSentimentScore(compareResults.video1.sentimentCounts)}
                      </p>
                      <p className="text-green-600">
                        Positive: {calculatePercentage(compareResults.video1.sentimentCounts).positive}%
                      </p>
                      <p className="text-red-600">
                        Negative: {calculatePercentage(compareResults.video1.sentimentCounts).negative}%
                      </p>
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-6 shadow-md">
                    <h3 className="text-xl font-bold mb-4">Video 2</h3>
                    <img
                      src={compareResults.video2.thumbnail}
                      alt="Video 2 thumbnail"
                      className="w-full rounded-lg shadow-md mb-4 transform transition-all duration-300 hover:scale-105"
                    />
                    <p className="text-gray-600 mb-2">
                      Published: {new Date(compareResults.video2.publishedAt).toLocaleDateString()}
                    </p>
                    <p className="text-gray-600 mb-4">
                      Total Comments: {compareResults.video2.totalComments.toLocaleString()}
                    </p>
                    <div className="space-y-2">
                      <p>Positive Comments: {compareResults.video2.sentimentCounts.positive}</p>
                      <p>Negative Comments: {compareResults.video2.sentimentCounts.negative}</p>
                      <p>Neutral Comments: {compareResults.video2.sentimentCounts.neutral}</p>
                      <p>Questions: {compareResults.video2.sentimentCounts.questions}</p>
                      <p>Attention Required: {compareResults.video2.sentimentCounts.attention}</p>
                      <p className="font-bold mt-4">
                        Sentiment Score: {calculateSentimentScore(compareResults.video2.sentimentCounts)}
                      </p>
                      <p className="text-green-600">
                        Positive: {calculatePercentage(compareResults.video2.sentimentCounts).positive}%
                      </p>
                      <p className="text-red-600">
                        Negative: {calculatePercentage(compareResults.video2.sentimentCounts).negative}%
                      </p>
                    </div>
                  </div>
                </div>

                <ComparisonCharts
                  video1Counts={compareResults.video1.sentimentCounts}
                  video2Counts={compareResults.video2.sentimentCounts}
                  onChartsRendered={setComparisonChartImages}
                />

                <div className="p-6 bg-blue-50 rounded-xl shadow-md">
                  <h4 className="text-xl font-bold mb-4">Analysis Summary</h4>
                  <p className="text-lg">
                    {calculateSentimentScore(compareResults.video1.sentimentCounts) > calculateSentimentScore(compareResults.video2.sentimentCounts)
                      ? "Video 1 has more positive sentiment overall"
                      : calculateSentimentScore(compareResults.video1.sentimentCounts) < calculateSentimentScore(compareResults.video2.sentimentCounts)
                      ? "Video 2 has more positive sentiment overall"
                      : "Both videos have similar sentiment scores"}
                  </p>
                </div>

                {comparisonChartImages && (
                  <div className="flex justify-center">
                    <PDFDownloadLink
                      document={
                        <ComparisonPDF
                          url1={compareUrls.url1}
                          url2={compareUrls.url2}
                          video1Counts={compareResults.video1.sentimentCounts}
                          video2Counts={compareResults.video2.sentimentCounts}
                          chartImages={comparisonChartImages}
                        />
                      }
                      fileName="video-comparison-report.pdf"
                      className="px-8 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all flex items-center shadow-md hover:shadow-lg transform hover:-translate-y-1"
                    >
                      {({ loading }) => (
                        <>
                          <Download className="mr-2" size={20} />
                          {loading ? 'Generating Comparison PDF...' : 'Download Comparison Report'}
                        </>
                      )}
                    </PDFDownloadLink>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white/80 backdrop-blur-lg rounded-xl shadow-lg p-8 mb-8 transform transition-all duration-300 hover:shadow-2xl hover:scale-[1.02]">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter YouTube video URL"
                  className="w-full px-6 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-lg placeholder-gray-400"
                />
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                  Press Enter ↵
                </div>
              </div>
              <div className="flex gap-3 flex-wrap md:flex-nowrap">
                <button
                  onClick={handleAnalyze}
                  disabled={loading}
                  className="px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all flex items-center disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg transform hover:-translate-y-1"
                >
                  {loading ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Analyzing...
                    </div>
                  ) : (
                    <>
                      <Search className="mr-2" size={20} />
                      Analyze
                    </>
                  )}
                </button>
                {comments.length > 0 && videoInfo && chartImages && (
                  <>
                    <PDFDownloadLink
                      document={
                        <AnalysisPDF
                          url={url}
                          thumbnail={thumbnail}
                          videoInfo={videoInfo}
                          sentimentCounts={sentimentCounts}
                          comments={comments}
                          chartImages={chartImages}
                        />
                      }
                      fileName="sentiment-analysis-report.pdf"
                      className="px-8 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all flex items-center shadow-md hover:shadow-lg transform hover:-translate-y-1"
                    >
                      {({ loading }) => (
                        <>
                          <Download className="mr-2" size={20} />
                          {loading ? 'Generating PDF...' : 'Download PDF'}
                        </>
                      )}
                    </PDFDownloadLink>
                    <button
                      onClick={handleShare}
                      className="px-8 py-4 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-xl hover:from-indigo-600 hover:to-indigo-700 transition-all flex items-center shadow-md hover:shadow-lg transform hover:-translate-y-1"
                    >
                      <Share2 className="mr-2" size={20} />
                      Share
                    </button>
                    <button
                      onClick={() => setShowHistory(!showHistory)}
                      className="px-8 py-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl hover:from-purple-600 hover:to-purple-700 transition-all flex items-center shadow-md hover:shadow-lg transform hover:-translate-y-1"
                    >
                      <History className="mr-2" size={20} />
                      History
                    </button>
                  </>
                )}
              </div>
            </div>
            {error && (
              <div className="mt-4 p-4 bg-red-50 border-l-4 border-red-500 rounded-md animate-fade-in">
                <p className="text-red-700">{error}</p>
              </div>
            )}
            {shareMessage && (
              <div className="mt-4 p-4 bg-green-50 border-l-4 border-green-500 rounded-md animate-fade-in">
                <p className="text-green-700">{shareMessage}</p>
              </div>
            )}
          </div>
        )}

        {showHistory && (
          <div className="bg-white/80 backdrop-blur-lg rounded-xl shadow-lg p-8 mb-8 transform transition-all duration-300 hover:shadow-2xl animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold text-gray-800">Analysis History</h2>
              <button
                onClick={() => setShowHistory(false)}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <div className="grid gap-6">
              {analysisHistory.map((entry) => (
                <div
                  key={entry.id}
                  className="border border-gray-100 rounded-xl p-6 hover:bg-gray-50 cursor-pointer transition-all duration-300 hover:shadow-md transform hover:-translate-y-1"
                  onClick={() => loadHistoryEntry(entry)}
                >
                  <div className="flex items-center gap-6">
                    <img
                      src={entry.thumbnail}
                      alt="Video thumbnail"
                      className="w-48 h-32 object-cover rounded-lg shadow-md"
                    />
                    <div className="flex-1">
                      <p className="text-blue-600 hover:text-blue-800 mb-2 font-medium">
                        {entry.url}
                      </p>
                      <p className="text-gray-600 mb-1">
                        Analyzed: {new Date(entry.timestamp).toLocaleString()}
                      </p>
                      <p className="text-gray-600 mb-1">
                        Published: {new Date(entry.publishedAt).toLocaleDateString()}
                      </p>
                      <p className="text-gray-600 mb-3">
                        Total comments: {entry.totalComments.toLocaleString()}
                      </p>
                      <div className="flex flex-wrap gap-3">
                        {Object.entries(entry.sentimentCounts).map(([key, value]) => (
                          <span
                            key={key}
                            className="px-3 py-1 rounded-full text-sm font-medium transform transition-all duration-300 hover:scale-110"
                            style={{
                              backgroundColor:
                                key === 'positive'
                                  ? 'rgba(75, 192, 192, 0.2)'
                                  : key === 'negative'
                                  ? 'rgba(255, 99, 132, 0.2)'
                                  : key === 'questions'
                                  ? 'rgba(153, 102, 255, 0.2)'
                                  : key === 'attention'
                                  ? 'rgba(255, 159, 64, 0.2)'
                                  : 'rgba(255, 206, 86, 0.2)',
                              color:
                                key === 'positive'
                                  ? 'rgb(21, 128, 61)'
                                  : key === 'negative'
                                  ? 'rgb(185, 28, 28)'
                                  : key === 'questions'
                                  ? 'rgb(107, 33, 168)'
                                  : key === 'attention'
                                  ? 'rgb(194, 65, 12)'
                                  : 'rgb(161, 98, 7)',
                            }}
                          >
                            {key}: {value}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {thumbnail && videoInfo && (
          <div className="bg-white/80 backdrop-blur-lg rounded-xl shadow-lg p-8 mb-8 transform transition-all duration-300 hover:shadow-2xl animate-fade-in">
            <div className="max-w-2xl mx-auto">
              <img 
                src={thumbnail} 
                alt="Video thumbnail" 
                className="w-full rounded-xl shadow-md mb-6 transform transition-all duration-300 hover:scale-105"
              />
            </div>
            <div className="flex justify-between items-center text-gray-600">
              <p className="text-lg">Published: {new Date(videoInfo.publishedAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}</p>
              <p className="text-lg">Total Comments: {videoInfo.totalComments.toLocaleString()}</p>
            </div>
          </div>
        )}

        {comments.length > 0 && (
          <>
            <div className="bg-white/80 backdrop-blur-lg rounded-xl shadow-lg p-8 mb-8 transform transition-all duration-300 hover:shadow-2xl animate-fade-in">
              <h2 className="text-3xl font-bold text-gray-800 mb-8">Sentiment Analysis Results</h2>
              <SentimentCharts 
                sentimentCounts={sentimentCounts} 
                comments={comments}
                onChartsRendered={setChartImages}
              />
              
              <div className="mt-12 grid grid-cols-2 md:grid-cols-6 gap-6">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className={`p-6 rounded-xl transition-all duration-300 transform hover:scale-105 ${
                    selectedCategory === null
                      ? 'bg-blue-50 ring-2 ring-blue-500 shadow-lg'
                      : 'bg-gray-50 hover:bg-gray-100 hover:shadow-md'
                  }`}
                >
                  <h3 className="text-lg font-medium mb-2">Analyzed Comments</h3>
                  <p className="text-4xl font-bold text-blue-600">{comments.length}</p>
                </button>
                <button
                  onClick={() => setSelectedCategory('positive')}
                  className={`p-6 rounded-xl transition-all duration-300 transform hover:scale-105 ${
                    selectedCategory === 'positive'
                      ? 'bg-green-50 ring-2 ring-green-500 shadow-lg'
                      : 'hover:bg-green-50 hover:shadow-md'
                  }`}
                >
                  <h3 className="text-lg font-medium text-green-700 mb-2">Positive</h3>
                  <p className="text-4xl font-bold text-green-600">{sentimentCounts.positive}</p>
                </button>
                <button
                  onClick={() => setSelectedCategory('negative')}
                  className={`p-6 rounded-xl transition-all duration-300 transform hover:scale-105 ${
                    selectedCategory === 'negative'
                      ? 'bg-red-50 ring-2 ring-red-500 shadow-lg'
                      : 'hover:bg-red-50 hover:shadow-md'
                  }`}
                >
                  <h3 className="text-lg font-medium text-red-700 mb-2">Negative</h3>
                  <p className="text-4xl font-bold text-red-600">{sentimentCounts.negative}</p>
                </button>
                <button
                  onClick={() => setSelectedCategory('neutral')}
                  className={`p-6 rounded-xl transition-all duration-300 transform hover:scale-105 ${
                    selectedCategory === 'neutral'
                      ? 'bg-yellow-50 ring-2 ring-yellow-500 shadow-lg'
                      : 'hover:bg-yellow-50 hover:shadow-md'
                  }`}
                >
                  <h3 className="text-lg font-medium text-yellow-700 mb-2">Neutral</h3>
                  <p className="text-4xl font-bold text-yellow-600">{sentimentCounts.neutral}</p>
                </button>
                <button
                  onClick={() => setSelectedCategory('questions')}
                  className={`p-6 rounded-xl transition-all duration-300 transform hover:scale-105 ${
                    selectedCategory === 'questions'
                      ? 'bg-purple-50 ring-2 ring-purple-500 shadow-lg'
                      : 'hover:bg-purple-50 hover:shadow-md'
                  }`}
                >
                  <h3 className="text-lg font-medium text-purple-700 mb-2">Questions</h3>
                  <p className="text-4xl font-bold text-purple-600">{sentimentCounts.questions}</p>
                </button>
                <button
                  onClick={() => setSelectedCategory('attention')}
                  className={`p-6 rounded-xl transition-all duration-300 transform hover:scale-105 ${
                    selectedCategory === 'attention'
                      ? 'bg-orange-50 ring-2 ring-orange-500 shadow-lg'
                      : 'hover:bg-orange-50 hover:shadow-md'
                  }`}
                >
                  <h3 className="text-lg font-medium text-orange-700 mb-2">Attention</h3>
                  <p className="text-4xl font-bold text-orange-600">{sentimentCounts.attention}</p>
                </button>
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-lg rounded-xl shadow-lg p-8 animate-fade-in">
              <h2 className="text-3xl font-bold text-gray-800 mb-8">
                {selectedCategory 
                  ? `${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Comments`
                  : 'All Comments'}
              </h2>
              <div className="space-y-6">
                {filteredComments.map((comment) => (
                  <div
                    key={comment.id}
                    className="border-l-4 p-6 bg-gray-50 rounded-xl transition-all duration-300 hover:shadow-md transform hover:-translate-y-1"
                    style={{
                      borderColor:
                        comment.sentiment === 'positive'
                          ? '#10B981'
                          : comment.sentiment === 'negative'
                          ? '#EF4444'
                          : comment.sentiment === 'questions'
                          ? '#9333EA'
                          : comment.sentiment === 'attention'
                          ? '#F97316'
                          : '#F59E0B',
                    }}
                  >
                    <p className="text-gray-800 text-lg mb-3">{comment.text}</p>
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>{new Date(comment.timestamp).toLocaleString()}</span>
                      <span className="capitalize px-3 py-1 rounded-full text-sm font-medium transform transition-all duration-300 hover:scale-110"
                        style={{
                          backgroundColor:
                            comment.sentiment === 'positive'
                              ? 'rgba(75, 192, 192, 0.2)'
                              : comment.sentiment === 'negative'
                              ? 'rgba(255, 99, 132, 0.2)'
                              : comment.sentiment === 'questions'
                              ? 'rgba(153, 102, 255, 0.2)'
                              : comment.sentiment === 'attention'
                              ? 'rgba(255, 159, 64, 0.2)'
                              : 'rgba(255, 206, 86, 0.2)',
                          color:
                            comment.sentiment === 'positive'
                              ? 'rgb(21, 128, 61)'
                              : comment.sentiment === 'negative'
                              ? 'rgb(185, 28, 28)'
                              : comment.sentiment === 'questions'
                              ? 'rgb(107, 33, 168)'
                              : comment.sentiment === 'attention'
                              ? 'rgb(194, 65, 12)'
                              : 'rgb(161, 98, 7)',
                        }}
                      >
                        {comment.sentiment}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default SentimentAnalysis;
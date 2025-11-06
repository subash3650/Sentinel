import React, { useState, useRef, useEffect } from 'react';
import { Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  TimeScale
} from 'chart.js';
import type { Comment, SentimentCounts } from '../types';

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  TimeScale
);

interface Props {
  sentimentCounts: SentimentCounts;
  comments: Comment[];
  onChartsRendered?: (chartImages: { pieChart: string; barChart: string }) => void;
}

export const SentimentCharts: React.FC<Props> = ({ sentimentCounts, comments, onChartsRendered }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const pieChartRef = useRef<any>(null);
  const barChartRef = useRef<any>(null);

  // Group comments by date and sentiment
  const commentsByDate = comments.reduce((acc, comment) => {
    const date = new Date(comment.timestamp).toLocaleDateString('en-GB'); // dd/mm/yyyy format
    if (!acc[date]) {
      acc[date] = { positive: 0, negative: 0, neutral: 0, questions: 0, attention: 0 };
    }
    acc[date][comment.sentiment]++;
    return acc;
  }, {} as Record<string, Record<string, number>>);

  // Sort dates in ascending order
  const dates = Object.keys(commentsByDate).sort((a, b) => {
    const [aDay, aMonth, aYear] = a.split('/').map(Number);
    const [bDay, bMonth, bYear] = b.split('/').map(Number);
    return new Date(aYear, aMonth - 1, aDay).getTime() - new Date(bYear, bMonth - 1, bDay).getTime();
  });

  // Filter dates based on date range
  const filteredDates = dates.filter(date => {
    if (!startDate && !endDate) return true;
    
    const [day, month, year] = date.split('/').map(Number);
    const currentDate = new Date(year, month - 1, day);
    
    const start = startDate ? new Date(startDate) : new Date(0);
    const end = endDate ? new Date(endDate) : new Date(8640000000000000);
    
    return currentDate >= start && currentDate <= end;
  });

  const barData = {
    labels: filteredDates,
    datasets: [
      {
        label: 'Positive',
        data: filteredDates.map(date => commentsByDate[date].positive),
        backgroundColor: 'rgba(75, 192, 192, 0.8)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
      },
      {
        label: 'Negative',
        data: filteredDates.map(date => commentsByDate[date].negative),
        backgroundColor: 'rgba(255, 99, 132, 0.8)',
        borderColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 1,
      },
      {
        label: 'Neutral',
        data: filteredDates.map(date => commentsByDate[date].neutral),
        backgroundColor: 'rgba(255, 206, 86, 0.8)',
        borderColor: 'rgba(255, 206, 86, 1)',
        borderWidth: 1,
      },
      {
        label: 'Questions',
        data: filteredDates.map(date => commentsByDate[date].questions),
        backgroundColor: 'rgba(153, 102, 255, 0.8)',
        borderColor: 'rgba(153, 102, 255, 1)',
        borderWidth: 1,
      },
      {
        label: 'Attention',
        data: filteredDates.map(date => commentsByDate[date].attention),
        backgroundColor: 'rgba(255, 159, 64, 0.8)',
        borderColor: 'rgba(255, 159, 64, 1)',
        borderWidth: 1,
      },
    ],
  };

  const pieData = {
    labels: ['Positive', 'Negative', 'Neutral', 'Questions', 'Attention'],
    datasets: [
      {
        data: [
          sentimentCounts.positive,
          sentimentCounts.negative,
          sentimentCounts.neutral,
          sentimentCounts.questions,
          sentimentCounts.attention
        ],
        backgroundColor: [
          'rgba(75, 192, 192, 0.8)',
          'rgba(255, 99, 132, 0.8)',
          'rgba(255, 206, 86, 0.8)',
          'rgba(153, 102, 255, 0.8)',
          'rgba(255, 159, 64, 0.8)'
        ],
        borderColor: [
          'rgba(75, 192, 192, 1)',
          'rgba(255, 99, 132, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)'
        ],
        borderWidth: 1,
      },
    ],
  };

  const pieOptions = {
    plugins: {
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.raw || 0;
            const total = Object.values(sentimentCounts).reduce((a, b) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      },
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 20,
          font: {
            size: 14
          }
        }
      }
    }
  };

  const barOptions = {
    plugins: {
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const label = context.dataset.label || '';
            return `${label}: ${context.raw} comments`;
          }
        }
      },
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 20,
          font: {
            size: 14
          }
        }
      }
    },
    scales: {
      x: {
        stacked: true,
        title: {
          display: true,
          text: 'Date'
        }
      },
      y: {
        stacked: true,
        beginAtZero: true,
        title: {
          display: true,
          text: 'Number of Comments'
        },
        ticks: {
          stepSize: 1
        }
      }
    },
    animation: {
      duration: 2000,
      easing: 'easeInOutQuart'
    },
    responsive: true,
    maintainAspectRatio: false
  };

  useEffect(() => {
    const getChartImage = (chartRef: any) => {
      return chartRef.current?.canvas?.toDataURL('image/jpeg', 1.0);
    };

    // Wait for charts to render
    setTimeout(() => {
      if (pieChartRef.current && barChartRef.current && onChartsRendered) {
        const pieChartImage = getChartImage(pieChartRef);
        const barChartImage = getChartImage(barChartRef);
        
        if (pieChartImage && barChartImage) {
          onChartsRendered({
            pieChart: pieChartImage,
            barChart: barChartImage
          });
        }
      }
    }, 1000); // Give charts time to render
  }, [comments, sentimentCounts, onChartsRendered]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-semibold mb-4">Sentiment Distribution</h3>
          <div className="h-[300px]">
            <Pie ref={pieChartRef} data={pieData} options={pieOptions} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-semibold mb-4">Comments by Date</h3>
          <div className="flex gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="h-[300px]">
            <Bar ref={barChartRef} data={barData} options={barOptions} />
          </div>
        </div>
      </div>
    </div>
  );
};
import React, { useEffect, useRef } from 'react';
import { Bar, Pie } from 'react-chartjs-2';
import type { SentimentCounts } from '../types';

interface Props {
  video1Counts: SentimentCounts;
  video2Counts: SentimentCounts;
  onChartsRendered?: (chartImages: { comparisonPieChart: string; comparisonBarChart: string }) => void;
}

export const ComparisonCharts: React.FC<Props> = ({ video1Counts, video2Counts, onChartsRendered }) => {
  const barChartRef = useRef<any>(null);
  const pieChartRef = useRef<any>(null);

  useEffect(() => {
    const getChartImage = (chartRef: any) => {
      return chartRef.current?.canvas?.toDataURL('image/jpeg', 1.0);
    };

    const interval = setInterval(() => {
      if (pieChartRef.current && barChartRef.current && onChartsRendered) {
        const pieChartImage = getChartImage(pieChartRef);
        const barChartImage = getChartImage(barChartRef);
        
        if (pieChartImage && barChartImage) {
          onChartsRendered({
            comparisonPieChart: pieChartImage,
            comparisonBarChart: barChartImage
          });
          clearInterval(interval);
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, [video1Counts, video2Counts, onChartsRendered]);

  const barData = {
    labels: ['Positive', 'Negative', 'Neutral', 'Questions', 'Attention'],
    datasets: [
      {
        label: 'Video 1',
        data: [
          video1Counts.positive,
          video1Counts.negative,
          video1Counts.neutral,
          video1Counts.questions,
          video1Counts.attention
        ],
        backgroundColor: 'rgba(75, 192, 192, 0.8)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
      },
      {
        label: 'Video 2',
        data: [
          video2Counts.positive,
          video2Counts.negative,
          video2Counts.neutral,
          video2Counts.questions,
          video2Counts.attention
        ],
        backgroundColor: 'rgba(255, 99, 132, 0.8)',
        borderColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 1,
      }
    ]
  };

  const pieData = {
    labels: ['Video 1 Positive', 'Video 1 Negative', 'Video 2 Positive', 'Video 2 Negative'],
    datasets: [{
      data: [
        video1Counts.positive,
        video1Counts.negative,
        video2Counts.positive,
        video2Counts.negative
      ],
      backgroundColor: [
        'rgba(75, 192, 192, 0.8)',
        'rgba(255, 99, 132, 0.8)',
        'rgba(54, 162, 235, 0.8)',
        'rgba(255, 159, 64, 0.8)'
      ],
      borderColor: [
        'rgba(75, 192, 192, 1)',
        'rgba(255, 99, 132, 1)',
        'rgba(54, 162, 235, 1)',
        'rgba(255, 159, 64, 1)'
      ],
      borderWidth: 1,
    }]
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
      title: {
        display: true,
        text: 'Sentiment Comparison'
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  const pieOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
      title: {
        display: true,
        text: 'Positive vs Negative Distribution'
      }
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h3 className="text-lg font-semibold mb-4">Sentiment Distribution</h3>
        <div className="h-[300px]">
          <Bar ref={barChartRef} data={barData} options={barOptions} />
        </div>
      </div>
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h3 className="text-lg font-semibold mb-4">Positive vs Negative Comparison</h3>
        <div className="h-[300px]">
          <Pie ref={pieChartRef} data={pieData} options={pieOptions} />
        </div>
      </div>
    </div>
  );
};
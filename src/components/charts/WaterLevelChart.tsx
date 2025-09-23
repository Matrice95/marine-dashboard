'use client';

import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
  Filler,
} from 'chart.js';
import annotationPlugin from 'chartjs-plugin-annotation';
import { Line } from 'react-chartjs-2';
import { WaterLevelData } from '@/types/weather';
import { useTranslation } from '@/contexts/TranslationContext';
import { generateDayAlternatingAnnotations } from '@/utils/chartAnnotations';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  annotationPlugin
);

interface WaterLevelChartProps {
  data: WaterLevelData[];
  className?: string;
}

export const WaterLevelChart: React.FC<WaterLevelChartProps> = ({ data, className = '' }) => {
  const { t } = useTranslation();
  
  // État pour éviter l'erreur d'hydratation
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  // Éviter le formatage des dates avant l'hydratation
  if (!isClient) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`} data-chart-component="waterlevel-complete">
        <div className="h-[400px] w-full flex items-center justify-center">
          <div className="text-gray-500">Chargement du graphique...</div>
        </div>
      </div>
    );
  }
  
  const labels = data.map(item => {
    const date = new Date(item.timestamp);
    return date.toLocaleTimeString(t('locale') as string, { 
      hour: '2-digit',
      hour12: false
    }).slice(0, 2);
  });

  const chartData = {
    labels,
    datasets: [
      {
        label: t('chart.waterLevel'),
        data: data.map(item => item.heightAboveLAT),
        borderColor: '#0369a1',
        backgroundColor: 'rgba(3, 105, 161, 0.1)',
        borderWidth: 3,
        pointRadius: 2,
        pointBackgroundColor: '#0369a1',
        fill: 'origin',
        tension: 0.4,
      },
    ],
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      annotation: {
        annotations: generateDayAlternatingAnnotations(data)
      },
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: t('chart.waterLevelTitle'),
      },
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: t('chart.timeHours'),
        },
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: {
          display: true,
          text: t('chart.waterLevelAxis'),
        },
      }
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`} data-chart-component="waterlevel-complete">
      <div className="h-80 mb-6" data-chart-type="water-level">
        <Line data={chartData} options={options} />
      </div>
      
      <div className="border-t pt-4">
        <div className="bg-blue-50 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-blue-800 mb-3">
            🌊 {t('chart.tidalSummaryTitle')}
          </h4>
        </div>
      </div>
    </div>
  );
};

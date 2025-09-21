'use client';

import React from 'react';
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
  
  const labels = data.map(item => {
    const date = new Date(item.timestamp);
    return date.toLocaleTimeString(t('locale') as string, { 
      hour: '2-digit',
      hour12: false
    }).slice(0, 2); // Garder seulement l'heure (00, 06, 12, 18)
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
        labels: {
          usePointStyle: false,
          boxWidth: 40,
          boxHeight: 3,
          font: {
            size: 12,
          }
        }
      },
      title: {
        display: true,
        text: t('chart.waterLevelTitle'),
        font: {
          size: 16,
          weight: 'bold',
        }
      },
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: t('chart.timeHours'),
          font: {
            size: 12,
            weight: 'bold',
          }
        },
        ticks: {
          font: {
            size: 11,
          },
          callback: function(value, index) {
            // Afficher seulement les heures 00, 06, 12, 18 (pas de temps de 6h)
            const label = labels[index];
            if (label) {
              const hour = label.slice(0, 2); // Extraire les 2 premiers caractères (l'heure)
              if (['00', '06', '12', '18'].includes(hour)) {
                return label;
              }
            }
            return '';
          }
        }
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: {
          display: true,
          text: t('chart.waterLevelAxis'),
          font: {
            size: 12,
            weight: 'bold',
          }
        },
      }
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
      <div className="h-80 mb-6">
        <Line data={chartData} options={options} />
      </div>
      
      <div className="border-t pt-4">
        <div className="bg-blue-50 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-blue-800 mb-3">
            🌊 {t('chart.tidalSummaryTitle')}
          </h4>
          <div className="space-y-2 text-xs text-gray-600">
            <div className="bg-white rounded p-2">
              <strong>LAT</strong> - {t('chart.latDescription')}
            </div>
            <div className="bg-white rounded p-2">
              {t('chart.normalCycleDescription')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

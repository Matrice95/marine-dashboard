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
} from 'chart.js';
import annotationPlugin from 'chartjs-plugin-annotation';
import { Line } from 'react-chartjs-2';
import { WindData } from '@/types/weather';
import { WeatherUtils } from '@/utils/weather';
import { ChevronDown } from 'lucide-react';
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
  annotationPlugin
);

interface WindChartProps {
  data: WindData[];
  className?: string;
}

export const WindChart: React.FC<WindChartProps> = ({ data, className = '' }) => {
  const { t } = useTranslation();
  
  // État pour gérer la date du jour côté client
  const [today, setToday] = useState<string>('');
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
    setToday(new Date().toDateString());
  }, []);
  
  // Éviter le formatage des dates avant l'hydratation
  if (!isClient) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`} data-chart-component="wind-complete">
        <div className="h-[500px] w-full flex items-center justify-center">
          <div className="text-gray-500">{t('chart.loadingChart')}</div>
        </div>
      </div>
    );
  }
  
  // Préparation des données pour Chart.js
  const labels = data.map(item => {
    const date = new Date(item.timestamp);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    return `${day}/${month} ${hour}h`;
  });

  const chartData = {
    labels,
    datasets: [
      {
        label: t('chart.windMean10m'),
        data: data.map(item => WeatherUtils.msToKnots(item.windSpeed10m)),
        borderColor: '#000000',
        backgroundColor: '#000000',
        borderWidth: 2,
        pointRadius: 3,
        yAxisID: 'y-kt',
      },
      {
        label: t('chart.windGust10m'),
        data: data.map(item => WeatherUtils.msToKnots(item.windGust10m)),
        borderColor: '#404040',
        backgroundColor: '#404040',
        borderWidth: 2,
        borderDash: [5, 5],
        pointRadius: 3,
        yAxisID: 'y-kt',
      },
      {
        label: t('chart.windMean50m'),
        data: data.map(item => WeatherUtils.msToKnots(item.windSpeed50m)),
        borderColor: '#3b82f6',
        backgroundColor: '#3b82f6',
        borderWidth: 2,
        pointRadius: 3,
        yAxisID: 'y-kt',
      },
      {
        label: t('chart.windGust50m'),
        data: data.map(item => WeatherUtils.msToKnots(item.windGust50m)),
        borderColor: '#3b82f6',
        backgroundColor: '#3b82f6',
        borderWidth: 2,
        borderDash: [5, 5],
        pointRadius: 3,
        yAxisID: 'y-kt',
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
          },
          color: '#374151', // Couleur plus visible pour le texte de la légende
          generateLabels: function(chart) {
            const original = ChartJS.defaults.plugins.legend.labels.generateLabels;
            const labels = original.call(this, chart);
            
            labels.forEach((label) => {
              if (label.text?.includes('- - -')) {
                label.lineDash = [5, 5];
              }
            });
            
            return labels;
          }
        }
      },
      title: {
        display: true,
        text: t('chart.windTitle'),
        font: {
          size: 16,
          weight: 'bold',
        }
      },
      tooltip: {
        callbacks: {
          afterBody: (context) => {
            if (context.length > 0) {
              const dataIndex = context[0].dataIndex;
              const windData = data[dataIndex];
              const direction = WeatherUtils.windDirectionToText(windData.windDirection);
              return [`${t('chart.tooltipDirection')}: ${direction} (${Math.round(windData.windDirection)}°)`];
            }
            return [];
          }
        }
      }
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
          maxRotation: 0,
          autoSkip: false,
          callback: function(value, index) {
            if (index >= data.length) return '';
            const date = new Date(data[index].timestamp);
            const hour = String(date.getHours()).padStart(2, '0');
            if (date.getHours() === 0 || index === 0) {
              const day = String(date.getDate()).padStart(2, '0');
              const month = String(date.getMonth() + 1).padStart(2, '0');
              return [`${hour}h`, `${day}/${month}`];
            }
            return `${hour}h`;
          }
        }
      },
      'y-kt': {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: {
          display: true,
          text: t('chart.windSpeedAxisKt'),
          font: {
            size: 12,
            weight: 'bold',
          }
        },
        grid: {
          drawOnChartArea: true,
        },
        ticks: {
          font: {
            size: 11,
          }
        }
      },
      'y-ms': {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: {
          display: true,
          text: t('chart.windSpeedAxisMs'),
          font: {
            size: 12,
            weight: 'bold',
          }
        },
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          callback: function(value) {
            return WeatherUtils.knotsToMs(Number(value)).toFixed(1);
          },
          font: {
            size: 11,
          }
        }
      },
    },
  };

  // Composant pour les flèches de direction
  const WindDirectionArrows = () => (
    <div className="mt-6 p-4 bg-gray-50 rounded-lg" data-direction-container="wind">
      <h4 className="text-sm font-semibold mb-3 text-center text-gray-800">{t('chart.windDirectionTitle')}</h4>
      <div className="grid grid-cols-4 md:grid-cols-10 lg:grid-cols-20 gap-2">
        {data.map((item, index) => {
          const date = new Date(item.timestamp);
          const isToday = today ? date.toDateString() === today : false;
          
          return (
            <div key={index} className="flex flex-col items-center">
              <div className="text-xs text-gray-700 mb-1 font-medium">
                {date.getDate()}/{date.getMonth() + 1}
              </div>
              <div className="text-xs text-gray-600 mb-2 font-medium">
                {String(date.getHours()).padStart(2, '0')}h
              </div>
              <div 
                className={`relative w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all hover:scale-110 ${
                  isToday ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white'
                }`}
                title={`${WeatherUtils.windDirectionToText(item.windDirection)} - ${Math.round(item.windDirection)}°`}
              >
                <ChevronDown 
                  className="w-4 h-4 text-gray-800"
                  style={{
                    transform: `rotate(${item.windDirection}deg)`,
                  }}
                />
              </div>
              <div className="text-xs mt-1 text-gray-800 font-semibold">
                {WeatherUtils.windDirectionToText(item.windDirection)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`} data-chart-component="wind-complete">
      <div className="h-[500px] w-full" data-chart-type="wind">
        <Line data={chartData} options={options} />
      </div>
      <WindDirectionArrows />
    </div>
  );
};
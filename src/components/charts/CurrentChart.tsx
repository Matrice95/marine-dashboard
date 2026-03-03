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
import { CurrentData } from '@/types/weather';
import { WeatherUtils } from '@/utils/weather';
import { Navigation } from 'lucide-react';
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

interface CurrentChartProps {
  data: CurrentData[];
  className?: string;
}

export const CurrentChart: React.FC<CurrentChartProps> = ({ data, className = '' }) => {
  const { t } = useTranslation();
  
  // État pour éviter l'erreur d'hydratation
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  // Éviter le formatage des dates avant l'hydratation
  if (!isClient) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`} data-chart-component="current-complete">
        <div className="h-[500px] w-full flex items-center justify-center">
          <div className="text-gray-500">{t('chart.loadingChart')}</div>
        </div>
      </div>
    );
  }
  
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
        label: t('chart.totalSpeed'),
        data: data.map(item => item.totalSpeed),
        borderColor: '#dc2626',
        backgroundColor: '#dc2626',
        borderWidth: 3,
        pointRadius: 3,
        yAxisID: 'y-ms',
      },
      {
        label: t('chart.residualComponent'),
        data: data.map(item => item.residualComponent),
        borderColor: '#ef4444',
        backgroundColor: '#ef4444',
        borderWidth: 2,
        borderDash: [6, 3],
        pointRadius: 2,
        yAxisID: 'y-ms',
      },
      {
        label: t('chart.tidalComponent'),
        data: data.map(item => item.tidalComponent),
        borderColor: '#2563eb',
        backgroundColor: '#2563eb',
        borderWidth: 2,
        pointRadius: 2,
        yAxisID: 'y-ms',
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
                label.lineDash = [6, 3];
              }
            });
            
            return labels;
          }
        }
      },
      title: {
        display: true,
        text: t('chart.currentTitle'),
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
              const currentData = data[dataIndex];
              return [
                `${t('chart.tooltipDirection')}: ${Math.round(currentData.currentDirection)}°`,
                `${t('chart.tooltipSpeedKt')}: ${WeatherUtils.msToKnots(currentData.totalSpeed).toFixed(1)} kt`
              ];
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
      'y-ms': {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: {
          display: true,
          text: t('chart.currentSpeedAxis'),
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
      'y-kt': {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: {
          display: true,
          text: t('chart.currentSpeedAxisKt'),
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
            return WeatherUtils.msToKnots(Number(value)).toFixed(1);
          },
          font: {
            size: 11,
          }
        }
      },
    },
  };

  // Composant pour l'orientation des courants
  const CurrentDirectionArrows = () => {
    return (
      <div className="mt-6 p-4 bg-blue-50 rounded-lg" data-direction-container="current">
        <h4 className="text-sm font-semibold mb-3 text-center text-blue-800">
          {t('chart.currentDirectionTitle')}
        </h4>
        <div className="grid grid-cols-4 md:grid-cols-10 lg:grid-cols-20 gap-2">
          {data.map((item, index) => {
            const date = new Date(item.timestamp);
            const speed = item.totalSpeed;
            
            // Couleur basée sur la vitesse du courant
            const getSpeedColor = (speed: number) => {
              if (speed < 0.3) return 'text-green-600 border-green-400 bg-green-50';
              if (speed < 0.6) return 'text-yellow-600 border-yellow-400 bg-yellow-50';
              if (speed < 1.0) return 'text-orange-600 border-orange-400 bg-orange-50';
              return 'text-red-600 border-red-400 bg-red-50';
            };
            
            return (
              <div key={index} className="flex flex-col items-center">
                <div className="text-xs text-gray-700 mb-1 font-medium">
                  {date.getDate()}/{date.getMonth() + 1}
                </div>
                <div className="text-xs text-gray-600 mb-2 font-medium">
                  {String(date.getHours()).padStart(2, '0')}h
                </div>
                <div 
                  className={`relative w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all hover:scale-110 ${getSpeedColor(speed)}`}
                  title={`${t('chart.tooltipDirection')}: ${Math.round(item.currentDirection)}° - ${t('chart.tooltipSpeedKt')}: ${speed.toFixed(2)} m/s`}
                >
                  <Navigation 
                    className="w-4 h-4"
                    style={{
                      transform: `rotate(${item.currentDirection}deg)`,
                    }}
                  />
                </div>
                <div className="text-xs mt-1 text-gray-800 text-center">
                  <div className="font-semibold">{Math.round(item.currentDirection)}°</div>
                  <div className="font-medium">{speed.toFixed(2)} m/s</div>
                </div>
              </div>
            );
          })}
        </div>
        
        {/* Légende des couleurs */}
        <div className="mt-4 flex justify-center">
          <div className="flex flex-wrap gap-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-green-200 border border-green-400"></div>
              <span className="text-gray-800 font-medium">{t('chart.currentLegendWeak')}</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-yellow-200 border border-yellow-400"></div>
              <span className="text-gray-800 font-medium">{t('chart.currentLegendModerate')}</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-orange-200 border border-orange-400"></div>
              <span className="text-gray-800 font-medium">{t('chart.currentLegendStrong')}</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-red-200 border border-red-400"></div>
              <span className="text-gray-800 font-medium">{t('chart.currentLegendVeryStrong')}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`} data-chart-component="current-complete">
      <div className="h-[500px] w-full" data-chart-type="current">
        <Line data={chartData} options={options} />
      </div>
      <CurrentDirectionArrows />
    </div>
  );
};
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
import { WaveData } from '@/types/weather';
import { WeatherUtils } from '@/utils/weather';
import { Waves } from 'lucide-react';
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

interface WaveChartProps {
  data: WaveData[];
  className?: string;
}

export const WaveChart: React.FC<WaveChartProps> = ({ data, className = '' }) => {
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
      <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`} data-chart-component="wave-complete">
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
        label: t('chart.significantHeight'),
        data: data.map(item => item.significantHeight),
        borderColor: '#1f2937',
        backgroundColor: '#1f2937',
        borderWidth: 3,
        pointRadius: 3,
        yAxisID: 'y-m',
      },
      {
        label: t('chart.maxHeight'),
        data: data.map(item => item.maxHeight),
        borderColor: '#374151',
        backgroundColor: '#374151',
        borderWidth: 2,
        borderDash: [8, 4],
        pointRadius: 3,
        yAxisID: 'y-m',
      },
      {
        label: t('chart.swellHeight'),
        data: data.map(item => item.swellHeight),
        borderColor: '#9ca3af',
        backgroundColor: '#9ca3af',
        borderWidth: 2,
        pointRadius: 2,
        yAxisID: 'y-m',
      },
      {
        label: t('chart.windWaveHeight'),
        data: data.map(item => item.windWaveHeight),
        borderColor: '#d1d5db',
        backgroundColor: '#d1d5db',
        borderWidth: 2,
        borderDash: [4, 4],
        pointRadius: 2,
        yAxisID: 'y-m',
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
          generateLabels: function(chart) {
            const original = ChartJS.defaults.plugins.legend.labels.generateLabels;
            const labels = original.call(this, chart);
            
            labels.forEach((label) => {
              if (label.text?.includes('- - -')) {
                label.lineDash = [8, 4];
              } else if (label.text?.includes('· · ·')) {
                label.lineDash = [4, 4];
              }
            });
            
            return labels;
          }
        }
      },
      title: {
        display: true,
        text: t('chart.waveTitle'),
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
              const waveData = data[dataIndex];
              return [
                `${t('chart.tooltipDirection')}: ${Math.round(waveData.waveDirection)}°`,
                `${t('chart.tooltipPeriod')}: ${waveData.wavePeriod.toFixed(1)}s`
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
      'y-m': {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: {
          display: true,
          text: t('chart.waveHeightAxis'),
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
      'y-ft': {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: {
          display: true,
          text: t('chart.waveHeightAxisFt'),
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
            return WeatherUtils.metersToFeet(Number(value)).toFixed(1);
          },
          font: {
            size: 11,
          }
        }
      },
    },
  };

  // Composant pour la direction des vagues et périodes
  const WaveDirectionAndPeriod = () => (
    <div className="mt-6 space-y-4" data-direction-container="wave">
      {/* Direction des vagues */}
      <div className="p-4 bg-blue-50 rounded-lg">
        <h4 className="text-sm font-semibold mb-3 text-center text-gray-800">{t('chart.waveDirectionTitle')}</h4>
        <div className="grid grid-cols-4 md:grid-cols-10 lg:grid-cols-20 gap-2">
          {data.map((item, index) => {
            const date = new Date(item.timestamp);
            
            return (
              <div key={index} className="flex flex-col items-center">
                <div className="text-xs text-gray-700 mb-1 font-medium">
                  {date.getDate()}/{date.getMonth() + 1}
                </div>
                <div className="text-xs text-gray-600 mb-2 font-medium">
                  {String(date.getHours()).padStart(2, '0')}h
                </div>
                <div 
                  className="relative w-8 h-8 rounded-full border-2 border-blue-400 bg-blue-100 flex items-center justify-center transition-all hover:scale-110"
                  title={`Direction: ${Math.round(item.waveDirection)}°`}
                >
                  <Waves 
                    className="w-4 h-4 text-blue-700"
                    style={{
                      transform: `rotate(${item.waveDirection}deg)`,
                    }}
                  />
                </div>
                <div className="text-xs mt-1 text-gray-800 text-center font-semibold">
                  {Math.round(item.waveDirection)}°
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Période des vagues (toutes les valeurs sur 5 jours) */}
      <div className="p-4 bg-gray-50 rounded-lg">
        <h4 className="text-sm font-semibold mb-3 text-center text-gray-800">{t('chart.wavePeriodTitle')}</h4>
        <div className="grid grid-cols-4 md:grid-cols-10 lg:grid-cols-20 gap-2">
          {data.map((item, index) => {
            const date = new Date(item.timestamp);
            const isToday = today && date.toDateString() === today;
            
            return (
              <div key={index} className={`text-center p-2 rounded-lg transition-all ${
                isToday ? 'bg-blue-100 border-2 border-blue-300' : 'bg-white border border-gray-200'
              }`}>
                <div className="text-xs text-gray-700 font-medium">
                  {date.getDate()}/{date.getMonth() + 1}
                </div>
                <div className="text-xs text-gray-600 font-medium">
                  {String(date.getHours()).padStart(2, '0')}h
                </div>
                <div className="text-lg font-bold text-blue-600 mt-1">
                  {item.wavePeriod.toFixed(1)}
                </div>
                <div className="text-xs text-gray-700 font-medium">
                  sec
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`} data-chart-component="wave-complete">
      <div className="h-[500px] w-full" data-chart-type="wave">
        <Line data={chartData} options={options} />
      </div>
      <WaveDirectionAndPeriod />
    </div>
  );
};
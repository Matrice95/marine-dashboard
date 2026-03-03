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
import { EnsembleForecast } from '@/types/weather';
import { WeatherUtils } from '@/utils/weather';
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

interface EnsembleForecastProps {
  data: EnsembleForecast[];
  className?: string;
}

export const EnsembleForecastChart: React.FC<EnsembleForecastProps> = ({ data, className = '' }) => {
  const { t } = useTranslation();
  
  // Vérification de sécurité pour éviter l'erreur si data est undefined
  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
        <h3 className="text-lg font-semibold mb-4 text-gray-800">
          {t('header.dashboard.ensembleForecast')}
        </h3>
        <div className="flex items-center justify-center h-64 text-gray-500">
          <div className="text-center">
            <div className="animate-pulse text-sm">
              {t('header.dashboard.loadingData')}
            </div>
          </div>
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
      // Bande d'incertitude 5%-95% (zone grisée foncée)
      {
        label: t('chart.uncertainty5_95'),
        data: data.map(item => WeatherUtils.msToKnots(item.uncertainty5_95[1])), // limite haute
        borderColor: 'rgba(107, 114, 128, 0.3)',
        backgroundColor: 'rgba(107, 114, 128, 0.2)',
        borderWidth: 1,
        pointRadius: 0,
        fill: '+1',
        yAxisID: 'y-kt',
      },
      {
        label: '',
        data: data.map(item => WeatherUtils.msToKnots(item.uncertainty5_95[0])), // limite basse
        borderColor: 'rgba(107, 114, 128, 0.3)',
        backgroundColor: 'rgba(107, 114, 128, 0.2)',
        borderWidth: 1,
        pointRadius: 0,
        fill: false,
        yAxisID: 'y-kt',
      },
      
      // Bande d'incertitude 25%-75% (zone grisée claire)
      {
        label: t('chart.uncertainty25_75'),
        data: data.map(item => WeatherUtils.msToKnots(item.uncertainty25_75[1])), // limite haute
        borderColor: 'rgba(156, 163, 175, 0.5)',
        backgroundColor: 'rgba(156, 163, 175, 0.3)',
        borderWidth: 1,
        pointRadius: 0,
        fill: '+1',
        yAxisID: 'y-kt',
      },
      {
        label: '',
        data: data.map(item => WeatherUtils.msToKnots(item.uncertainty25_75[0])), // limite basse
        borderColor: 'rgba(156, 163, 175, 0.5)',
        backgroundColor: 'rgba(156, 163, 175, 0.3)',
        borderWidth: 1,
        pointRadius: 0,
        fill: false,
        yAxisID: 'y-kt',
      },
      
      // Moyenne d'ensemble (ligne noire)
      {
        label: t('chart.ensembleMean'),
        data: data.map(item => WeatherUtils.msToKnots(item.windSpeed50mMean)),
        borderColor: '#000000',
        backgroundColor: '#000000',
        borderWidth: 3,
        pointRadius: 4,
        pointBackgroundColor: '#000000',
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
          filter: function(legendItem) {
            // Masquer les éléments de légende vides
            return legendItem.text !== '';
          }
        }
      },
      title: {
        display: true,
        text: t('chart.ensembleForecastTitle'),
        font: {
          size: 16,
          weight: 'bold',
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const datasetLabel = context.dataset.label || '';
            const value = context.parsed.y;
            
            if (datasetLabel === t('chart.ensembleMean')) {
              return `${datasetLabel}: ${value.toFixed(1)} kt`;
            } else if (datasetLabel.includes(t('chart.uncertainty5_95')) || datasetLabel.includes(t('chart.uncertainty25_75'))) {
              return `${datasetLabel}: ${value.toFixed(1)} kt`;
            }
            return '';
          }
        }
      }
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: t('chart.timeAxisLabel'),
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
          text: t('chart.windSpeedLabel'),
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
    },
  };

  // Composant pour les diagrammes circulaires de direction
  const WindDirectionCircles = () => {
    return (
      <div className="mt-6 space-y-4" data-direction-container="ensemble">
        <h3 className="text-lg font-semibold text-center text-black">
          {t('charts.ensembleForecast.directionTitle')}
        </h3>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-4">
          {data.map((item, index) => {
            const date = new Date(item.timestamp);
            
            // Calculer les secteurs de probabilité
            const meanDirection = item.windDirectionMean;
            const [minOffset, maxOffset] = item.windDirectionUncertainty; // Offsets par rapport à la moyenne
            
            // Calculer les angles absolus pour le secteur d'incertitude
            const startAngle = (meanDirection + minOffset + 360) % 360; // Direction min
            const endAngle = (meanDirection + maxOffset + 360) % 360;   // Direction max
            
            // SVG pour le diagramme circulaire
            const CircularDiagram = () => {
              const size = 100;
              const center = size / 2;
              const radius = 38;
              
              // Convertir les angles en coordonnées pour SVG (0° = nord)
              const angleToCoords = (angle: number, r: number) => {
                const radian = (angle - 90) * (Math.PI / 180);
                const x = center + r * Math.cos(radian);
                const y = center + r * Math.sin(radian);
                return { x, y };
              };
              
              // Créer le secteur d'incertitude
              const uncertaintyPath = () => {
                const arcStartAngle = startAngle;
                const arcEndAngle = endAngle;
                const startCoords = angleToCoords(arcStartAngle, radius);
                const endCoords = angleToCoords(arcEndAngle, radius);
                
                // Calculer si l'arc est supérieur à 180° pour le flag large-arc
                let angleDiff = endAngle - startAngle;
                if (angleDiff < 0) angleDiff += 360;
                const largeArcFlag = angleDiff > 180 ? 1 : 0;
                
                return `M ${center} ${center} L ${startCoords.x} ${startCoords.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endCoords.x} ${endCoords.y} Z`;
              };
              
              // Direction principale
              const mainDirection = angleToCoords(meanDirection, radius);
              
              return (
                <svg width={size} height={size} className="mx-auto">
                  {/* Cercle de base */}
                  <circle 
                    cx={center} 
                    cy={center} 
                    r={radius} 
                    fill="none" 
                    stroke="#e5e7eb" 
                    strokeWidth="2"
                  />
                  
                  {/* Secteur d'incertitude 5%-95% */}
                  <path
                    d={uncertaintyPath()}
                    fill="rgba(107, 114, 128, 0.3)"
                    stroke="rgba(107, 114, 128, 0.5)"
                    strokeWidth="1"
                  />
                  
                  {/* Points cardinaux */}
                  <text x={center} y={18} textAnchor="middle" className="text-sm fill-black font-bold">N</text>
                  <text x={size - 12} y={center + 5} textAnchor="middle" className="text-sm fill-black font-bold">E</text>
                  <text x={center} y={size - 8} textAnchor="middle" className="text-sm fill-black font-bold">S</text>
                  <text x={18} y={center + 5} textAnchor="middle" className="text-sm fill-black font-bold">{t('chart.cardinalW')}</text>
                  
                  {/* Ligne de direction principale */}
                  <line
                    x1={center}
                    y1={center}
                    x2={mainDirection.x}
                    y2={mainDirection.y}
                    stroke="#000000"
                    strokeWidth="3"
                    markerEnd="url(#arrowhead)"
                  />
                  
                  {/* Définition de la flèche */}
                  <defs>
                    <marker
                      id="arrowhead"
                      markerWidth="10"
                      markerHeight="7"
                      refX="9"
                      refY="3.5"
                      orient="auto"
                    >
                      <polygon
                        points="0 0, 10 3.5, 0 7"
                        fill="#000000"
                      />
                    </marker>
                  </defs>
                  
                  {/* Centre du diagramme */}
                  <circle cx={center} cy={center} r="3" fill="#000000" />
                </svg>
              );
            };
            
            return (
              <div key={index} className="bg-white rounded-lg p-4 border-2 border-gray-200 transition-all hover:shadow-lg flex flex-col items-center min-h-[180px]">
                <div className="text-center mb-3 flex-shrink-0">
                  <div className="text-sm font-bold text-black">
                    {date.getDate()}/{date.getMonth() + 1}
                  </div>
                  <div className="text-sm font-semibold text-gray-800">
                    {String(date.getHours()).padStart(2, '0')}h{String(date.getMinutes()).padStart(2, '0')}
                  </div>
                </div>
                
                <div className="flex-grow flex items-center justify-center">
                  <CircularDiagram />
                </div>
                
                <div className="text-center mt-3 space-y-1 flex-shrink-0">
                  <div className="text-sm font-bold text-black">
                    {Math.round(meanDirection)}°
                  </div>
                  <div className="text-sm font-bold text-blue-700">
                    {WeatherUtils.msToKnots(item.windSpeed50mMean).toFixed(1)} kt
                  </div>
                  <div className="text-xs font-semibold text-gray-700">
                    ±{Math.round((maxOffset - minOffset) / 2)}°
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4 mt-4">
          <div className="flex justify-center items-center gap-8 text-sm flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-6 h-1 bg-black rounded"></div>
              <span className="font-bold text-black">{t('charts.ensembleForecast.legend.mostLikely')}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 bg-gray-300 rounded-full border border-gray-400"></div>
              <span className="font-bold text-black">{t('charts.ensembleForecast.legend.probabilitySector')}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`} data-chart-component="ensemble-complete">
      <div className="h-[500px] w-full" data-chart-type="ensemble">
        <Line data={chartData} options={options} />
      </div>
      <WindDirectionCircles />
    </div>
  );
};
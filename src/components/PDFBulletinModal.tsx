'use client';

import React, { useState, useEffect } from 'react';
import { X, Download, FileText, Wind, Waves, Navigation, TrendingUp, BarChart3 } from 'lucide-react';
import { MarineWeatherData } from '@/types/weather';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';

interface PDFBulletinModalProps {
  isOpen: boolean;
  onClose: () => void;
  weatherData: MarineWeatherData;
  platformName: string;
  platformCoordinates: { lat: number; lng: number };
}

export const PDFBulletinModal: React.FC<PDFBulletinModalProps> = ({
  isOpen,
  onClose,
  weatherData,
  platformName,
  platformCoordinates
}) => {
  const [selectedSections, setSelectedSections] = useState({
    wind: true,
    waves: true,
    currents: true,
    waterLevel: true,
    ensemble: true
  });

  const [includeCharts, setIncludeCharts] = useState(true);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  // Initialiser la date côté client pour éviter les erreurs d'hydratation
  useEffect(() => {
    setCurrentDate(new Date());
  }, []);

  if (!isOpen) return null;

  // Éviter le rendu avant que la date soit initialisée côté client
  if (!currentDate) return null;

  const formatCoordinates = (lat: number, lng: number) => {
    const latDir = lat >= 0 ? 'N' : 'S';
    const lngDir = lng >= 0 ? 'E' : 'O';
    return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lng).toFixed(4)}°${lngDir}`;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDateTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString('fr-FR', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric' 
      }),
      time: date.toLocaleTimeString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    };
  };

  const toggleSection = (section: keyof typeof selectedSections) => {
    setSelectedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const captureChart = async (chartType: string): Promise<string | null> => {
    // Mapping des types de graphiques vers les composants complets
    const chartComponentMap: { [key: string]: string } = {
      'wind': 'wind-complete',
      'wave': 'wave-complete', 
      'current': 'current-complete',
      'water-level': 'waterlevel-complete',
      'ensemble': 'ensemble-complete'
    };

    const componentType = chartComponentMap[chartType];
    if (!componentType) {
      console.warn(`Type de graphique non supporté: ${chartType}`);
      return null;
    }

    try {
      console.log(`🎯 Début capture graphique Chart.js: ${chartType}`);
      
      // Chercher le composant complet avec l'attribut data-chart-component
      const chartComponent = document.querySelector(`[data-chart-component="${componentType}"]`) as HTMLElement;
      
      if (!chartComponent) {
        console.warn(`❌ Composant de graphique non trouvé pour: ${componentType}`);
        return null;
      }

      // Capture robuste: uniquement le canvas Chart.js
      const chartCanvas = chartComponent.querySelector('canvas') as HTMLCanvasElement;
      
      if (!chartCanvas) {
        console.warn(`❌ Canvas Chart.js non trouvé pour: ${componentType}`);
        return null;
      }

      console.log(`✅ Canvas Chart.js trouvé pour: ${chartType}`);
      
      // Créer une copie haute résolution du canvas
      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d');
      
      if (!tempCtx) return null;
      
      const scale = 2;
      tempCanvas.width = chartCanvas.width * scale;
      tempCanvas.height = chartCanvas.height * scale;
      
      // Fond blanc
      tempCtx.fillStyle = 'white';
      tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
      
      // Dessiner le graphique avec mise à l'échelle
      tempCtx.scale(scale, scale);
      tempCtx.drawImage(chartCanvas, 0, 0);
      
      console.log(`✅ Capture canvas Chart.js réussie pour: ${chartType}`);
      return tempCanvas.toDataURL('image/png', 0.95);
      
    } catch (error) {
      console.error(`💥 Erreur lors de la capture du graphique ${chartType}:`, error);
      return null;
    }
  };

  const captureDirections = async (chartType: string): Promise<string | null> => {
    const componentType = chartType === 'water-level' ? 'waterlevel-complete' : 
                         chartType === 'wave' ? 'wave-complete' : 
                         chartType === 'current' ? 'current-complete' :
                         chartType === 'ensemble' ? 'ensemble-complete' : 'wind-complete';

    try {
      console.log(`🧭 Début capture directions: ${chartType}`);
      
      // Pour water-level, pas de directions à capturer
      if (chartType === 'water-level') {
        console.log(`ℹ️ Pas de directions pour: ${chartType}`);
        return null;
      }
      
      // Chercher le composant principal
      const chartComponent = document.querySelector(`[data-chart-component="${componentType}"]`) as HTMLElement;
      
      if (!chartComponent) {
        console.warn(`❌ Composant principal non trouvé pour: ${componentType}`);
        // Debug: lister tous les composants data-chart-component disponibles
        const allChartComponents = document.querySelectorAll('[data-chart-component]');
        console.log(`🔍 Debug - Composants data-chart-component disponibles (${allChartComponents.length}):`);
        Array.from(allChartComponents).forEach((el, i) => {
          const element = el as HTMLElement;
          console.log(`  ${i}: data-chart-component="${element.getAttribute('data-chart-component')}"`);
        });
        return null;
      }

      console.log(`✅ Composant principal trouvé: ${componentType}`);
      console.log(`📐 Taille composant: ${chartComponent.offsetWidth}x${chartComponent.offsetHeight}`);

      // Nouvelle stratégie simplifiée : utiliser les attributs data-direction-container
      const directionsMapping: { [key: string]: string } = {
        'wind': 'wind',
        'wave': 'wave', 
        'current': 'current',
        'ensemble': 'ensemble'
      };

      const directionType = directionsMapping[chartType];
      if (!directionType) {
        console.warn(`❌ Type de direction non supporté: ${chartType}`);
        return null;
      }

      console.log(`🎯 Recherche élément avec data-direction-container="${directionType}"`);

      // Chercher l'élément avec l'attribut data-direction-container spécifique
      const directionsElement = chartComponent.querySelector(`[data-direction-container="${directionType}"]`) as HTMLElement;
      
      if (!directionsElement) {
        console.warn(`❌ Élément de direction non trouvé pour: ${chartType} (data-direction-container="${directionType}")`);
        
        // Debug: lister tous les éléments data-direction-container disponibles dans le composant
        const allDirectionElements = chartComponent.querySelectorAll('[data-direction-container]');
        console.log(`🔍 Debug - Éléments data-direction-container dans ${componentType} (${allDirectionElements.length}):`);
        Array.from(allDirectionElements).forEach((el, i) => {
          const element = el as HTMLElement;
          console.log(`  ${i}: data-direction-container="${element.getAttribute('data-direction-container')}" (${element.offsetWidth}x${element.offsetHeight})`);
        });
        
        // Debug: lister tous les éléments mt-6 comme fallback
        const allMt6Elements = chartComponent.querySelectorAll('.mt-6');
        console.log(`🔍 Debug - Éléments mt-6 dans ${componentType} (${allMt6Elements.length}):`);
        Array.from(allMt6Elements).forEach((el, i) => {
          const element = el as HTMLElement;
          console.log(`  ${i}: classes="${element.className}", taille=${element.offsetWidth}x${element.offsetHeight}`);
        });
        
        return null;
      }

      console.log(`✅ Élément de direction trouvé pour: ${chartType}`);
      console.log(`📐 Taille élément direction: ${directionsElement.offsetWidth}x${directionsElement.offsetHeight}`);
      console.log(`🎨 Classes CSS: ${directionsElement.className}`);

      // Vérifier que l'élément est visible
      if (directionsElement.offsetWidth === 0 || directionsElement.offsetHeight === 0) {
        console.warn(`⚠️ Élément de direction a une taille nulle: ${directionsElement.offsetWidth}x${directionsElement.offsetHeight}`);
        return null;
      }

      // Utiliser html2canvas pour capturer les directions
      console.log(`📷 Début capture html2canvas...`);
      
      // Première tentative avec options optimisées pour Tailwind CSS v4
      try {
        const canvas = await html2canvas(directionsElement, {
          backgroundColor: '#ffffff',
          scale: 1.5,
          useCORS: true,
          allowTaint: false,
          logging: false,
          width: directionsElement.offsetWidth,
          height: directionsElement.offsetHeight,
          foreignObjectRendering: false,
          imageTimeout: 10000,
          ignoreElements: (element) => {
            // Ignorer les éléments qui pourraient causer des problèmes
            const htmlEl = element as HTMLElement;
            return !!(htmlEl.style && htmlEl.style.color && htmlEl.style.color.includes('lab('));
          },
          onclone: (clonedDoc) => {
            // Nettoyer les couleurs lab dans le document cloné
            const elements = clonedDoc.querySelectorAll('*');
            elements.forEach((el: Element) => {
              const htmlEl = el as HTMLElement;
              if (htmlEl.style) {
                // Remplacer les couleurs lab par des équivalents RGB
                if (htmlEl.style.color && htmlEl.style.color.includes('lab(')) {
                  htmlEl.style.color = '#000000'; // Fallback noir
                }
                if (htmlEl.style.backgroundColor && htmlEl.style.backgroundColor.includes('lab(')) {
                  htmlEl.style.backgroundColor = '#ffffff'; // Fallback blanc
                }
                if (htmlEl.style.borderColor && htmlEl.style.borderColor.includes('lab(')) {
                  htmlEl.style.borderColor = '#cccccc'; // Fallback gris
                }
              }
            });
            return clonedDoc;
          }
        });
        
        console.log(`✅ Capture directions réussie pour: ${chartType}, canvas: ${canvas.width}x${canvas.height}`);
        const imageData = canvas.toDataURL('image/png', 0.9);
        console.log(`📄 Taille données image: ${imageData.length} caractères`);
        
        return imageData;
        
      } catch (primaryError) {
        console.warn(`⚠️ Première tentative échouée, essai avec options simplifiées:`, primaryError);
        
        // Deuxième tentative avec options simplifiées
        try {
          const canvas = await html2canvas(directionsElement, {
            backgroundColor: '#ffffff',
            scale: 1,
            useCORS: true,
            allowTaint: true,
            logging: false,
            foreignObjectRendering: true,
            imageTimeout: 15000
          });
          
          console.log(`✅ Capture directions réussie (fallback) pour: ${chartType}, canvas: ${canvas.width}x${canvas.height}`);
          const imageData = canvas.toDataURL('image/png', 0.8);
          console.log(`📄 Taille données image: ${imageData.length} caractères`);
          
          return imageData;
          
        } catch (fallbackError) {
          console.error(`💥 Toutes les tentatives de capture ont échoué pour ${chartType}:`, fallbackError);
          return null;
        }
      }
      
    } catch (error) {
      console.error(`💥 Erreur capture directions pour ${chartType}:`, error);
      return null;
    }
  };

  const addStyledTable = (
    pdf: jsPDF, 
    startY: number, 
    headers: string[], 
    data: string[][], 
    themeColor: string,
    title?: string
  ): number => {
    // Ajouter le titre du tableau si fourni
    if (title) {
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text(title, 20, startY);
      startY += 8;
    }

    autoTable(pdf, {
      startY,
      head: [headers],
      body: data,
      margin: { left: 20, right: 20 },
      styles: {
        fontSize: 9,
        cellPadding: 3,
        lineColor: '#E5E7EB',
        lineWidth: 0.1,
        halign: 'center'
      },
      headStyles: {
        fillColor: themeColor,
        textColor: '#FFFFFF',
        halign: 'center',
        fontStyle: 'bold',
        fontSize: 10
      },
      alternateRowStyles: {
        fillColor: '#F9FAFB'
      },
      columnStyles: {
        0: { halign: 'center', fontStyle: 'normal' },
        1: { halign: 'center', fontStyle: 'normal' }
      }
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (pdf as any).lastAutoTable.finalY + 10;
  };

  const addChartWithDirections = async (
    pdf: jsPDF,
    chartImage: string,
    directionsImage: string | null,
    x: number,
    y: number,
    maxWidth: number,
    maxHeight: number
  ): Promise<{ yEnd: number }> => {
    let currentY = y;
    
    console.log(`📊 Ajout graphique et directions au PDF:`);
    console.log(`  - Chart image: ${chartImage ? 'présente' : 'absente'} (${chartImage ? chartImage.length : 0} caractères)`);
    console.log(`  - Directions image: ${directionsImage ? 'présente' : 'absente'} (${directionsImage ? directionsImage.length : 0} caractères)`);
    
    // Ajouter le graphique principal
    if (chartImage) {
      console.log(`📈 Ajout du graphique principal...`);
      const chartResult = await addImageWithAspectRatio(
        pdf,
        chartImage,
        x,
        currentY,
        maxWidth,
        maxHeight * 0.7 // 70% de l'espace pour le graphique
      );
      currentY = chartResult.yEnd + 5; // Petit espacement
      console.log(`✅ Graphique principal ajouté, nouvelle position Y: ${currentY}`);
    }
    
    // Ajouter les directions si disponibles
    if (directionsImage) {
      console.log(`🧭 Ajout des directions...`);
      const directionsResult = await addImageWithAspectRatio(
        pdf,
        directionsImage,
        x,
        currentY,
        maxWidth,
        maxHeight * 0.3 // 30% de l'espace pour les directions
      );
      currentY = directionsResult.yEnd;
      console.log(`✅ Directions ajoutées, position finale Y: ${currentY}`);
    } else {
      console.log(`⚠️ Aucune image de directions à ajouter`);
    }
    
    return { yEnd: currentY };
  };

  const addImageWithAspectRatio = async (
    pdf: jsPDF,
    imgData: string,
    x: number,
    y: number,
    maxWidth: number,
    maxHeight: number
  ): Promise<{ width: number; height: number; yEnd: number }> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const aspectRatio = img.height / img.width;
        let imgWidth = maxWidth;
        let imgHeight = imgWidth * aspectRatio;
        
        // Si l'image est trop haute, ajuster la largeur
        if (imgHeight > maxHeight) {
          imgHeight = maxHeight;
          imgWidth = imgHeight / aspectRatio;
        }
        
        pdf.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight);
        resolve({ width: imgWidth, height: imgHeight, yEnd: y + imgHeight });
      };
      img.src = imgData;
    });
  };

  const generatePDF = async () => {
    setIsGeneratingPDF(true);
    
    console.log('🚀 Début génération PDF...');
    
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      let yPosition = margin;

      // Configuration des sections et couleurs
      const sectionConfig = {
        wind: {
          title: 'DONNÉES VENT',
          color: '#2563EB', // Bleu
          headers: ['Date', 'Heure', 'Vitesse 10m (kt)', 'Direction (°)', 'Rafales (kt)'],
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          getData: (item: any) => {
            const dateTime = formatDateTime(item.timestamp);
            return [
              dateTime.date,
              dateTime.time,
              item.windSpeed10m.toFixed(1),
              Math.round(item.windDirection).toString(),
              item.windGust10m.toFixed(1)
            ];
          }
        },
        waves: {
          title: 'DONNÉES VAGUES',
          color: '#0891B2', // Cyan
          headers: ['Date', 'Heure', 'Hauteur Sig. (m)', 'Période (s)', 'Direction (°)'],
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          getData: (item: any) => {
            const dateTime = formatDateTime(item.timestamp);
            return [
              dateTime.date,
              dateTime.time,
              item.significantHeight.toFixed(2),
              item.wavePeriod.toFixed(1),
              Math.round(item.waveDirection).toString()
            ];
          }
        },
        currents: {
          title: 'DONNÉES COURANTS',
          color: '#7C3AED', // Violet
          headers: ['Date', 'Heure', 'Vitesse Tot. (m/s)', 'Direction (°)', 'Comp. Marée'],
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          getData: (item: any) => {
            const dateTime = formatDateTime(item.timestamp);
            return [
              dateTime.date,
              dateTime.time,
              item.totalSpeed.toFixed(2),
              Math.round(item.currentDirection).toString(),
              item.tidalComponent.toFixed(2)
            ];
          }
        },
        waterLevel: {
          title: 'NIVEAU D\'EAU',
          color: '#059669', // Vert
          headers: ['Date', 'Heure', 'Niveau LAT (m)', 'MSL (m)'],
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          getData: (item: any) => {
            const dateTime = formatDateTime(item.timestamp);
            return [
              dateTime.date,
              dateTime.time,
              item.heightAboveLAT.toFixed(2),
              item.seaLevelMSL.toFixed(2)
            ];
          }
        },
        ensemble: {
          title: 'PRÉVISIONS D\'ENSEMBLE',
          color: '#DC2626', // Rouge
          headers: ['Date', 'Heure', 'Vitesse moy. (kt)', 'Direction (°)', 'Incertitude (kt)'],
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          getData: (item: any) => {
            const dateTime = formatDateTime(item.timestamp);
            return [
              dateTime.date,
              dateTime.time,
              item.windSpeed50mMean.toFixed(1),
              Math.round(item.windDirectionMean).toString(),
              `${item.uncertainty25_75[0].toFixed(0)}-${item.uncertainty25_75[1].toFixed(0)}`
            ];
          }
        }
      };

      // En-tête du bulletin avec style professionnel
      pdf.setFillColor(240, 248, 255); // Bleu très clair
      pdf.rect(0, 0, pageWidth, 50, 'F');
      
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(30, 64, 175); // Bleu foncé
      pdf.text('BULLETIN MÉTÉOROLOGIQUE MARITIME', pageWidth / 2, 20, { align: 'center' });
      
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(55, 65, 81); // Gris foncé
      pdf.text(platformName, pageWidth / 2, 30, { align: 'center' });
      
      pdf.setFontSize(10);
      pdf.text(`Position: ${formatCoordinates(platformCoordinates.lat, platformCoordinates.lng)}`, pageWidth / 2, 37, { align: 'center' });
      pdf.text(`Généré le: ${formatDate(currentDate)}`, pageWidth / 2, 44, { align: 'center' });
      
      yPosition = 60;

      // Traitement dynamique des sections sélectionnées
      const sections = ['wind', 'waves', 'currents', 'waterLevel', 'ensemble'] as const;
      
      for (const sectionKey of sections) {
        if (!selectedSections[sectionKey]) continue;
        
        const section = sectionConfig[sectionKey];
        const dataKey = sectionKey === 'waterLevel' ? 'waterLevel' : sectionKey;
        const data = weatherData[dataKey as keyof MarineWeatherData];
        
        if (!Array.isArray(data) || data.length === 0) continue;

        // Vérifier si on a besoin d'une nouvelle page
        if (yPosition > pageHeight - 100) {
          pdf.addPage();
          yPosition = margin;
        }

        // Titre de section avec fond coloré
        pdf.setFillColor(...hexToRgb(section.color), 0.1);
        pdf.rect(margin, yPosition - 5, pageWidth - 2 * margin, 12, 'F');
        
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(...hexToRgb(section.color));
        pdf.text(section.title, margin + 5, yPosition + 2);
        yPosition += 15;

        // Capture et ajout du graphique avec directions
        if (includeCharts) {
          console.log(`🎯 Début double capture pour section: ${sectionKey}`);
          
          const chartTypes: { [key: string]: string } = {
            wind: 'wind',
            waves: 'wave',
            currents: 'current',
            waterLevel: 'water-level',
            ensemble: 'ensemble'
          };
          
          // Capture 1: Graphique Chart.js
          const chartImage = await captureChart(chartTypes[sectionKey]);
          
          // Capture 2: Éléments de direction
          const directionsImage = await captureDirections(chartTypes[sectionKey]);
          
          if (chartImage) {
            try {
              console.log(`✅ Images capturées pour: ${sectionKey} (Chart: ✓, Directions: ${directionsImage ? '✓' : '✗'})`);
              
              const maxWidth = pageWidth - 2 * margin;
              const maxHeight = 140; // Augmenter l'espace pour accommoder les deux images
              
              // Utiliser la fonction combinée pour organiser les images
              const combinedResult = await addChartWithDirections(
                pdf,
                chartImage,
                directionsImage,
                margin,
                yPosition,
                maxWidth,
                maxHeight
              );
              
              yPosition = combinedResult.yEnd + 10;
              
              console.log(`📄 Graphiques combinés ajoutés au PDF pour: ${sectionKey}, nouvelle position Y: ${yPosition}`);
              
              // Vérifier si on a besoin d'une nouvelle page après le graphique
              if (yPosition > pageHeight - 80) {
                pdf.addPage();
                yPosition = margin;
                console.log(`📄 Nouvelle page ajoutée après graphique: ${sectionKey}`);
              }
              
            } catch (error) {
              console.error(`❌ Erreur lors de l'ajout du graphique ${sectionKey} au PDF:`, error);
            }
          } else {
            console.warn(`⚠️ Aucune image de graphique capturée pour: ${sectionKey}`);
          }
        }

        // Préparer les données du tableau
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const tableData = data.slice(0, 12).map((item: any) => section.getData(item));
        
        // Ajouter le tableau stylé
        pdf.setTextColor(0, 0, 0); // Noir pour le texte
        yPosition = addStyledTable(
          pdf,
          yPosition,
          section.headers,
          tableData,
          section.color,
          'Données détaillées'
        );
        
        yPosition += 10; // Espacement entre sections
      }

      // Pied de page
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const totalPages = (pdf as any).internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setTextColor(107, 114, 128); // Gris
        pdf.text(`Page ${i} sur ${totalPages}`, pageWidth - margin, pageHeight - 10, { align: 'right' });
        pdf.text(`Bulletin généré automatiquement - ${platformName}`, margin, pageHeight - 10);
      }

      // Sauvegarder le PDF
      const fileName = `bulletin-meteo-${platformName.replace(/\s+/g, '-').toLowerCase()}-${currentDate.toISOString().split('T')[0]}.pdf`;
      console.log(`💾 Sauvegarde du PDF: ${fileName}`);
      pdf.save(fileName);
      console.log('✅ PDF généré avec succès !');
      
    } catch (error) {
      console.error('💥 Erreur lors de la génération PDF:', error);
      alert('Erreur lors de la génération du PDF. Veuillez réessayer.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // Fonction utilitaire pour convertir hex en RGB
  const hexToRgb = (hex: string): [number, number, number] => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? [
      parseInt(result[1], 16),
      parseInt(result[2], 16),
      parseInt(result[3], 16)
    ] : [0, 0, 0];
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* En-tête de la modal */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-100 rounded-lg p-2">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Bulletin Météorologique Maritime</h2>
                <p className="text-sm text-gray-600">{platformName}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Contenu de la modal */}
        <div className="p-6">
          {/* Informations générales */}
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-blue-900 mb-2">Informations de la plateforme</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-blue-700 font-medium">Position:</span> {formatCoordinates(platformCoordinates.lat, platformCoordinates.lng)}
              </div>
              <div>
                <span className="text-blue-700 font-medium">Généré le:</span> {formatDate(currentDate)}
              </div>
              <div>
                <span className="text-blue-700 font-medium">Période:</span> 5 jours
              </div>
              <div>
                <span className="text-blue-700 font-medium">Résolution:</span> Horaire
              </div>
            </div>
          </div>

          {/* Sélection des sections */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">Sections à inclure dans le bulletin</h3>
            
            {/* Option pour inclure les graphiques */}
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="includeCharts"
                  checked={includeCharts}
                  onChange={(e) => setIncludeCharts(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <BarChart3 className="w-5 h-5 text-yellow-600" />
                <label htmlFor="includeCharts" className="flex-1 font-medium text-yellow-800">
                  Inclure les graphiques dans le PDF
                  <div className="text-xs text-yellow-600 mt-1">
                    Les graphiques seront capturés et intégrés au-dessus des tableaux de données
                  </div>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              
              <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                <input
                  type="checkbox"
                  id="wind"
                  checked={selectedSections.wind}
                  onChange={() => toggleSection('wind')}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <Wind className="w-5 h-5 text-blue-600" />
                <label htmlFor="wind" className="flex-1 font-medium text-gray-700">
                  Données Vent
                  <div className="text-xs text-gray-500">{weatherData.wind.length} points</div>
                </label>
              </div>

              <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                <input
                  type="checkbox"
                  id="waves"
                  checked={selectedSections.waves}
                  onChange={() => toggleSection('waves')}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <Waves className="w-5 h-5 text-blue-600" />
                <label htmlFor="waves" className="flex-1 font-medium text-gray-700">
                  Données Vagues
                  <div className="text-xs text-gray-500">{weatherData.waves.length} points</div>
                </label>
              </div>

              <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                <input
                  type="checkbox"
                  id="currents"
                  checked={selectedSections.currents}
                  onChange={() => toggleSection('currents')}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <Navigation className="w-5 h-5 text-blue-600" />
                <label htmlFor="currents" className="flex-1 font-medium text-gray-700">
                  Courants & Marée
                  <div className="text-xs text-gray-500">{weatherData.currents.length} points</div>
                </label>
              </div>

              <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                <input
                  type="checkbox"
                  id="waterLevel"
                  checked={selectedSections.waterLevel}
                  onChange={() => toggleSection('waterLevel')}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <TrendingUp className="w-5 h-5 text-blue-600" />
                <label htmlFor="waterLevel" className="flex-1 font-medium text-gray-700">
                  Niveau d&apos;Eau
                  <div className="text-xs text-gray-500">{weatherData.waterLevel.length} points</div>
                </label>
              </div>

              <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                <input
                  type="checkbox"
                  id="ensemble"
                  checked={selectedSections.ensemble}
                  onChange={() => toggleSection('ensemble')}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <BarChart3 className="w-5 h-5 text-blue-600" />
                <label htmlFor="ensemble" className="flex-1 font-medium text-gray-700">
                  Ensemble Forecast
                  <div className="text-xs text-gray-500">{weatherData.ensemble.length} points</div>
                </label>
              </div>
            </div>
          </div>

          {/* Aperçu des données actuelles */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">Aperçu des données actuelles</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {weatherData.wind.length > 0 && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Wind className="w-4 h-4 text-green-600" />
                    <span className="font-medium text-green-800">Vent Actuel</span>
                  </div>
                  <div className="text-sm text-green-700">
                    <div>{weatherData.wind[0].windSpeed10m.toFixed(1)} kt</div>
                    <div>{Math.round(weatherData.wind[0].windDirection)}°</div>
                  </div>
                </div>
              )}

              {weatherData.waves.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Waves className="w-4 h-4 text-blue-600" />
                    <span className="font-medium text-blue-800">Vagues Actuelles</span>
                  </div>
                  <div className="text-sm text-blue-700">
                    <div>{weatherData.waves[0].significantHeight.toFixed(2)} m</div>
                    <div>{weatherData.waves[0].wavePeriod.toFixed(1)} s</div>
                  </div>
                </div>
              )}

              {weatherData.currents.length > 0 && (
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Navigation className="w-4 h-4 text-purple-600" />
                    <span className="font-medium text-purple-800">Courant Actuel</span>
                  </div>
                  <div className="text-sm text-purple-700">
                    <div>{weatherData.currents[0].totalSpeed.toFixed(2)} m/s</div>
                    <div>{Math.round(weatherData.currents[0].currentDirection)}°</div>
                  </div>
                </div>
              )}

              {weatherData.waterLevel.length > 0 && (
                <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-cyan-600" />
                    <span className="font-medium text-cyan-800">Niveau d&apos;Eau</span>
                  </div>
                  <div className="text-sm text-cyan-700">
                    <div>{weatherData.waterLevel[0].waterLevel.toFixed(2)} m</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 rounded-b-lg">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Le bulletin sera généré avec les sections sélectionnées
            </p>
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={generatePDF}
                disabled={isGeneratingPDF}
                className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition-colors"
              >
                {isGeneratingPDF ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Génération...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Télécharger PDF</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
'use client';

import React, { useState, useEffect } from 'react';
import { X, Download, FileText, Wind, Waves, Navigation, TrendingUp, BarChart3, Activity, Thermometer } from 'lucide-react';
import { MarineWeatherData } from '@/types/weather';
import { WeatherUtils } from '@/utils/weather';
import { useCurrentWeatherData } from '@/hooks/useWeatherData';
import { useTranslation } from '@/contexts/TranslationContext';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface PDFBulletinModalProps {
  isOpen: boolean;
  onClose: () => void;
  weatherData: MarineWeatherData;
  platformName?: string;
  platformCoordinates?: { lat: number; lng: number };
}

// Couleurs du bulletin
const COLORS = {
  primary: [30, 64, 175] as [number, number, number],
  headerBg: [15, 23, 42] as [number, number, number],
  sectionWind: [37, 99, 235] as [number, number, number],
  sectionWave: [8, 145, 178] as [number, number, number],
  sectionCurrent: [124, 58, 237] as [number, number, number],
  sectionWater: [5, 150, 105] as [number, number, number],
  sectionEnsemble: [220, 38, 38] as [number, number, number],
  green: [22, 163, 74] as [number, number, number],
  orange: [234, 88, 12] as [number, number, number],
  red: [220, 38, 38] as [number, number, number],
  gray: [107, 114, 128] as [number, number, number],
  lightGray: [243, 244, 246] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
  black: [0, 0, 0] as [number, number, number],
};

export const PDFBulletinModal: React.FC<PDFBulletinModalProps> = ({
  isOpen,
  onClose,
  weatherData,
  platformName = 'CNR International (Côte d\'Ivoire SARL)',
  platformCoordinates = { lat: 5.0333, lng: -4.4500 }
}) => {
  const [selectedSections, setSelectedSections] = useState({
    realTime: true,
    wind: true,
    waves: true,
    currents: true,
    waterLevel: true,
    ensemble: true
  });

  const [includeCharts, setIncludeCharts] = useState(true);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  const { currentData: realTimeData } = useCurrentWeatherData();
  const { language } = useTranslation();

  useEffect(() => {
    setCurrentDate(new Date());
  }, []);

  if (!isOpen) return null;
  if (!currentDate) return null;

  const locale = language === 'fr' ? 'fr-FR' : 'en-US';

  // ========== LABELS BILINGUES ==========
  const L = language === 'fr' ? {
    // PDF Header
    bulletinTitle: 'BULLETIN MÉTÉOROLOGIQUE MARITIME',
    subtitle: 'Prévisions opérationnelles offshore — 5 jours',
    position: 'Position',
    issued: 'Émission',
    validityPeriod: 'PÉRIODE DE VALIDITÉ',
    validityFrom: 'Du',
    validityTo: 'au',
    forecastPoints: 'points de prévision (pas de 6h)',
    // Footer
    footerTitle: 'BULLETIN MÉTÉO MARITIME',
    footerGenerated: 'Généré le',
    // Section titles
    realTimeTitle: 'CONDITIONS MÉTÉOROLOGIQUES EN TEMPS RÉEL',
    latestData: 'Données les plus récentes',
    windTitle: 'DONNÉES DE VENT — Prévision 5 jours',
    wavesTitle: 'DONNÉES DE VAGUES — Prévision 5 jours',
    currentsTitle: 'COURANTS ET MARÉE — Prévision 5 jours',
    waterLevelTitle: 'NIVEAU D\'EAU — Prévision 5 jours',
    ensembleTitle: 'PRÉVISIONS D\'ENSEMBLE GFS (31 membres) — 5 jours',
    // Real-time table
    parameter: 'Paramètre',
    currentValue: 'Valeur actuelle',
    windMean10m: 'Vent moyen 10m',
    gusts10m: 'Rafales 10m',
    windMean50m: 'Vent moyen 50m',
    gusts50m: 'Rafales 50m',
    windDir: 'Direction vent',
    sigHeight: 'Hauteur significative (Hs)',
    maxHeight: 'Hauteur maximale (Hmax)',
    period: 'Période (Tz)',
    waveDir: 'Direction vagues',
    totalCurrent: 'Courant total',
    currentDir: 'Direction courant',
    waterLevelMSL: 'Niveau d\'eau (MSL)',
    heightLAT: 'Hauteur LAT',
    airSeaTemp: 'Température air / mer',
    relHumidity: 'Humidité relative',
    atmPressure: 'Pression atmosphérique',
    visibility: 'Visibilité',
    lightningRisk: 'Risque de foudre',
    fogRisk: 'Risque de brouillard',
    riskHigh: 'ÉLEVÉ',
    riskMedium: 'MODÉRÉ',
    riskLow: 'FAIBLE',
    // Wind direction compact
    windDirLabel: 'Direction du vent (5 jours)',
    // Table headers
    date: 'Date',
    time: 'Heure',
    dir: 'Dir',
    // Wind table
    windV10: 'V.10m (kt)',
    windG10: 'Raf.10m (kt)',
    windV50: 'V.50m (kt)',
    windG50: 'Raf.50m (kt)',
    // Wave direction compact
    waveDirLabel: 'Direction et période des vagues (5 jours)',
    // Wave table
    hs: 'Hs (m)',
    hmax: 'Hmax (m)',
    swell: 'Houle (m)',
    windSea: 'Mer vent (m)',
    tz: 'Tz (s)',
    swellPeriod: 'T houle (s)',
    // Current direction compact
    curDirLabel: 'Direction et vitesse des courants (5 jours)',
    // Current table
    totalSpeedMs: 'Vit. totale (m/s)',
    totalSpeedKt: 'Vit. totale (kt)',
    tidal: 'Marée (m/s)',
    residual: 'Résiduel (m/s)',
    // Water level table
    heightLATCol: 'Hauteur LAT (m)',
    levelMSL: 'Niveau MSL (m)',
    // Ensemble
    ensDirLabel: 'Direction et vitesse moyennes d\'ensemble (50m)',
    mean: 'Moy (kt)',
    // Modal UI
    modalTitle: 'Bulletin Météorologique Maritime',
    forecast: 'Prévision',
    forecastValue: '5 jours (J à J+4)',
    resolution: 'Résolution',
    resolutionValue: '6 heures',
    includeCharts: 'Inclure les graphiques dans le PDF',
    sections: 'Sections du bulletin',
    realTimeLabel: 'Conditions temps réel',
    realTimeDesc: '18 paramètres météo actuels',
    windLabel: 'Données de vent',
    wavesLabel: 'Données de vagues',
    currentsLabel: 'Courants & Marée',
    waterLevelLabel: 'Niveau d\'eau',
    ensembleLabel: 'Prévisions d\'ensemble',
    members: 'membres',
    points: 'points',
    pts: 'pts',
    previewTitle: 'Aperçu conditions actuelles',
    wind10mLabel: 'Vent 10m',
    wavesHsLabel: 'Vagues Hs',
    currentLabel: 'Courant',
    airSeaLabel: 'Air / Mer',
    sectionsSelected: 'sections sélectionnées',
    cancel: 'Annuler',
    generate: 'Générer le bulletin PDF',
    generating: 'Génération en cours...',
    errorGeneration: 'Erreur lors de la génération du PDF. Veuillez réessayer.',
    fileName: 'bulletin-meteo-maritime',
  } : {
    // PDF Header
    bulletinTitle: 'MARITIME WEATHER BULLETIN',
    subtitle: 'Operational offshore forecast — 5 days',
    position: 'Position',
    issued: 'Issued',
    validityPeriod: 'VALIDITY PERIOD',
    validityFrom: 'From',
    validityTo: 'to',
    forecastPoints: 'forecast points (6h step)',
    // Footer
    footerTitle: 'MARITIME WEATHER BULLETIN',
    footerGenerated: 'Generated on',
    // Section titles
    realTimeTitle: 'REAL-TIME WEATHER CONDITIONS',
    latestData: 'Latest data',
    windTitle: 'WIND DATA — 5-Day Forecast',
    wavesTitle: 'WAVE DATA — 5-Day Forecast',
    currentsTitle: 'CURRENTS & TIDE — 5-Day Forecast',
    waterLevelTitle: 'WATER LEVEL — 5-Day Forecast',
    ensembleTitle: 'GFS ENSEMBLE FORECAST (31 members) — 5 days',
    // Real-time table
    parameter: 'Parameter',
    currentValue: 'Current Value',
    windMean10m: 'Mean wind 10m',
    gusts10m: 'Gusts 10m',
    windMean50m: 'Mean wind 50m',
    gusts50m: 'Gusts 50m',
    windDir: 'Wind direction',
    sigHeight: 'Significant height (Hs)',
    maxHeight: 'Maximum height (Hmax)',
    period: 'Period (Tz)',
    waveDir: 'Wave direction',
    totalCurrent: 'Total current',
    currentDir: 'Current direction',
    waterLevelMSL: 'Water level (MSL)',
    heightLAT: 'LAT height',
    airSeaTemp: 'Air / sea temperature',
    relHumidity: 'Relative humidity',
    atmPressure: 'Atmospheric pressure',
    visibility: 'Visibility',
    lightningRisk: 'Lightning risk',
    fogRisk: 'Fog risk',
    riskHigh: 'HIGH',
    riskMedium: 'MODERATE',
    riskLow: 'LOW',
    // Wind direction compact
    windDirLabel: 'Wind direction (5 days)',
    // Table headers
    date: 'Date',
    time: 'Time',
    dir: 'Dir',
    // Wind table
    windV10: 'W.10m (kt)',
    windG10: 'G.10m (kt)',
    windV50: 'W.50m (kt)',
    windG50: 'G.50m (kt)',
    // Wave direction compact
    waveDirLabel: 'Wave direction and period (5 days)',
    // Wave table
    hs: 'Hs (m)',
    hmax: 'Hmax (m)',
    swell: 'Swell (m)',
    windSea: 'Wind sea (m)',
    tz: 'Tz (s)',
    swellPeriod: 'Swell T (s)',
    // Current direction compact
    curDirLabel: 'Current direction and speed (5 days)',
    // Current table
    totalSpeedMs: 'Total spd (m/s)',
    totalSpeedKt: 'Total spd (kt)',
    tidal: 'Tidal (m/s)',
    residual: 'Residual (m/s)',
    // Water level table
    heightLATCol: 'LAT Height (m)',
    levelMSL: 'MSL Level (m)',
    // Ensemble
    ensDirLabel: 'Ensemble mean direction and speed (50m)',
    mean: 'Mean (kt)',
    // Modal UI
    modalTitle: 'Maritime Weather Bulletin',
    forecast: 'Forecast',
    forecastValue: '5 days (D to D+4)',
    resolution: 'Resolution',
    resolutionValue: '6 hours',
    includeCharts: 'Include charts in PDF',
    sections: 'Bulletin sections',
    realTimeLabel: 'Real-time conditions',
    realTimeDesc: '18 current weather parameters',
    windLabel: 'Wind data',
    wavesLabel: 'Wave data',
    currentsLabel: 'Currents & Tide',
    waterLevelLabel: 'Water level',
    ensembleLabel: 'Ensemble forecast',
    members: 'members',
    points: 'points',
    pts: 'pts',
    previewTitle: 'Current conditions preview',
    wind10mLabel: 'Wind 10m',
    wavesHsLabel: 'Waves Hs',
    currentLabel: 'Current',
    airSeaLabel: 'Air / Sea',
    sectionsSelected: 'sections selected',
    cancel: 'Cancel',
    generate: 'Generate PDF bulletin',
    generating: 'Generating...',
    errorGeneration: 'Error generating PDF. Please try again.',
    fileName: 'maritime-weather-bulletin',
  };

  const formatCoordinates = (lat: number, lng: number) => {
    const latDir = lat >= 0 ? 'N' : 'S';
    const lngDir = lng >= 0 ? 'E' : (language === 'fr' ? 'O' : 'W');
    return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lng).toFixed(4)}°${lngDir}`;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleString(locale, {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const formatDateTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString(locale, { day: '2-digit', month: '2-digit' }),
      time: date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }),
      dayName: date.toLocaleDateString(locale, { weekday: 'short' }),
      full: date.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' })
    };
  };

  const toggleSection = (section: keyof typeof selectedSections) => {
    setSelectedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  // ========== CAPTURE GRAPHIQUES ==========
  const captureChart = async (chartType: string): Promise<string | null> => {
    const componentMap: Record<string, string> = {
      'wind': 'wind-complete', 'wave': 'wave-complete',
      'current': 'current-complete', 'water-level': 'waterlevel-complete',
      'ensemble': 'ensemble-complete'
    };
    const componentType = componentMap[chartType];
    if (!componentType) return null;

    try {
      const chartComponent = document.querySelector(`[data-chart-component="${componentType}"]`) as HTMLElement;
      if (!chartComponent) return null;

      const chartCanvas = chartComponent.querySelector('canvas') as HTMLCanvasElement;
      if (!chartCanvas) return null;

      const scale = 2;
      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d');
      if (!tempCtx) return null;

      tempCanvas.width = chartCanvas.width * scale;
      tempCanvas.height = chartCanvas.height * scale;
      tempCtx.fillStyle = 'white';
      tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
      tempCtx.scale(scale, scale);
      tempCtx.drawImage(chartCanvas, 0, 0);

      return tempCanvas.toDataURL('image/png', 0.95);
    } catch {
      return null;
    }
  };

  // ========== HELPERS PDF ==========
  const addPageFooter = (pdf: jsPDF, pageNum: number, totalPages: number) => {
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    pdf.setDrawColor(...COLORS.gray);
    pdf.setLineWidth(0.3);
    pdf.line(15, pageHeight - 18, pageWidth - 15, pageHeight - 18);
    pdf.setFontSize(7);
    pdf.setTextColor(...COLORS.gray);
    // Ligne 1: titre du bulletin
    pdf.text(`${L.footerTitle} — ${platformName}`, 15, pageHeight - 14);
    pdf.text(`Page ${pageNum}/${totalPages}`, pageWidth - 15, pageHeight - 14, { align: 'right' });
    // Ligne 2: date de génération
    pdf.text(`${L.footerGenerated} ${formatDate(currentDate!)} UTC`, 15, pageHeight - 9);
  };

  const checkNewPage = (pdf: jsPDF, y: number, needed: number = 60): number => {
    if (y + needed > pdf.internal.pageSize.getHeight() - 20) {
      pdf.addPage();
      return 20;
    }
    return y;
  };

  const addSectionTitle = (pdf: jsPDF, y: number, title: string, color: [number, number, number]): number => {
    y = checkNewPage(pdf, y, 20);
    const pageWidth = pdf.internal.pageSize.getWidth();
    pdf.setFillColor(...color);
    pdf.rect(15, y - 2, pageWidth - 30, 10, 'F');
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...COLORS.white);
    pdf.text(title, 20, y + 5);
    pdf.setTextColor(...COLORS.black);
    return y + 14;
  };

  const addImageWithAspectRatio = (
    pdf: jsPDF, imgData: string, x: number, y: number, maxWidth: number, _maxHeight: number
  ): Promise<number> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const ratio = img.height / img.width;
        // Toujours utiliser la largeur complète pour que le graphique
        // soit aligné et justifié comme les tableaux
        const w = maxWidth;
        const h = w * ratio;
        pdf.addImage(imgData, 'PNG', x, y, w, h);
        resolve(y + h);
      };
      img.onerror = () => resolve(y);
      img.src = imgData;
    });
  };

  // ========== HELPERS DE RISQUES ==========
  function getLightningRisk(humidity: number, pressure: number, temp: number): string {
    const score = (humidity > 80 ? 0.3 : 0) + (pressure < 1010 ? 0.4 : 0) + (temp > 30 ? 0.3 : 0);
    return score > 0.7 ? 'high' : score > 0.4 ? 'medium' : 'low';
  }

  function getFogRisk(visibility: number, humidity: number): string {
    if (visibility < 2) return 'high';
    if (visibility < 5 && humidity > 85) return 'medium';
    return 'low';
  }

  // ========== GÉNÉRATION PDF ==========
  const generatePDF = async () => {
    setIsGeneratingPDF(true);

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const margin = 15;
      const contentWidth = pageWidth - 2 * margin;
      let y = 0;

      // ===== PAGE 1: COUVERTURE =====
      pdf.setFillColor(...COLORS.headerBg);
      pdf.rect(0, 0, pageWidth, 55, 'F');

      pdf.setFontSize(22);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(...COLORS.white);
      pdf.text(L.bulletinTitle, pageWidth / 2, 18, { align: 'center' });

      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(200, 210, 230);
      pdf.text(L.subtitle, pageWidth / 2, 27, { align: 'center' });

      pdf.setFillColor(30, 41, 59);
      pdf.rect(0, 32, pageWidth, 23, 'F');

      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(...COLORS.white);
      pdf.text(platformName, pageWidth / 2, 41, { align: 'center' });

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text(
        `${L.position}: ${formatCoordinates(platformCoordinates.lat, platformCoordinates.lng)}  |  ${L.issued}: ${formatDate(currentDate!)} UTC`,
        pageWidth / 2, 50, { align: 'center' }
      );

      y = 65;

      // Période de validité
      if (weatherData.wind.length > 0) {
        const first = formatDateTime(weatherData.wind[0].timestamp);
        const last = formatDateTime(weatherData.wind[weatherData.wind.length - 1].timestamp);

        pdf.setFillColor(...COLORS.lightGray);
        pdf.roundedRect(margin, y, contentWidth, 14, 3, 3, 'F');
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(...COLORS.headerBg);
        pdf.text(L.validityPeriod, margin + 5, y + 5);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.text(
          `${L.validityFrom} ${first.full} ${first.time} ${L.validityTo} ${last.full} ${last.time} UTC  —  ${weatherData.wind.length} ${L.forecastPoints}`,
          margin + 5, y + 11
        );
        y += 20;
      }

      // ===== SECTION 0: CONDITIONS TEMPS RÉEL =====
      if (selectedSections.realTime && realTimeData) {
        const rtWind = realTimeData.wind[0];
        const rtWaves = realTimeData.waves[0];
        const rtCurrents = realTimeData.currents[0];
        const rtWater = realTimeData.waterLevel?.[0];

        y = addSectionTitle(pdf, y, L.realTimeTitle, COLORS.headerBg);

        pdf.setFontSize(7.5);
        pdf.setTextColor(...COLORS.gray);
        const rtTime = new Date(rtWind.timestamp);
        pdf.text(`${L.latestData}: ${rtTime.toLocaleString(locale)} UTC`, margin, y);
        y += 5;

        const lightningRisk = getLightningRisk(rtWind.humidity, rtWind.pressure, rtWind.airTemperature);
        const fogRisk = getFogRisk(rtWind.visibility, rtWind.humidity);

        const rtTableData: string[][] = [
          [L.windMean10m, `${WeatherUtils.msToKnots(rtWind.windSpeed10m).toFixed(1)} kt`],
          [L.gusts10m, `${WeatherUtils.msToKnots(rtWind.windGust10m).toFixed(1)} kt`],
          [L.windMean50m, `${WeatherUtils.msToKnots(rtWind.windSpeed50m).toFixed(1)} kt`],
          [L.gusts50m, `${WeatherUtils.msToKnots(rtWind.windGust50m).toFixed(1)} kt`],
          [L.windDir, `${Math.round(rtWind.windDirection)}° (${WeatherUtils.windDirectionToText(rtWind.windDirection)})`],
          [L.sigHeight, `${rtWaves.significantHeight.toFixed(2)} m`],
          [L.maxHeight, `${rtWaves.maxHeight.toFixed(2)} m`],
          [L.period, `${rtWaves.wavePeriod.toFixed(1)} s`],
          [L.waveDir, `${Math.round(rtWaves.waveDirection)}°`],
          [L.totalCurrent, `${rtCurrents.totalSpeed.toFixed(3)} m/s (${(rtCurrents.totalSpeed * 1.944).toFixed(2)} kt)`],
          [L.currentDir, `${Math.round(rtCurrents.currentDirection)}°`],
        ];

        if (rtWater) {
          rtTableData.push([L.waterLevelMSL, `${rtWater.waterLevel.toFixed(2)} m`]);
          rtTableData.push([L.heightLAT, `${rtWater.heightAboveLAT.toFixed(2)} m`]);
        }

        rtTableData.push(
          [L.airSeaTemp, `${rtWind.airTemperature.toFixed(1)}°C / ${rtWind.seaTemperature.toFixed(1)}°C`],
          [L.relHumidity, `${Math.round(rtWind.humidity)}%`],
          [L.atmPressure, `${rtWind.pressure.toFixed(1)} hPa`],
          [L.visibility, rtWind.visibility >= 10 ? '> 10 km' : `${rtWind.visibility.toFixed(1)} km`],
          [L.lightningRisk, lightningRisk === 'high' ? L.riskHigh : lightningRisk === 'medium' ? L.riskMedium : L.riskLow],
          [L.fogRisk, fogRisk === 'high' ? L.riskHigh : fogRisk === 'medium' ? L.riskMedium : L.riskLow]
        );

        autoTable(pdf, {
          startY: y,
          head: [[L.parameter, L.currentValue]],
          body: rtTableData,
          margin: { left: margin, right: margin },
          styles: { fontSize: 8, cellPadding: 2.5, lineColor: [229, 231, 235], lineWidth: 0.1 },
          headStyles: { fillColor: COLORS.headerBg, textColor: COLORS.white, fontStyle: 'bold', fontSize: 9 },
          columnStyles: {
            0: { fontStyle: 'bold', cellWidth: 75 },
            1: { halign: 'center' }
          },
          alternateRowStyles: { fillColor: [249, 250, 251] }
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        y = (pdf as any).lastAutoTable.finalY + 10;
      }

      // ===== SECTION 1: VENT =====
      if (selectedSections.wind && weatherData.wind.length > 0) {
        y = checkNewPage(pdf, y, 80);
        y = addSectionTitle(pdf, y, L.windTitle, COLORS.sectionWind);

        if (includeCharts) {
          const chartImg = await captureChart('wind');
          if (chartImg) {
            y = checkNewPage(pdf, y, 75);
            y = await addImageWithAspectRatio(pdf, chartImg, margin, y, contentWidth, 65);
            y += 5;
          }
        }

        // Tableau directions vent (compact)
        y = checkNewPage(pdf, y, 20);
        const dirHeaders = weatherData.wind.map(item => {
          const dt = formatDateTime(item.timestamp);
          return `${dt.date}\n${dt.time}`;
        });
        const dirValues = weatherData.wind.map(item =>
          `${Math.round(item.windDirection)}°\n${WeatherUtils.windDirectionToText(item.windDirection)}`
        );

        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(...COLORS.sectionWind);
        pdf.text(L.windDirLabel, margin, y + 3);
        y += 6;

        autoTable(pdf, {
          startY: y,
          head: [dirHeaders],
          body: [dirValues],
          margin: { left: margin, right: margin },
          styles: { fontSize: 6, cellPadding: 1.5, halign: 'center', lineColor: [229, 231, 235], lineWidth: 0.1 },
          headStyles: { fillColor: [219, 234, 254], textColor: COLORS.sectionWind, fontStyle: 'bold', fontSize: 5.5 },
          bodyStyles: { fontStyle: 'bold' }
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        y = (pdf as any).lastAutoTable.finalY + 5;

        // Tableau données vent
        y = checkNewPage(pdf, y, 50);
        const windHeaders = [L.date, L.time, L.windV10, L.windG10, L.windV50, L.windG50, 'Dir (°)', L.dir];
        const windData = weatherData.wind.map(item => {
          const dt = formatDateTime(item.timestamp);
          return [
            `${dt.dayName} ${dt.date}`, dt.time,
            WeatherUtils.msToKnots(item.windSpeed10m).toFixed(1),
            WeatherUtils.msToKnots(item.windGust10m).toFixed(1),
            WeatherUtils.msToKnots(item.windSpeed50m).toFixed(1),
            WeatherUtils.msToKnots(item.windGust50m).toFixed(1),
            Math.round(item.windDirection).toString(),
            WeatherUtils.windDirectionToText(item.windDirection)
          ];
        });

        autoTable(pdf, {
          startY: y,
          head: [windHeaders],
          body: windData,
          margin: { left: margin, right: margin },
          styles: { fontSize: 7, cellPadding: 2, lineColor: [229, 231, 235], lineWidth: 0.1, halign: 'center' },
          headStyles: { fillColor: COLORS.sectionWind, textColor: COLORS.white, fontStyle: 'bold', fontSize: 7 },
          alternateRowStyles: { fillColor: [239, 246, 255] },
          columnStyles: { 0: { halign: 'left', cellWidth: 24 } },
          didParseCell: (data) => {
            if (data.section === 'body') {
              const col = data.column.index;
              const val = parseFloat(String(data.cell.raw));
              if ((col === 2 || col === 4) && val >= 25) {
                data.cell.styles.textColor = COLORS.red;
                data.cell.styles.fontStyle = 'bold';
              } else if ((col === 3 || col === 5) && val >= 30) {
                data.cell.styles.textColor = COLORS.red;
                data.cell.styles.fontStyle = 'bold';
              }
            }
          }
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        y = (pdf as any).lastAutoTable.finalY + 10;
      }

      // ===== SECTION 2: VAGUES =====
      if (selectedSections.waves && weatherData.waves.length > 0) {
        y = checkNewPage(pdf, y, 80);
        y = addSectionTitle(pdf, y, L.wavesTitle, COLORS.sectionWave);

        if (includeCharts) {
          const chartImg = await captureChart('wave');
          if (chartImg) {
            y = checkNewPage(pdf, y, 75);
            y = await addImageWithAspectRatio(pdf, chartImg, margin, y, contentWidth, 65);
            y += 5;
          }
        }

        // Tableau direction + période (compact)
        y = checkNewPage(pdf, y, 20);
        const waveDirHeaders = weatherData.waves.map(item => {
          const dt = formatDateTime(item.timestamp);
          return `${dt.date}\n${dt.time}`;
        });
        const waveDirValues = weatherData.waves.map(item => `${Math.round(item.waveDirection)}°`);
        const wavePeriodValues = weatherData.waves.map(item => `${item.wavePeriod.toFixed(1)}s`);

        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(...COLORS.sectionWave);
        pdf.text(L.waveDirLabel, margin, y + 3);
        y += 6;

        autoTable(pdf, {
          startY: y,
          head: [waveDirHeaders],
          body: [waveDirValues, wavePeriodValues],
          margin: { left: margin, right: margin },
          styles: { fontSize: 6, cellPadding: 1.5, halign: 'center', lineColor: [229, 231, 235], lineWidth: 0.1 },
          headStyles: { fillColor: [207, 250, 254], textColor: COLORS.sectionWave, fontStyle: 'bold', fontSize: 5.5 },
          bodyStyles: { fontStyle: 'bold' }
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        y = (pdf as any).lastAutoTable.finalY + 5;

        // Tableau données vagues
        y = checkNewPage(pdf, y, 50);
        const waveHeaders = [L.date, L.time, L.hs, L.hmax, L.swell, L.windSea, 'Dir (°)', L.tz, L.swellPeriod];
        const waveData = weatherData.waves.map(item => {
          const dt = formatDateTime(item.timestamp);
          return [
            `${dt.dayName} ${dt.date}`, dt.time,
            item.significantHeight.toFixed(2), item.maxHeight.toFixed(2),
            item.swellHeight.toFixed(2), item.windWaveHeight.toFixed(2),
            Math.round(item.waveDirection).toString(),
            item.wavePeriod.toFixed(1), item.swellPeriod.toFixed(1)
          ];
        });

        autoTable(pdf, {
          startY: y,
          head: [waveHeaders],
          body: waveData,
          margin: { left: margin, right: margin },
          styles: { fontSize: 7, cellPadding: 2, lineColor: [229, 231, 235], lineWidth: 0.1, halign: 'center' },
          headStyles: { fillColor: COLORS.sectionWave, textColor: COLORS.white, fontStyle: 'bold', fontSize: 7 },
          alternateRowStyles: { fillColor: [236, 254, 255] },
          columnStyles: { 0: { halign: 'left', cellWidth: 24 } },
          didParseCell: (data) => {
            if (data.section === 'body') {
              const col = data.column.index;
              const val = parseFloat(String(data.cell.raw));
              if (col === 2 && val >= 2.5) {
                data.cell.styles.textColor = COLORS.red;
                data.cell.styles.fontStyle = 'bold';
              }
            }
          }
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        y = (pdf as any).lastAutoTable.finalY + 10;
      }

      // ===== SECTION 3: COURANTS ET MARÉE =====
      if (selectedSections.currents && weatherData.currents.length > 0) {
        y = checkNewPage(pdf, y, 80);
        y = addSectionTitle(pdf, y, L.currentsTitle, COLORS.sectionCurrent);

        if (includeCharts) {
          const chartImg = await captureChart('current');
          if (chartImg) {
            y = checkNewPage(pdf, y, 75);
            y = await addImageWithAspectRatio(pdf, chartImg, margin, y, contentWidth, 65);
            y += 5;
          }
        }

        // Tableau direction courant (compact)
        y = checkNewPage(pdf, y, 20);
        const curDirHeaders = weatherData.currents.map(item => {
          const dt = formatDateTime(item.timestamp);
          return `${dt.date}\n${dt.time}`;
        });
        const curDirValues = weatherData.currents.map(item => `${Math.round(item.currentDirection)}°`);
        const curSpeedValues = weatherData.currents.map(item => `${item.totalSpeed.toFixed(2)}`);

        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(...COLORS.sectionCurrent);
        pdf.text(L.curDirLabel, margin, y + 3);
        y += 6;

        autoTable(pdf, {
          startY: y,
          head: [curDirHeaders],
          body: [curDirValues, curSpeedValues],
          margin: { left: margin, right: margin },
          styles: { fontSize: 6, cellPadding: 1.5, halign: 'center', lineColor: [229, 231, 235], lineWidth: 0.1 },
          headStyles: { fillColor: [237, 233, 254], textColor: COLORS.sectionCurrent, fontStyle: 'bold', fontSize: 5.5 },
          bodyStyles: { fontStyle: 'bold' }
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        y = (pdf as any).lastAutoTable.finalY + 5;

        // Tableau données courants
        y = checkNewPage(pdf, y, 50);
        const currentHeaders = [L.date, L.time, L.totalSpeedMs, L.totalSpeedKt, L.tidal, L.residual, 'Dir (°)'];
        const currentData = weatherData.currents.map(item => {
          const dt = formatDateTime(item.timestamp);
          return [
            `${dt.dayName} ${dt.date}`, dt.time,
            item.totalSpeed.toFixed(3), (item.totalSpeed * 1.944).toFixed(2),
            item.tidalComponent.toFixed(3), item.residualComponent.toFixed(3),
            Math.round(item.currentDirection).toString()
          ];
        });

        autoTable(pdf, {
          startY: y,
          head: [currentHeaders],
          body: currentData,
          margin: { left: margin, right: margin },
          styles: { fontSize: 7, cellPadding: 2, lineColor: [229, 231, 235], lineWidth: 0.1, halign: 'center' },
          headStyles: { fillColor: COLORS.sectionCurrent, textColor: COLORS.white, fontStyle: 'bold', fontSize: 7 },
          alternateRowStyles: { fillColor: [245, 243, 255] },
          columnStyles: { 0: { halign: 'left', cellWidth: 24 } }
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        y = (pdf as any).lastAutoTable.finalY + 10;
      }

      // ===== SECTION 4: NIVEAU D'EAU =====
      if (selectedSections.waterLevel && weatherData.waterLevel.length > 0) {
        y = checkNewPage(pdf, y, 80);
        y = addSectionTitle(pdf, y, L.waterLevelTitle, COLORS.sectionWater);

        if (includeCharts) {
          const chartImg = await captureChart('water-level');
          if (chartImg) {
            y = checkNewPage(pdf, y, 75);
            y = await addImageWithAspectRatio(pdf, chartImg, margin, y, contentWidth, 65);
            y += 5;
          }
        }

        y = checkNewPage(pdf, y, 50);
        const waterHeaders = [L.date, L.time, L.heightLATCol, L.levelMSL];
        const waterData = weatherData.waterLevel.map(item => {
          const dt = formatDateTime(item.timestamp);
          return [
            `${dt.dayName} ${dt.date}`, dt.time,
            item.heightAboveLAT.toFixed(2), item.seaLevelMSL.toFixed(2)
          ];
        });

        autoTable(pdf, {
          startY: y,
          head: [waterHeaders],
          body: waterData,
          margin: { left: margin, right: margin },
          styles: { fontSize: 7.5, cellPadding: 2.5, lineColor: [229, 231, 235], lineWidth: 0.1, halign: 'center' },
          headStyles: { fillColor: COLORS.sectionWater, textColor: COLORS.white, fontStyle: 'bold', fontSize: 8 },
          alternateRowStyles: { fillColor: [236, 253, 245] },
          columnStyles: { 0: { halign: 'left', cellWidth: 35 } }
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        y = (pdf as any).lastAutoTable.finalY + 10;
      }

      // ===== SECTION 5: PRÉVISIONS D'ENSEMBLE =====
      if (selectedSections.ensemble && weatherData.ensemble.length > 0) {
        y = checkNewPage(pdf, y, 80);
        y = addSectionTitle(pdf, y, L.ensembleTitle, COLORS.sectionEnsemble);

        if (includeCharts) {
          const chartImg = await captureChart('ensemble');
          if (chartImg) {
            y = checkNewPage(pdf, y, 75);
            y = await addImageWithAspectRatio(pdf, chartImg, margin, y, contentWidth, 65);
            y += 5;
          }
        }

        // Tableau direction ensemble (compact)
        y = checkNewPage(pdf, y, 20);
        const ensDirHeaders = weatherData.ensemble.map(item => {
          const dt = formatDateTime(item.timestamp);
          return `${dt.date}\n${dt.time}`;
        });
        const ensDirValues = weatherData.ensemble.map(item =>
          `${Math.round(item.windDirectionMean)}° ±${Math.round((item.windDirectionUncertainty[1] - item.windDirectionUncertainty[0]) / 2)}°`
        );
        const ensSpeedValues = weatherData.ensemble.map(item =>
          `${WeatherUtils.msToKnots(item.windSpeed50mMean).toFixed(1)} kt`
        );

        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(...COLORS.sectionEnsemble);
        pdf.text(L.ensDirLabel, margin, y + 3);
        y += 6;

        autoTable(pdf, {
          startY: y,
          head: [ensDirHeaders],
          body: [ensDirValues, ensSpeedValues],
          margin: { left: margin, right: margin },
          styles: { fontSize: 6, cellPadding: 1.5, halign: 'center', lineColor: [229, 231, 235], lineWidth: 0.1 },
          headStyles: { fillColor: [254, 226, 226], textColor: COLORS.sectionEnsemble, fontStyle: 'bold', fontSize: 5.5 },
          bodyStyles: { fontStyle: 'bold' }
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        y = (pdf as any).lastAutoTable.finalY + 5;

        // Tableau détaillé
        y = checkNewPage(pdf, y, 50);
        const ensHeaders = [L.date, L.time, L.mean, 'P25 (kt)', 'P75 (kt)', 'P5 (kt)', 'P95 (kt)', 'Dir (°)', '± Dir'];
        const ensData = weatherData.ensemble.map(item => {
          const dt = formatDateTime(item.timestamp);
          return [
            `${dt.dayName} ${dt.date}`, dt.time,
            WeatherUtils.msToKnots(item.windSpeed50mMean).toFixed(1),
            WeatherUtils.msToKnots(item.uncertainty25_75[0]).toFixed(1),
            WeatherUtils.msToKnots(item.uncertainty25_75[1]).toFixed(1),
            WeatherUtils.msToKnots(item.uncertainty5_95[0]).toFixed(1),
            WeatherUtils.msToKnots(item.uncertainty5_95[1]).toFixed(1),
            Math.round(item.windDirectionMean).toString(),
            `${item.windDirectionUncertainty[0]}°/+${item.windDirectionUncertainty[1]}°`
          ];
        });

        autoTable(pdf, {
          startY: y,
          head: [ensHeaders],
          body: ensData,
          margin: { left: margin, right: margin },
          styles: { fontSize: 7, cellPadding: 2, lineColor: [229, 231, 235], lineWidth: 0.1, halign: 'center' },
          headStyles: { fillColor: COLORS.sectionEnsemble, textColor: COLORS.white, fontStyle: 'bold', fontSize: 7 },
          alternateRowStyles: { fillColor: [254, 242, 242] },
          columnStyles: { 0: { halign: 'left', cellWidth: 24 } }
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        y = (pdf as any).lastAutoTable.finalY + 10;
      }

      // ===== PIEDS DE PAGE =====
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const totalPages = (pdf as any).internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        addPageFooter(pdf, i, totalPages);
      }

      const fileName = `${L.fileName}-${currentDate!.toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);

    } catch (error) {
      console.error('PDF generation error:', error);
      alert(L.errorGeneration);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // ========== RENDU MODAL ==========
  const sectionItems = [
    { key: 'realTime' as const, label: L.realTimeLabel, icon: <Activity className="w-5 h-5 text-slate-600" />, desc: L.realTimeDesc },
    { key: 'wind' as const, label: L.windLabel, icon: <Wind className="w-5 h-5 text-blue-600" />, desc: `${weatherData.wind.length} ${L.points}` },
    { key: 'waves' as const, label: L.wavesLabel, icon: <Waves className="w-5 h-5 text-cyan-600" />, desc: `${weatherData.waves.length} ${L.points}` },
    { key: 'currents' as const, label: L.currentsLabel, icon: <Navigation className="w-5 h-5 text-purple-600" />, desc: `${weatherData.currents.length} ${L.points}` },
    { key: 'waterLevel' as const, label: L.waterLevelLabel, icon: <TrendingUp className="w-5 h-5 text-emerald-600" />, desc: `${weatherData.waterLevel.length} ${L.points}` },
    { key: 'ensemble' as const, label: L.ensembleLabel, icon: <BarChart3 className="w-5 h-5 text-red-600" />, desc: `${weatherData.ensemble.length} ${L.pts} (31 ${L.members})` },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* En-tête */}
        <div className="sticky top-0 bg-gradient-to-r from-slate-900 to-slate-800 p-5 rounded-t-xl z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-white/10 rounded-lg p-2">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">{L.modalTitle}</h2>
                <p className="text-sm text-slate-300">{platformName}</p>
              </div>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Infos */}
          <div className="bg-slate-50 rounded-lg p-4 mb-6 border border-slate-200">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="font-semibold text-slate-700">{L.position}:</span> <span className="text-slate-600">{formatCoordinates(platformCoordinates.lat, platformCoordinates.lng)}</span></div>
              <div><span className="font-semibold text-slate-700">Date:</span> <span className="text-slate-600">{formatDate(currentDate!)}</span></div>
              <div><span className="font-semibold text-slate-700">{L.forecast}:</span> <span className="text-slate-600">{L.forecastValue}</span></div>
              <div><span className="font-semibold text-slate-700">{L.resolution}:</span> <span className="text-slate-600">{L.resolutionValue}</span></div>
            </div>
          </div>

          {/* Option graphiques */}
          <div className="mb-5 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center space-x-3">
            <input type="checkbox" id="includeCharts" checked={includeCharts}
              onChange={(e) => setIncludeCharts(e.target.checked)} className="w-4 h-4 text-blue-600 rounded" />
            <BarChart3 className="w-5 h-5 text-amber-600" />
            <label htmlFor="includeCharts" className="flex-1 text-sm font-medium text-amber-800">
              {L.includeCharts}
            </label>
          </div>

          {/* Sections */}
          <h3 className="font-semibold text-slate-800 mb-3 text-sm">{L.sections}</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
            {sectionItems.map(item => (
              <div key={item.key}
                className={`flex items-center space-x-2 p-3 border rounded-lg cursor-pointer transition-all ${
                  selectedSections[item.key] ? 'bg-blue-50 border-blue-300 shadow-sm' : 'bg-white border-gray-200 opacity-50'
                }`}
                onClick={() => toggleSection(item.key)}>
                <input type="checkbox" checked={selectedSections[item.key]} readOnly className="w-3.5 h-3.5 text-blue-600 rounded pointer-events-none" />
                {item.icon}
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-gray-800 truncate">{item.label}</div>
                  <div className="text-xs text-gray-500">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Aperçu temps réel */}
          {realTimeData && (
            <div className="mb-4">
              <h3 className="font-semibold text-slate-800 mb-3 text-sm">{L.previewTitle}</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <div className="flex items-center space-x-1 mb-1">
                    <Wind className="w-3.5 h-3.5 text-green-600" />
                    <span className="text-xs font-semibold text-green-800">{L.wind10mLabel}</span>
                  </div>
                  <div className="text-lg font-bold text-green-700">
                    {WeatherUtils.msToKnots(realTimeData.wind[0].windSpeed10m).toFixed(1)} <span className="text-xs">kt</span>
                  </div>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex items-center space-x-1 mb-1">
                    <Waves className="w-3.5 h-3.5 text-blue-600" />
                    <span className="text-xs font-semibold text-blue-800">{L.wavesHsLabel}</span>
                  </div>
                  <div className="text-lg font-bold text-blue-700">
                    {realTimeData.waves[0].significantHeight.toFixed(2)} <span className="text-xs">m</span>
                  </div>
                </div>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                  <div className="flex items-center space-x-1 mb-1">
                    <Navigation className="w-3.5 h-3.5 text-purple-600" />
                    <span className="text-xs font-semibold text-purple-800">{L.currentLabel}</span>
                  </div>
                  <div className="text-lg font-bold text-purple-700">
                    {realTimeData.currents[0].totalSpeed.toFixed(3)} <span className="text-xs">m/s</span>
                  </div>
                </div>
                <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-3">
                  <div className="flex items-center space-x-1 mb-1">
                    <Thermometer className="w-3.5 h-3.5 text-cyan-600" />
                    <span className="text-xs font-semibold text-cyan-800">{L.airSeaLabel}</span>
                  </div>
                  <div className="text-lg font-bold text-cyan-700">
                    {realTimeData.wind[0].airTemperature.toFixed(1)}° <span className="text-xs">/ {realTimeData.wind[0].seaTemperature.toFixed(1)}°C</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-5 rounded-b-xl">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">
              {Object.values(selectedSections).filter(Boolean).length} {L.sectionsSelected}
            </p>
            <div className="flex space-x-3">
              <button onClick={onClose}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                {L.cancel}
              </button>
              <button onClick={generatePDF} disabled={isGeneratingPDF}
                className="flex items-center space-x-2 px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 disabled:bg-slate-400 transition-colors text-sm font-medium">
                {isGeneratingPDF ? (
                  <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div><span>{L.generating}</span></>
                ) : (
                  <><Download className="w-4 h-4" /><span>{L.generate}</span></>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

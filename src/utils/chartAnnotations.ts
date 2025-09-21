/**
 * Utilitaire pour générer des annotations de fond alternées par jour sur les graphiques
 */
export const generateDayAlternatingAnnotations = (data: Array<{ timestamp: string }>) => {
  const annotations: Record<string, {
    type: 'box';
    xMin: number;
    xMax: number;
    backgroundColor: string;
    borderColor: string;
    borderWidth: number;
    drawTime: 'beforeDatasetsDraw';
  }> = {};
  
  if (!data || data.length === 0) return annotations;
  
  // Grouper les données par jour
  const dayGroups: { [key: string]: number[] } = {};
  
  data.forEach((item, index) => {
    const date = new Date(item.timestamp);
    const dayKey = date.toDateString(); // "Fri Sep 21 2025"
    
    if (!dayGroups[dayKey]) {
      dayGroups[dayKey] = [];
    }
    dayGroups[dayKey].push(index);
  });
  
  const days = Object.keys(dayGroups);
  
  // Créer des annotations pour chaque jour avec alternance de couleurs
  days.forEach((dayKey, dayIndex) => {
    const indices = dayGroups[dayKey];
    const startIndex = Math.min(...indices);
    const endIndex = Math.max(...indices);
    
    // Alternance : jour actuel (index 0) = gris clair, jour suivant = blanc, etc.
    const isGray = dayIndex % 2 === 0; // Jours pairs = gris clair, impairs = blanc
    
    if (isGray) {
      annotations[`day-${dayIndex}`] = {
        type: 'box',
        xMin: startIndex - 0.5,
        xMax: endIndex + 0.5,
        backgroundColor: 'rgba(156, 163, 175, 0.1)', // Gris clair avec transparence
        borderColor: 'transparent',
        borderWidth: 0,
        drawTime: 'beforeDatasetsDraw', // Dessiner avant les datasets
      };
    }
    // Les jours blancs n'ont pas besoin d'annotation (fond blanc par défaut)
  });
  
  return annotations;
};
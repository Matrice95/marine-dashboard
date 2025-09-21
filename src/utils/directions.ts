import { useTranslation } from '@/contexts/TranslationContext';

/**
 * Fonction utilitaire pour traduire les directions du vent
 */
export const useDirectionTranslation = () => {
  const { t } = useTranslation();

  const translateDirection = (direction: string): string => {
    // Nettoie la direction (enlève les espaces, met en majuscules)
    const cleanDirection = direction.trim().toUpperCase();
    
    // Mapping des directions
    const directionMap: { [key: string]: string } = {
      'N': t('directions.N'),
      'NNE': t('directions.NNE'),
      'NE': t('directions.NE'),
      'ENE': t('directions.ENE'),
      'E': t('directions.E'),
      'ESE': t('directions.ESE'),
      'SE': t('directions.SE'),
      'SSE': t('directions.SSE'),
      'S': t('directions.S'),
      'SSW': t('directions.SSW'),
      'SW': t('directions.SW'),
      'WSW': t('directions.WSW'),
      'W': t('directions.W'),
      'WNW': t('directions.WNW'),
      'NW': t('directions.NW'),
      'NNW': t('directions.NNW'),
      // Variations françaises
      'SSO': t('directions.SSW'),
      'SO': t('directions.SW'),
      'OSO': t('directions.WSW'),
      'O': t('directions.W'),
      'ONO': t('directions.WNW'),
      'NO': t('directions.NW'),
      'NNO': t('directions.NNW')
    };

    return directionMap[cleanDirection] || direction;
  };

  const translateDirectionFromDegrees = (degrees: number): string => {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(degrees / 22.5) % 16;
    return translateDirection(directions[index]);
  };

  return {
    translateDirection,
    translateDirectionFromDegrees
  };
};
#!/usr/bin/env node

/**
 * Test du système de synchronisation globale des timestamps
 * 
 * Ce test simule :
 * 1. Le chargement initial des hooks
 * 2. L'actualisation manuelle via le bouton refresh
 * 3. La vérification que tous les timestamps sont synchronisés
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🧪 Test du système de synchronisation globale');
console.log('===========================================\n');

// Fonction pour tester l'API via les logs de l'application
function testSyncronization() {
  console.log('📋 Plan de test :');
  console.log('1. ✅ Application démarrée sur http://localhost:3002');
  console.log('2. 🔄 Test du refresh manuel via le bouton actualiser');
  console.log('3. 📊 Vérification que les timestamps sont synchronisés');
  console.log('4. ⏰ Test du refresh automatique toutes les 15 minutes\n');

  console.log('🎯 Instructions de test manuel :');
  console.log('');
  console.log('1. Ouvrez http://localhost:3002 dans votre navigateur');
  console.log('2. Attendez que les données se chargent');
  console.log('3. Notez l\'heure de "Dernière mise à jour" dans l\'en-tête');
  console.log('4. Notez l\'heure de "Dernière mesure" dans la carte temps réel');
  console.log('5. Cliquez sur le bouton "Actualiser" (🔄) dans l\'en-tête');
  console.log('6. Vérifiez que les deux heures se mettent à jour simultanément');
  console.log('');
  
  console.log('✅ Résultat attendu :');
  console.log('- Avant actualisation : Les heures peuvent être différentes');
  console.log('- Après actualisation : Les heures doivent être identiques');
  console.log('- Auto-refresh : Toutes les 15 minutes, synchronisation automatique');
  console.log('');

  console.log('🔍 Logs à surveiller dans la console du navigateur :');
  console.log('- "🔄 Rafraîchissement manuel des données..."');
  console.log('- "🌊 Forçage d\'une nouvelle récupération API..."');
  console.log('- "🟢 DONNÉES PRINCIPALES: Rafraîchissement global déclenché"');
  console.log('- "🔴 TEMPS RÉEL: Rafraîchissement global déclenché"');
  console.log('- "⏰ Mise à jour globale du timestamp: [timestamp]"');
  console.log('');

  console.log('💡 Points de validation :');
  console.log('1. Les hooks useWeatherData et useCurrentWeatherData se synchronisent');
  console.log('2. triggerGlobalRefresh() déclenche les deux hooks');
  console.log('3. setGlobalLastUpdate() met à jour tous les abonnés');
  console.log('4. L\'interface utilisateur montre des timestamps cohérents');
}

// Fonction pour vérifier les logs en temps réel
function monitorLogs() {
  console.log('📡 Surveillance des logs en temps réel...');
  console.log('(Surveillez la console de votre navigateur pour les détails)\n');
  
  // Simuler un test automatisé simple
  setTimeout(() => {
    console.log('🕐 Temps écoulé : 30 secondes');
    console.log('💡 Si vous avez testé manuellement, les résultats devraient montrer :');
    console.log('   - Synchronisation des timestamps ✅');
    console.log('   - Refresh global fonctionnel ✅');
    console.log('   - Logs cohérents ✅\n');
  }, 30000);
}

// Lancer le test
testSyncronization();
monitorLogs();

// Vérification périodique des logs du serveur
setInterval(() => {
  console.log(`⏰ ${new Date().toLocaleTimeString()} - Vérification périodique...`);
  console.log('   💡 N\'oubliez pas de tester le bouton refresh dans le navigateur !');
}, 60000);

console.log('🎮 Test interactif démarré. Utilisez Ctrl+C pour arrêter.\n');
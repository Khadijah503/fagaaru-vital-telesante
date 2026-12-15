/**
 * Configuration des clés API - Fichier d'exemple
 *
 * ⚠️ INSTRUCTIONS :
 * 1. Copiez ce fichier et renommez-le en "api.ts"
 * 2. Remplacez les valeurs placeholder par vos vraies clés API
 * 3. Ne commitez JAMAIS le fichier api.ts sur git
 */

export const API_CONFIG = {
  /**
   * Token API Healthsites.io (v3)
   *
   * Pour obtenir votre token gratuit :
   * 1. Visitez https://healthsites.io/enrollment/form
   * 2. Remplissez le formulaire d'inscription
   * 3. Vous recevrez votre token par email
   * 4. Remplacez 'YOUR_API_TOKEN_HERE' par votre token
   */
  HEALTHSITES_TOKEN: 'YOUR_API_TOKEN_HERE',

  /**
   * Clé API Google Gemini
   *
   * Pour obtenir votre clé API :
   * 1. Visitez https://makersuite.google.com/app/apikey
   * 2. Créez une nouvelle clé API
   * 3. Ajoutez-la dans votre fichier .env comme EXPO_PUBLIC_GEMINI_API_KEY
   */
  GEMINI_API_KEY: process.env.EXPO_PUBLIC_GEMINI_API_KEY || '',
};

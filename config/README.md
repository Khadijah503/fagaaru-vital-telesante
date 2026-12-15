# Configuration des API

Ce dossier contient les clés API pour Fagaaru Vital.

## 🔐 Sécurité

Le fichier `api.ts` contient vos clés API privées et **ne doit jamais être partagé** ou commité sur git. Il est automatiquement ignoré par `.gitignore`.

## 📝 Configuration

### 1. Créer votre fichier de configuration

Le fichier `api.ts` a déjà été créé pour vous. Ouvrez-le et modifiez les valeurs.

### 2. Obtenir votre token Healthsites.io (GRATUIT)

**Étapes :**

1. Allez sur : **https://healthsites.io/enrollment/form**
2. Remplissez le formulaire d'inscription avec vos informations
3. Vous recevrez un email avec votre **token API**
4. Copiez le token

### 3. Ajouter le token dans le fichier

Ouvrez `config/api.ts` et remplacez :

```typescript
HEALTHSITES_TOKEN: 'YOUR_API_TOKEN_HERE',
```

Par :

```typescript
HEALTHSITES_TOKEN: 'votre_vrai_token_ici',
```

### 4. Redémarrer l'application

Arrêtez et relancez le serveur Expo :

```bash
npm start
```

## ✅ Vérification

Une fois configuré, l'application devrait :
- Charger les vrais établissements de santé du Sénégal
- Afficher les données depuis l'API healthsites.io
- Mettre en cache les résultats pour 24h

Si le token n'est pas configuré, l'application affichera automatiquement les données de démonstration avec un message d'avertissement.

## 🔄 Partage du projet

Si vous partagez ce projet avec d'autres développeurs :
1. Ils devront créer leur propre compte sur healthsites.io
2. Ils devront configurer leur propre `config/api.ts`
3. Le fichier `config/api.example.ts` sert de template pour eux

## 📚 Références

- **Healthsites.io** : https://healthsites.io
- **Inscription API** : https://healthsites.io/enrollment/form
- **Documentation API v3** : https://healthsites.io/api/docs/

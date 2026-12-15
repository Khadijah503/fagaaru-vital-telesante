'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';
import {
  getPreventionContent,
  createPreventionContent,
  updatePreventionContent,
} from '@/lib/api';

const SENEGAL_REGIONS = [
  'Dakar', 'Thiès', 'Saint-Louis', 'Kaolack', 'Ziguinchor',
  'Diourbel', 'Louga', 'Tambacounda', 'Fatick', 'Kolda',
  'Matam', 'Kaffrine', 'Kédougou', 'Sédhiou'
];

export default function PreventionEditPage() {
  const router = useRouter();
  const params = useParams();
  const isNew = params.id === 'new';

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    disease: 'malaria',
    title: '',
    description: '',
    symptoms: '',
    transmissionModes: '',
    preventionTips: '',
    imageUrl: '',
    targetRegions: [] as string[],
    priority: 'normal',
    published: false,
  });

  useEffect(() => {
    if (!isNew) {
      loadContent();
    }
  }, [isNew]);

  const loadContent = async () => {
    try {
      const content = await getPreventionContent(params.id as string);
      setFormData({
        disease: content.disease,
        title: content.title,
        description: content.description,
        symptoms: content.symptoms.join(', '),
        transmissionModes: content.transmissionModes.join(', '),
        preventionTips: content.preventionTips.join(', '),
        imageUrl: content.imageUrl || '',
        targetRegions: content.targetRegions || [],
        priority: content.priority,
        published: content.published,
      });
    } catch (error) {
      console.error('Error loading content:', error);
      alert('Erreur lors du chargement du contenu');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const data = {
        disease: formData.disease,
        title: formData.title,
        description: formData.description,
        symptoms: formData.symptoms.split(',').map(s => s.trim()).filter(Boolean),
        transmissionModes: formData.transmissionModes.split(',').map(s => s.trim()).filter(Boolean),
        preventionTips: formData.preventionTips.split(',').map(s => s.trim()).filter(Boolean),
        imageUrl: formData.imageUrl || null,
        targetRegions: formData.targetRegions.length > 0 ? formData.targetRegions : null,
        priority: formData.priority,
        published: formData.published,
      };

      if (isNew) {
        await createPreventionContent(data);
      } else {
        await updatePreventionContent(params.id as string, data);
      }

      router.push('/prevention');
    } catch (error) {
      console.error('Error saving content:', error);
      alert('Erreur lors de l\'enregistrement');
    } finally {
      setSaving(false);
    }
  };

  const toggleRegion = (region: string) => {
    if (formData.targetRegions.includes(region)) {
      setFormData({
        ...formData,
        targetRegions: formData.targetRegions.filter(r => r !== region),
      });
    } else {
      setFormData({
        ...formData,
        targetRegions: [...formData.targetRegions, region],
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/prevention">
          <Button variant="outline" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isNew ? 'Nouveau Contenu Préventif' : 'Modifier le Contenu'}
          </h1>
          <p className="text-gray-600 mt-1">Remplissez les informations ci-dessous</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Informations de Base</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Maladie */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Maladie *
              </label>
              <select
                value={formData.disease}
                onChange={(e) => setFormData({ ...formData, disease: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                required
              >
                <option value="malaria">Paludisme</option>
                <option value="dengue">Dengue</option>
                <option value="cholera">Choléra</option>
                <option value="covid19">COVID-19</option>
              </select>
            </div>

            {/* Titre */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Titre *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Ex: Prévention du Paludisme"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                rows={3}
                placeholder="Description courte de la maladie"
              />
            </div>

            {/* Symptômes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Symptômes (séparés par des virgules)
              </label>
              <textarea
                value={formData.symptoms}
                onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                rows={2}
                placeholder="Fièvre, Frissons, Maux de tête"
              />
            </div>

            {/* Modes de transmission */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Modes de Transmission (séparés par des virgules)
              </label>
              <textarea
                value={formData.transmissionModes}
                onChange={(e) => setFormData({ ...formData, transmissionModes: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                rows={2}
                placeholder="Piqûre de moustique, Contact avec eau contaminée"
              />
            </div>

            {/* Conseils de prévention */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Conseils de Prévention (séparés par des virgules)
              </label>
              <textarea
                value={formData.preventionTips}
                onChange={(e) => setFormData({ ...formData, preventionTips: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                rows={3}
                placeholder="Utiliser une moustiquaire, Éliminer les eaux stagnantes"
              />
            </div>

            {/* URL Image */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                URL de l'image (optionnel)
              </label>
              <input
                type="url"
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="https://..."
              />
            </div>

            {/* Priorité */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Priorité
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="low">Basse</option>
                <option value="normal">Normale</option>
                <option value="high">Élevée</option>
                <option value="critical">Critique</option>
              </select>
            </div>

            {/* Régions ciblées */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Régions Ciblées (vide = national)
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {SENEGAL_REGIONS.map((region) => (
                  <label
                    key={region}
                    className="flex items-center space-x-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={formData.targetRegions.includes(region)}
                      onChange={() => toggleRegion(region)}
                      className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                    />
                    <span className="text-sm">{region}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Publié */}
            <div>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.published}
                  onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                  className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                />
                <span className="text-sm font-medium text-gray-700">Publier ce contenu</span>
              </label>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-4">
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Enregistrement...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Enregistrer
                  </>
                )}
              </Button>
              <Link href="/prevention">
                <Button type="button" variant="outline">
                  Annuler
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}

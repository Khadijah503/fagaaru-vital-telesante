'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { getPreventionContents, deletePreventionContent } from '@/lib/api';

export default function PreventionPage() {
  const [contents, setContents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadContents = async () => {
    try {
      const data = await getPreventionContents();
      setContents(data);
    } catch (error) {
      console.error('Error fetching prevention contents:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContents();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce contenu?')) return;

    try {
      await deletePreventionContent(id);
      setContents(contents.filter(c => c.id !== id));
    } catch (error) {
      console.error('Error deleting content:', error);
      alert('Erreur lors de la suppression');
    }
  };

  const getDiseaseLabel = (disease: string) => {
    const labels: Record<string, string> = {
      malaria: 'Paludisme',
      dengue: 'Dengue',
      cholera: 'Choléra',
      covid19: 'COVID-19',
    };
    return labels[disease] || disease;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
      case 'critical':
        return 'bg-red-100 text-red-800';
      case 'normal':
        return 'bg-blue-100 text-blue-800';
      case 'low':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des contenus...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion Contenu Préventif</h1>
          <p className="text-gray-600 mt-1">Créer et gérer les fiches de prévention</p>
        </div>
        <Link href="/prevention/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Nouveau Contenu
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Fiches de Prévention ({contents.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {contents.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">Aucun contenu de prévention</p>
              <Link href="/prevention/new">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Créer le premier contenu
                </Button>
              </Link>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Maladie</TableHead>
                  <TableHead>Titre</TableHead>
                  <TableHead>Régions Ciblées</TableHead>
                  <TableHead>Priorité</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contents.map((content) => (
                  <TableRow key={content.id}>
                    <TableCell className="font-medium">
                      {getDiseaseLabel(content.disease)}
                    </TableCell>
                    <TableCell>{content.title}</TableCell>
                    <TableCell>
                      {content.targetRegions ? (
                        <span className="text-sm">
                          {Array.isArray(content.targetRegions)
                            ? content.targetRegions.join(', ')
                            : typeof content.targetRegions === 'string'
                            ? JSON.parse(content.targetRegions).join(', ')
                            : content.targetRegions}
                        </span>
                      ) : (
                        <Badge variant="secondary">National</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={getPriorityColor(content.priority)}>
                        {content.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {content.published ? (
                        <Badge className="bg-green-100 text-green-800">Publié</Badge>
                      ) : (
                        <Badge variant="outline">Brouillon</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/prevention/${content.id}`}>
                          <Button variant="outline" size="sm">
                            <Pencil className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(content.id)}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

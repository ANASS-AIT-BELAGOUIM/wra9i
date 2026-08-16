import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, ScrollView, StyleSheet } from 'react-native';

import { AppHeader, Screen, StateView } from '@/components';
import { useDocuments } from '@/context/DocumentContext';
import { useVehicle } from '@/context/VehicleContext';
import { spacing } from '@/theme';
import type { RootStackParamList } from '@/types';

import { DocumentForm } from './DocumentForm';

type Props = NativeStackScreenProps<RootStackParamList, 'EditDocument'>;

export function EditDocumentScreen({ navigation, route }: Props) {
  const { documents, updateDocument } = useDocuments();
  const { vehicles } = useVehicle();
  const document = documents.find((item) => item.id === route.params.documentId);

  if (!document) {
    return (
      <Screen>
        <StateView
          actionLabel="Retour"
          description="Ce document a peut-être été supprimé."
          onAction={() => navigation.goBack()}
          title="Document introuvable"
          tone="error"
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Modifier le document"
        align="center"
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <DocumentForm
          initial={document}
          onCancel={() => navigation.goBack()}
          onPermissionRequired={() => navigation.navigate('CameraGalleryPermission', { returnToForm: true })}
          onSubmit={async (values) => {
            try {
              await updateDocument(document.id, values);
              Alert.alert('Document mis à jour', 'Les modifications sont enregistrées.');
              navigation.goBack();
            } catch {
              Alert.alert(
                'Enregistrement impossible',
                'Vos données précédentes sont conservées. Réessayez.',
              );
            }
          }}
          vehicles={vehicles}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: 60,
  },
});

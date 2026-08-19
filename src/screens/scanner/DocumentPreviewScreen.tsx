import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components';
import { generatePdfFromPages, type ScannedPage } from '@/services/pdfService';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'DocumentPreview'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PREVIEW_WIDTH = SCREEN_WIDTH * 0.86;
const PREVIEW_HEIGHT = PREVIEW_WIDTH * 1.35;

type FilterOption = {
  id: ScannedPage['filterMode'];
  label: string;
  icon: string;
};

const FILTER_OPTIONS: FilterOption[] = [
  { id: 'auto', label: 'Automatique', icon: 'sparkles-outline' },
  { id: 'document', label: 'Document', icon: 'document-text-outline' },
  { id: 'bw', label: 'Noir & Blanc', icon: 'contrast-outline' },
  { id: 'original', label: 'Original', icon: 'image-outline' },
];

export function DocumentPreviewScreen({ navigation, route }: Props) {
  const {
    pages: initialPages,
    currentPageIndex: initialPageIndex = 0,
    returnToForm,
    onScanComplete,
  } = route.params;

  const [pages, setPages] = useState<ScannedPage[]>(initialPages);
  const [activePageIndex, setActivePageIndex] = useState(
    Math.min(initialPageIndex, Math.max(0, initialPages.length - 1)),
  );
  const [generating, setGenerating] = useState(false);

  const currentPage = pages[activePageIndex] || pages[0];

  const handleSetFilter = (filterMode: ScannedPage['filterMode']) => {
    void Haptics.selectionAsync();
    setPages((prev) =>
      prev.map((p, idx) =>
        idx === activePageIndex ? { ...p, filterMode } : p,
      ),
    );
  };

  const handleAddPage = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate('DocumentScanner', {
      existingPages: pages,
      pageIndex: pages.length,
      returnToForm,
      onScanComplete,
    });
  };

  const handleDeletePage = () => {
    if (pages.length <= 1) {
      Alert.alert(
        'Supprimer la page',
        'Voulez-vous annuler et recommencer le scan ?',
        [
          { text: 'Non', style: 'cancel' },
          {
            text: 'Recommencer',
            style: 'destructive',
            onPress: () => navigation.navigate('DocumentScanner', { returnToForm, onScanComplete }),
          },
        ],
      );
      return;
    }

    Alert.alert(
      'Supprimer cette page',
      `Êtes-vous sûr de vouloir supprimer la page ${activePageIndex + 1} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            const updated = pages.filter((_, idx) => idx !== activePageIndex);
            setPages(updated);
            setActivePageIndex((prev) => Math.max(0, prev - 1));
          },
        },
      ],
    );
  };

  const handleRecropPage = () => {
    if (!currentPage) return;
    navigation.navigate('DocumentCrop', {
      imageUri: currentPage.uri,
      pageIndex: activePageIndex,
      existingPages: pages,
      returnToForm,
      onScanComplete,
    });
  };

  const handleGeneratePdfAndFinish = async () => {
    if (pages.length === 0 || generating) return;
    setGenerating(true);

    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      const pdfResult = await generatePdfFromPages(pages, 'Document_Numerise');

      if (onScanComplete) {
        onScanComplete(pdfResult.name, pdfResult.uri);
      }

      // Navigate back to the Add Document or Edit Document screen with the generated PDF
      if (returnToForm) {
        navigation.navigate('AddDocument');
      } else {
        navigation.popToTop();
      }
    } catch (err) {
      console.warn('PDF generation error:', err);
      Alert.alert('Erreur', 'Impossible de générer le fichier PDF.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <AppHeader
        align="center"
        onBack={() => navigation.goBack()}
        title="Aperçu du scan"
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Multipage thumbnail pager */}
        {pages.length > 1 ? (
          <View style={styles.pagerContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbnailList}
            >
              {pages.map((page, index) => (
                <Pressable
                  key={page.id}
                  onPress={() => {
                    void Haptics.selectionAsync();
                    setActivePageIndex(index);
                  }}
                  style={[
                    styles.thumbnailWrap,
                    index === activePageIndex && styles.thumbnailWrapActive,
                  ]}
                >
                  <Image source={{ uri: page.uri }} style={styles.thumbnailImage} />
                  <View style={[styles.thumbnailBadge, index === activePageIndex && styles.thumbnailBadgeActive]}>
                    <Text style={styles.thumbnailBadgeText}>{index + 1}</Text>
                  </View>
                </Pressable>
              ))}

              <Pressable onPress={handleAddPage} style={styles.addPageThumbBtn}>
                <Ionicons name="add-circle-outline" size={24} color={colors.primary} />
                <Text style={styles.addPageThumbText}>+ Page</Text>
              </Pressable>
            </ScrollView>
          </View>
        ) : null}

        {/* Current Page Preview Card */}
        <View style={styles.previewCard}>
          <Image
            source={{ uri: currentPage?.uri }}
            style={[
              styles.previewImage,
              currentPage?.filterMode === 'bw' && styles.filterBw,
              currentPage?.filterMode === 'document' && styles.filterDocument,
              currentPage?.filterMode === 'auto' && styles.filterAuto,
            ]}
            resizeMode="contain"
          />

          <View style={styles.pageMetaBar}>
            <Text style={styles.pageMetaText}>
              Page {activePageIndex + 1} sur {pages.length}
            </Text>
            <View style={styles.pageActions}>
              <Pressable onPress={handleRecropPage} style={styles.pageActionBtn}>
                <Ionicons name="crop-outline" size={18} color={colors.primary} />
                <Text style={styles.pageActionText}>Recadrer</Text>
              </Pressable>
              <Pressable onPress={handleDeletePage} style={styles.pageActionBtn}>
                <Ionicons name="trash-outline" size={18} color={colors.danger} />
                <Text style={[styles.pageActionText, { color: colors.danger }]}>Supprimer</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Filter Mode Selector */}
        <View style={styles.filterSection}>
          <Text style={styles.sectionLabel}>Traitement de l'image :</Text>
          <View style={styles.filterChipsRow}>
            {FILTER_OPTIONS.map((opt) => {
              const isSelected = (currentPage?.filterMode ?? 'auto') === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => handleSetFilter(opt.id)}
                  style={[styles.filterChip, isSelected && styles.filterChipActive]}
                >
                  <Ionicons
                    name={opt.icon as any}
                    size={16}
                    color={isSelected ? colors.primary : colors.textSecondary}
                  />
                  <Text style={[styles.filterChipText, isSelected && styles.filterChipTextActive]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Multi-page Add Button */}
        <Pressable onPress={handleAddPage} style={styles.addPageActionRow}>
          <Ionicons name="add-circle" size={22} color={colors.primary} />
          <Text style={styles.addPageActionText}>Ajouter une autre page (verso / page suivante)</Text>
        </Pressable>

        {/* Final Validation & PDF Generation */}
        <View style={styles.bottomActions}>
          <Pressable
            disabled={generating}
            onPress={handleGeneratePdfAndFinish}
            style={({ pressed }) => [
              styles.saveBtn,
              pressed && styles.saveBtnPressed,
            ]}
          >
            {generating ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <>
                <Ionicons name="document-text" size={20} color={colors.white} />
                <Text style={styles.saveBtnText}>
                  {pages.length > 1
                    ? `Valider le document (${pages.length} pages PDF)`
                    : 'Valider le document scanné'}
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
    alignItems: 'center',
    gap: spacing.md,
  },
  pagerContainer: {
    width: '100%',
    marginVertical: spacing.xs,
  },
  thumbnailList: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  thumbnailWrap: {
    width: 60,
    height: 80,
    borderRadius: radii.sm,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.border,
    position: 'relative',
    backgroundColor: colors.surface,
  },
  thumbnailWrapActive: {
    borderColor: colors.primary,
    borderWidth: 2.5,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: radii.round,
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnailBadgeActive: {
    backgroundColor: colors.primary,
  },
  thumbnailBadgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  addPageThumbBtn: {
    width: 60,
    height: 80,
    borderRadius: radii.sm,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: colors.primarySoft,
  },
  addPageThumbText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: colors.primary,
  },
  previewCard: {
    width: PREVIEW_WIDTH,
    height: PREVIEW_HEIGHT,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.xs,
  },
  previewImage: {
    width: '100%',
    height: '88%',
    borderRadius: radii.sm,
  },
  filterAuto: {
    opacity: 0.98,
  },
  filterDocument: {
    opacity: 1,
  },
  filterBw: {
    opacity: 0.95,
  },
  pageMetaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  pageMetaText: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    fontWeight: typography.weights.semibold,
  },
  pageActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  pageActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pageActionText: {
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
  },
  filterSection: {
    width: '100%',
    gap: spacing.xs,
  },
  sectionLabel: {
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
    color: colors.text,
  },
  filterChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.round,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  filterChipText: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  filterChipTextActive: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
  },
  addPageActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    width: '100%',
    justifyContent: 'center',
  },
  addPageActionText: {
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
  },
  bottomActions: {
    width: '100%',
    marginTop: spacing.xs,
  },
  saveBtn: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radii.round,
  },
  saveBtnPressed: {
    opacity: 0.85,
  },
  saveBtnText: {
    color: colors.white,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
});

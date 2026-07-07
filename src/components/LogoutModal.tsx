import { AppConfirmModal } from './AppConfirmModal';
import { colors } from '@/theme';

type LogoutModalProps = {
  onCancel: () => void;
  onConfirm: () => void;
  visible: boolean;
};

export function LogoutModal({
  onCancel,
  onConfirm,
  visible,
}: LogoutModalProps) {
  return (
    <AppConfirmModal
      visible={visible}
      title="Déconnexion"
      description="Êtes-vous sûr de vouloir vous déconnecter ? Vous devrez vous reconnecter pour accéder à vos données cloud (fonctionnalité future)."
      iconName="log-out-outline"
      iconColor={colors.primary}
      iconBackgroundColor={colors.primarySoft}
      confirmText="Déconnexion"
      confirmButtonVariant="primary"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}

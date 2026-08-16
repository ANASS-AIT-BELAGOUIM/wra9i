import type { VehicleType } from '@/types/models';

export type DocumentTypeDefinition = {
  id: string;
  name: string;
  requiresExpirationDate: boolean;
  vehicleTypes: VehicleType[];
};

export const documentTypeDefinitions: DocumentTypeDefinition[] = [
  // Voiture personnelle
  {
    id: 'assurance',
    name: 'Assurance automobile',
    requiresExpirationDate: true,
    vehicleTypes: ['personal_car', 'taxi', 'truck'],
  },
  {
    id: 'assurance_moto',
    name: 'Assurance moto',
    requiresExpirationDate: true,
    vehicleTypes: ['motorcycle'],
  },
  {
    id: 'controle_technique',
    name: 'Contrôle technique',
    requiresExpirationDate: true,
    vehicleTypes: ['personal_car', 'taxi', 'truck', 'motorcycle'],
  },
  {
    id: 'vignette',
    name: 'Taxe spéciale annuelle / Vignette',
    requiresExpirationDate: true,
    vehicleTypes: ['personal_car'],
  },
  {
    id: 'vignette_transport',
    name: 'Taxe / Vignette',
    requiresExpirationDate: true,
    vehicleTypes: ['taxi', 'truck', 'motorcycle'],
  },
  {
    id: 'carte_grise',
    name: "Carte grise / Certificat d'immatriculation",
    requiresExpirationDate: false,
    vehicleTypes: ['personal_car'],
  },
  {
    id: 'carte_grise_short',
    name: 'Carte grise',
    requiresExpirationDate: false,
    vehicleTypes: ['taxi', 'truck', 'motorcycle'],
  },
  {
    id: 'permis_conduire',
    name: 'Permis de conduire',
    requiresExpirationDate: true,
    vehicleTypes: ['personal_car', 'taxi', 'truck', 'motorcycle'],
  },
  {
    id: 'autorisation_taxi',
    name: 'Documents / autorisations spécifiques au taxi',
    requiresExpirationDate: true,
    vehicleTypes: ['taxi'],
  },
  {
    id: 'autorisation_transport',
    name: 'Documents / autorisations spécifiques au transport',
    requiresExpirationDate: true,
    vehicleTypes: ['truck'],
  },
];

/**
 * Returns available document types for a specific vehicle type.
 * If vehicleType is undefined, returns all document types.
 */
export function getDocumentTypesForVehicleType(
  vehicleType?: VehicleType,
): DocumentTypeDefinition[] {
  if (!vehicleType) return documentTypeDefinitions;
  return documentTypeDefinitions.filter((docDef) =>
    docDef.vehicleTypes.includes(vehicleType),
  );
}

/**
 * Gets definition for a document by name or id.
 */
export function getDocumentTypeDefinition(
  docTypeNameOrId: string,
): DocumentTypeDefinition | undefined {
  if (!docTypeNameOrId) return undefined;
  const target = docTypeNameOrId.trim().toLowerCase();
  return documentTypeDefinitions.find(
    (def) =>
      def.id.toLowerCase() === target || def.name.toLowerCase() === target,
  );
}

/**
 * Checks whether a document type requires an expiration date.
 */
export function doesDocumentTypeRequireExpiration(
  docTypeNameOrId: string,
): boolean {
  if (!docTypeNameOrId) return true;
  const def = getDocumentTypeDefinition(docTypeNameOrId);
  if (def) {
    return def.requiresExpirationDate;
  }
  // Fallback for custom or existing labels containing 'Carte grise'
  const lower = docTypeNameOrId.toLowerCase();
  if (lower.includes('carte grise') || lower.includes('immatriculation')) {
    return false;
  }
  return true;
}

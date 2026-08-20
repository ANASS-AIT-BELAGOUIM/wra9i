import {
  formatLicensePlate,
  isValidLicensePlate,
  parseLicensePlate,
} from '../utils/licensePlate';
import { validateVehicle, DataValidationError } from '../services/dataValidation';
import type { Vehicle } from '../types/models';

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(`Assertion failed: ${msg}`);
}

export function runLicensePlateTests() {
  console.log('🧪 Starting License Plate & Vehicle Tests...');

  // 1. Standard Moroccan Plate
  const p1 = parseLicensePlate('12345 | أ | 34');
  assert(p1.number === '12345', 'p1 number should be 12345');
  assert(p1.arabicLetter === 'أ' || p1.letter === 'A', 'p1 letter should be A/أ');
  assert(p1.province === '34', 'p1 province should be 34');
  assert(p1.format === 'standard', 'p1 format should be standard');
  assert(isValidLicensePlate('12345 | أ | 34', 'standard'), 'p1 should be valid standard');

  // 2. Cyclomoteur Plate: Format 1 Without Arabic Letter [ Numéro ] | [ Province ]
  const p2 = parseLicensePlate('123456 | 12', 'cyclomoteur');
  assert(p2.number === '123456', 'p2 number should be 123456');
  assert(p2.province === '12', 'p2 province should be 12');
  assert(p2.format === 'cyclomoteur', 'p2 format should be cyclomoteur');
  assert(p2.letter === '', 'p2 letter should be empty');
  assert(isValidLicensePlate('123456 | 12', 'cyclomoteur'), 'p2 should be valid cyclomoteur');
  assert(!isValidLicensePlate('123456 | 12', 'standard'), '123456 | 12 should be invalid as standard');

  // 3. Formatting
  const f1 = formatLicensePlate('12345', 'A', '34', 'standard');
  assert(f1 === '12345 | أ | 34', `Formatted standard plate mismatch: ${f1}`);

  const f2 = formatLicensePlate('123456', null, '12', 'cyclomoteur');
  assert(f2 === '123456 | 12', `Formatted cyclomoteur mismatch: ${f2}`);

  // 4. Backward Compatibility for Legacy Plates
  const legacy1 = parseLicensePlate('54321-B-6');
  assert(legacy1.number === '54321', 'legacy1 number should be 54321');
  assert(legacy1.letter === 'B', 'legacy1 letter should be B');
  assert(legacy1.province === '6', 'legacy1 province should be 6');
  assert(isValidLicensePlate('54321-B-6'), 'legacy1 should be valid');

  // 5. Vehicle Validation with Categories
  const existingVehicles: Vehicle[] = [
    {
      id: 'v1',
      type: 'personal_car',
      brand: 'Dacia',
      model: 'Logan',
      licensePlate: '12345 | أ | 34',
      plateFormat: 'standard',
      plateNumber: '12345',
      plateLetter: 'A',
      plateRegion: '34',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    },
  ];

  // Adding valid Motocycle
  validateVehicle(
    {
      type: 'motorcycle',
      vehicleCategory: 'motocycle',
      plateFormat: 'motocycle',
      plateNumber: '67890',
      plateLetter: 'B',
      plateRegion: '6',
      brand: 'Yamaha',
      model: 'TMAX',
      licensePlate: '67890 | ب | 6',
      year: 2023,
      fuelType: 'Essence',
    },
    existingVehicles,
  );

  // Adding valid Cyclomoteur
  validateVehicle(
    {
      type: 'motorcycle',
      vehicleCategory: 'cyclomoteur',
      plateFormat: 'cyclomoteur',
      plateNumber: '998877',
      plateLetter: null,
      plateRegion: '12',
      brand: 'Peugeot Motocycles',
      model: 'Kisbee 50',
      licensePlate: '998877 | 12',
      year: 2022,
      fuelType: 'Essence',
    },
    existingVehicles,
  );

  // Duplicate check
  let duplicateCaught = false;
  try {
    validateVehicle(
      {
        type: 'personal_car',
        plateFormat: 'standard',
        brand: 'Renault',
        model: 'Clio',
        licensePlate: '12345 | أ | 34', // Same plate
        year: 2021,
        fuelType: 'Diesel',
      },
      existingVehicles,
    );
  } catch (err) {
    if (err instanceof DataValidationError) {
      duplicateCaught = true;
    }
  }
  assert(duplicateCaught, 'Duplicate vehicle plate should throw DataValidationError');

  console.log('✅ All License Plate & Vehicle Tests Passed Successfully!');
}

runLicensePlateTests();

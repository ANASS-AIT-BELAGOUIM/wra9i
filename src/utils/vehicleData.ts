export const vehicleBrands = [
  'Renault', 'Peugeot', 'Citroën', 'Dacia', 'Fiat', 'Ford', 'Volkswagen', 'Audi', 'BMW', 'Mercedes-Benz',
  'Opel', 'Seat', 'Skoda', 'Toyota', 'Nissan', 'Hyundai', 'Kia', 'Honda', 'Mazda', 'Suzuki', 'Mitsubishi',
  'Volvo', 'Tesla', 'Porsche', 'Ferrari', 'Lamborghini', 'Jeep', 'Land Rover', 'Mini', 'Lexus', 'Infiniti',
  'Chevrolet', 'GMC', 'Dodge', 'Chrysler', 'Ram', 'Isuzu', 'Iveco', 'MAN', 'Scania', 'Volvo Trucks', 'Fuso',
  'Hino', 'Tata', 'Mahindra', 'BYD', 'Chery', 'Geely', 'MG', 'Great Wall', 'Dongfeng', 'Alfa Romeo', 'Aston Martin',
  'Bentley', 'Bugatti', 'Cadillac', 'Datsun', 'Jaguar', 'Lancia', 'Lotus', 'Maserati', 'McLaren', 'Rolls-Royce', 'Smart', 'Subaru'
].sort();

export const vehicleModels: Record<string, string[]> = {
  'Renault': ['Clio', 'Megane', 'Captur', 'Kadjar', 'Austral', 'Arkana', 'Kangoo', 'Express', 'Master', 'Trafic', 'Talisman', 'Twingo', 'Koleos', 'Espace', 'Zoe'],
  'Peugeot': ['208', '308', '2008', '3008', '5008', 'Partner', 'Boxer', 'Expert', '108', '508', 'Rifter', 'Traveller'],
  'Citroën': ['C3', 'C4', 'C5 Aircross', 'Berlingo', 'Jumpy', 'Jumper', 'C1', 'C3 Aircross', 'C4 Cactus', 'C5 X', 'SpaceTourer'],
  'Dacia': ['Logan', 'Sandero', 'Duster', 'Jogger', 'Spring', 'Dokker', 'Lodgy'],
  'Fiat': ['500', 'Panda', 'Tipo', 'Ducato', 'Fiorino', 'Doblo', '500X', '500L', 'Punto'],
  'Ford': ['Fiesta', 'Focus', 'Puma', 'Kuga', 'Mustang', 'Transit', 'Ranger', 'EcoSport', 'Explorer', 'Tourneo', 'Mondeo'],
  'Volkswagen': ['Golf', 'Polo', 'Tiguan', 'Passat', 'T-Roc', 'T-Cross', 'Touareg', 'Caddy', 'Crafter', 'Transporter', 'Arteon', 'ID.3', 'ID.4'],
  'Audi': ['A1', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'Q2', 'Q3', 'Q5', 'Q7', 'Q8', 'e-tron', 'TT', 'R8'],
  'BMW': ['Série 1', 'Série 2', 'Série 3', 'Série 4', 'Série 5', 'Série 7', 'X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'X7', 'Z4', 'i3', 'i4', 'iX'],
  'Mercedes-Benz': ['Classe A', 'Classe B', 'Classe C', 'Classe E', 'Classe S', 'GLA', 'GLB', 'GLC', 'GLE', 'GLS', 'Classe G', 'Vito', 'Sprinter', 'EQA', 'EQC', 'EQS'],
  'Toyota': ['Yaris', 'Corolla', 'C-HR', 'RAV4', 'Land Cruiser', 'Hilux', 'Aygo', 'Camry', 'Prius', 'Supra', 'Proace'],
  'Nissan': ['Micra', 'Juke', 'Qashqai', 'X-Trail', 'Navara', 'Leaf', 'Ariya', 'Patrol', 'GT-R'],
  'Hyundai': ['i10', 'i20', 'i30', 'Tucson', 'Santa Fe', 'Kona', 'Ioniq', 'Ioniq 5', 'Elantra', 'Palisade'],
  'Kia': ['Picanto', 'Rio', 'Ceed', 'Sportage', 'Sorento', 'Niro', 'EV6', 'Stonic', 'Xceed'],
  'Honda': ['Jazz', 'Civic', 'HR-V', 'CR-V', 'e'],
  'Volvo': ['XC40', 'XC60', 'XC90', 'S60', 'S90', 'V60', 'V90', 'C40'],
  'Tesla': ['Model 3', 'Model Y', 'Model S', 'Model X', 'Cybertruck'],
  'Porsche': ['911', 'Cayenne', 'Macan', 'Panamera', 'Taycan', '718 Boxster', '718 Cayman'],
  'Jeep': ['Renegade', 'Compass', 'Cherokee', 'Grand Cherokee', 'Wrangler', 'Gladiator'],
  'Land Rover': ['Range Rover', 'Range Rover Sport', 'Range Rover Evoque', 'Range Rover Velar', 'Discovery', 'Discovery Sport', 'Defender'],
  'Seat': ['Ibiza', 'Leon', 'Arona', 'Ateca', 'Tarraco'],
  'Skoda': ['Fabia', 'Octavia', 'Superb', 'Kamiq', 'Karoq', 'Kodiaq', 'Enyaq'],
  'Mazda': ['Mazda2', 'Mazda3', 'Mazda6', 'CX-30', 'CX-5', 'CX-60', 'MX-5'],
  'Suzuki': ['Swift', 'Ignis', 'Vitara', 'S-Cross', 'Jimny'],
  'Mitsubishi': ['Space Star', 'ASX', 'Eclipse Cross', 'Outlander', 'L200'],
  'Lexus': ['CT', 'IS', 'ES', 'LS', 'UX', 'NX', 'RX', 'LC', 'RC'],
  'Mini': ['Hatch 3 portes', 'Hatch 5 portes', 'Cabrio', 'Clubman', 'Countryman'],
  'Alfa Romeo': ['Giulia', 'Stelvio', 'Tonale'],
  'Maserati': ['Ghibli', 'Quattroporte', 'Levante', 'Grecale', 'MC20'],
  'Jaguar': ['XE', 'XF', 'F-Type', 'E-Pace', 'F-Pace', 'I-Pace'],
  'Chevrolet': ['Spark', 'Malibu', 'Camaro', 'Corvette', 'Trax', 'Equinox', 'Tahoe', 'Suburban', 'Silverado'],
  'Dodge': ['Charger', 'Challenger', 'Durango'],
  'Ram': ['1500', '2500', '3500'],
  'Subaru': ['Impreza', 'Crosstrek', 'Forester', 'Outback', 'BRZ'],
};

// If a brand is not in the list, we can just allow free text or an empty array.
export const getModelsForBrand = (brand: string): string[] => {
  return vehicleModels[brand] ? [...vehicleModels[brand]].sort() : [];
};

const currentYear = new Date().getFullYear();
export const vehicleYears = Array.from({ length: currentYear + 2 - 1950 }, (_, i) => (currentYear + 1 - i).toString());

export const fuelTypes = [
  'Essence',
  'Diesel',
  'Hybride',
  'Hybride rechargeable',
  'Électrique',
  'GPL',
  'GNV',
  'Hydrogène',
  'Autre'
];

export const vehicleColors = [
  'Blanc',
  'Noir',
  'Gris',
  'Gris foncé',
  'Argent',
  'Bleu',
  'Rouge',
  'Vert',
  'Marron',
  'Beige',
  'Jaune',
  'Orange',
  'Violet',
  'Or',
  'Autre'
];

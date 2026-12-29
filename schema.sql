CREATE DATABASE IF NOT EXISTS online_pharmacy
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE online_pharmacy;

CREATE TABLE IF NOT EXISTS users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(30),
  role ENUM('customer','pharmacist','admin') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  product_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  generic_name VARCHAR(180),
  category VARCHAR(80) NOT NULL,
  description TEXT,
  price_etb DECIMAL(10,2) NOT NULL,
  stock_quantity INT NOT NULL DEFAULT 0,
  image_url VARCHAR(500),
  requires_prescription BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CHECK (price_etb >= 0),
  CHECK (stock_quantity >= 0)
);

CREATE TABLE IF NOT EXISTS orders (
  order_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  total_amount_etb DECIMAL(12,2) NOT NULL,
  delivery_address TEXT NOT NULL,
  phone VARCHAR(30) NOT NULL,
  notes TEXT,
  status ENUM('pending','confirmed','processing','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE TABLE IF NOT EXISTS order_items (
  order_item_id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  unit_price_etb DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_items_order FOREIGN KEY (order_id) REFERENCES orders(order_id),
  CONSTRAINT fk_items_product FOREIGN KEY (product_id) REFERENCES products(product_id),
  CHECK (quantity > 0)
);

CREATE INDEX idx_products_name ON products(name);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_orders_user ON orders(user_id);

-- Seed 60 demonstration catalog items. Sample prices are illustrative ETB values,
-- not official pharmacy quotations. Prescription medicines are flagged for review.
INSERT INTO products
(name, generic_name, category, description, price_etb, stock_quantity, requires_prescription)
VALUES
('Paracetamol 500mg', 'Paracetamol', 'Pain Relief', 'Pain and fever relief', 3.50, 500, 0),
('Ibuprofen 200mg', 'Ibuprofen', 'Pain Relief', 'Pain and inflammation relief', 5.00, 350, 0),
('Amoxicillin 500mg', 'Amoxicillin', 'Antibiotics', 'Prescription antibiotic', 12.00, 180, 1),
('Cetirizine 10mg', 'Cetirizine', 'Allergy', 'Allergy symptom relief', 4.50, 260, 0),
('Omeprazole 20mg', 'Omeprazole', 'Digestive Health', 'Reduces stomach acid', 6.50, 240, 0),
('ORS Sachet', 'Oral rehydration salts', 'Digestive Health', 'Oral rehydration salts', 8.00, 400, 0),
('Vitamin C 500mg', 'Ascorbic acid', 'Vitamins', 'Vitamin C supplement', 7.00, 300, 0),
('Vitamin D3 1000IU', 'Cholecalciferol', 'Vitamins', 'Vitamin D supplement', 9.00, 220, 0),
('Metformin 500mg', 'Metformin', 'Diabetes Care', 'Blood glucose management', 6.00, 200, 1),
('Amlodipine 5mg', 'Amlodipine', 'Heart Health', 'Blood pressure medicine', 5.50, 190, 1),
('Atorvastatin 20mg', 'Atorvastatin', 'Heart Health', 'Cholesterol management', 8.50, 170, 1),
('Salbutamol Inhaler', 'Salbutamol', 'Respiratory Care', 'Relief for wheezing', 85.00, 65, 1),
('Loratadine 10mg', 'Loratadine', 'Allergy', 'Non-drowsy allergy relief', 4.00, 250, 0),
('Antacid Tablets', 'Calcium carbonate', 'Digestive Health', 'Relief from heartburn', 5.00, 210, 0),
('Multivitamin Tablets', 'Multivitamins', 'Vitamins', 'Daily multivitamin supplement', 18.00, 160, 0),
('Zinc 20mg', 'Zinc sulfate', 'Vitamins', 'Zinc supplement', 6.00, 190, 0),
('Cough Syrup', 'Dextromethorphan', 'Respiratory Care', 'Cough symptom relief', 32.00, 90, 0),
('Nasal Saline Spray', 'Sodium chloride', 'Respiratory Care', 'Nasal moisture and cleansing', 45.00, 75, 0),
('Hydrocortisone 1% Cream', 'Hydrocortisone', 'Skin Care', 'Topical skin preparation', 22.00, 100, 0),
('Clotrimazole 1% Cream', 'Clotrimazole', 'Skin Care', 'Antifungal cream', 19.00, 110, 0),
('Miconazole Cream', 'Miconazole', 'Skin Care', 'Antifungal skin cream', 24.00, 80, 0),
('Calamine Lotion', 'Calamine', 'Skin Care', 'Soothing skin lotion', 38.00, 70, 0),
('Povidone Iodine', 'Povidone iodine', 'First Aid', 'Antiseptic solution', 28.00, 120, 0),
('Alcohol Swabs', 'Isopropyl alcohol', 'First Aid', 'Single-use cleansing swabs', 1.50, 800, 0),
('Sterile Gauze', 'Gauze', 'First Aid', 'Sterile wound dressing', 12.00, 300, 0),
('Adhesive Bandages', 'Bandage', 'First Aid', 'Small wound covering', 3.00, 500, 0),
('Digital Thermometer', 'Thermometer', 'Medical Devices', 'Temperature measurement device', 180.00, 40, 0),
('Blood Pressure Monitor', 'BP monitor', 'Medical Devices', 'Home blood pressure monitor', 1450.00, 15, 0),
('Glucometer', 'Blood glucose meter', 'Medical Devices', 'Blood glucose monitoring device', 950.00, 20, 0),
('Glucose Test Strips', 'Glucose test strips', 'Medical Devices', 'Compatible glucose test strips', 420.00, 35, 0),
('Eye Lubricant Drops', 'Artificial tears', 'Eye Care', 'Lubricating eye drops', 65.00, 60, 0),
('Chloramphenicol Eye Drops', 'Chloramphenicol', 'Eye Care', 'Prescription eye medicine', 42.00, 45, 1),
('Ear Drops', 'Glycerin', 'Ear Care', 'Ear care drops', 35.00, 55, 0),
('Baby Diapers Pack', 'Baby diapers', 'Baby Care', 'Disposable baby diapers', 260.00, 45, 0),
('Baby Wipes', 'Baby wipes', 'Baby Care', 'Gentle cleansing wipes', 85.00, 75, 0),
('Baby Vitamin Drops', 'Vitamin drops', 'Baby Care', 'Infant vitamin preparation', 95.00, 30, 1),
('Iron Tablets', 'Ferrous sulfate', 'Vitamins', 'Iron supplement', 8.00, 160, 0),
('Folic Acid 5mg', 'Folic acid', 'Vitamins', 'Folate supplement', 4.00, 180, 0),
('Calcium Tablets', 'Calcium carbonate', 'Vitamins', 'Calcium supplement', 12.00, 130, 0),
('Loperamide 2mg', 'Loperamide', 'Digestive Health', 'Diarrhea symptom relief', 4.50, 140, 0),
('Bisacodyl 5mg', 'Bisacodyl', 'Digestive Health', 'Constipation relief', 5.00, 120, 0),
('Doxycycline 100mg', 'Doxycycline', 'Antibiotics', 'Prescription antibiotic', 10.00, 90, 1),
('Ciprofloxacin 500mg', 'Ciprofloxacin', 'Antibiotics', 'Prescription antibiotic', 9.50, 85, 1),
('Azithromycin 500mg', 'Azithromycin', 'Antibiotics', 'Prescription antibiotic', 18.00, 70, 1),
('Fluconazole 150mg', 'Fluconazole', 'Antifungal', 'Prescription antifungal', 15.00, 65, 1),
('Artemether/Lumefantrine', 'Artemether/Lumefantrine', 'Antimalarial', 'Antimalarial combination', 55.00, 80, 1),
('ORS Ready-to-Drink', 'Oral rehydration solution', 'Digestive Health', 'Ready-to-drink rehydration', 22.00, 100, 0),
('Hand Sanitizer 100ml', 'Alcohol hand sanitizer', 'Personal Care', 'Hand hygiene gel', 45.00, 90, 0),
('Surgical Face Masks', 'Medical masks', 'Personal Care', 'Disposable face masks', 3.00, 600, 0),
('Disposable Gloves', 'Examination gloves', 'Personal Care', 'Disposable examination gloves', 8.00, 350, 0),
('Sunscreen SPF 30', 'Sunscreen', 'Skin Care', 'Sun protection lotion', 220.00, 35, 0),
('Petroleum Jelly', 'Petrolatum', 'Skin Care', 'Skin protective ointment', 35.00, 80, 0),
('Shampoo Medicated', 'Medicated shampoo', 'Skin Care', 'Medicated scalp cleanser', 110.00, 30, 0),
('Diclofenac Gel', 'Diclofenac', 'Pain Relief', 'Topical pain relief', 48.00, 65, 0),
('Aspirin 75mg', 'Acetylsalicylic acid', 'Heart Health', 'Low-dose aspirin; pharmacist guidance required', 3.00, 100, 1),
('Losartan 50mg', 'Losartan', 'Heart Health', 'Blood pressure medicine', 7.00, 120, 1),
('Glibenclamide 5mg', 'Glibenclamide', 'Diabetes Care', 'Blood glucose medicine', 4.00, 100, 1),
('Insulin Syringes', 'Insulin syringe', 'Medical Devices', 'Single-use insulin syringes', 12.00, 80, 0),
('Pregnancy Test Kit', 'Urine hCG test', 'Personal Care', 'Home pregnancy test kit', 45.00, 70, 0),
('Cotton Wool 100g', 'Cotton wool', 'First Aid', 'Absorbent cotton wool', 25.00, 90, 0);


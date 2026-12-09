-- Medicare Database Seed Data
-- Demo Users: Admin, Doctor, Patient, Pharmacist

-- Note: Passwords are hashed with BCrypt in production
-- Demo credentials (unhashed for reference):
-- Admin: admin@medicare.in / admin123
-- Doctor: dr.rao@medicare.in / doctor123
-- Patient: priya@medicare.in / patient123
-- Pharmacist: pharma@medicare.in / pharma123

-- Insert Demo Users
INSERT INTO users (name, email, password, phone, role, active) VALUES
('Hospital Admin', 'admin@medicare.in', '$2a$10$slYQmyNdGzin7olVN3p5aOK1DjK.9IxQXJ8QH.URf5decide5m8Gi2a', '9876543210', 'ADMIN', true),
('Dr. Rao', 'dr.rao@medicare.in', '$2a$10$0Vx0nO5oP6K7L8M9N0P1oOK1DjK.9IxQXJ8QH.URf5decide5m8Gi2a', '9876543211', 'DOCTOR', true),
('Priya Sharma', 'priya@medicare.in', '$2a$10$1Wx1oP5pQ7L8M9N0P1q2rOL2EkL.9IyRYK9RI.VSg6efdejf6n9Hj3b', '9876543212', 'PATIENT', true),
('Pharmacist', 'pharma@medicare.in', '$2a$10$2Xy2pQ6qR8M9N0O1Q2r3sPM3FlM.9JzSZL0SJ.WTh7fgefkg7o0Ik4c', '9876543213', 'PHARMACIST', true)
ON CONFLICT DO NOTHING;

-- Insert Patient Profile for Priya Sharma (user_id = 3)
INSERT INTO patients (user_id, blood_group, medical_history, allergies) VALUES
(3, 'O+', 'No major medical history', 'Penicillin allergy')
ON CONFLICT (user_id) DO NOTHING;

-- Insert Doctor Profile for Dr. Rao (user_id = 2)
INSERT INTO doctors (user_id, specialty, registration_number, experience_years, consultation_fee, bio) VALUES
(2, 'General Practitioner', 'MED-12345', 15, 500.00, 'Experienced GP with 15 years in clinical practice')
ON CONFLICT (user_id) DO NOTHING;

-- Insert Sample Doctor Availability Slots for next 30 days
INSERT INTO doctor_slots (doctor_id, slot_date, slot_time, is_available) VALUES
(1, CURRENT_DATE + INTERVAL '1 day', '09:00:00', true),
(1, CURRENT_DATE + INTERVAL '1 day', '09:30:00', true),
(1, CURRENT_DATE + INTERVAL '1 day', '10:00:00', true),
(1, CURRENT_DATE + INTERVAL '2 days', '14:00:00', true),
(1, CURRENT_DATE + INTERVAL '2 days', '14:30:00', true),
(1, CURRENT_DATE + INTERVAL '3 days', '09:00:00', true),
(1, CURRENT_DATE + INTERVAL '4 days', '10:00:00', true),
(1, CURRENT_DATE + INTERVAL '5 days', '15:00:00', true)
ON CONFLICT DO NOTHING;

-- Insert Sample Appointment
INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, status, notes) VALUES
(1, 1, CURRENT_DATE + INTERVAL '1 day', '09:00:00', 'SCHEDULED', 'General checkup')
ON CONFLICT DO NOTHING;

-- Insert Sample Prescriptions
INSERT INTO prescriptions (patient_id, doctor_id, medication_name, dosage, frequency, duration_days, status) VALUES
(1, 1, 'Aspirin', '500mg', 'Twice daily', 7, 'ACTIVE'),
(1, 1, 'Vitamin D', '1000 IU', 'Once daily', 30, 'ACTIVE')
ON CONFLICT DO NOTHING;

-- Insert Sample Pharmacy Inventory
INSERT INTO pharmacy_inventory (medication_name, quantity_in_stock, unit_price, manufacturer, expiry_date) VALUES
('Aspirin', 500, 50.00, 'Pharma Ltd', CURRENT_DATE + INTERVAL '365 days'),
('Paracetamol', 1000, 40.00, 'Drug Corp', CURRENT_DATE + INTERVAL '365 days'),
('Amoxicillin', 300, 150.00, 'Bio Pharma', CURRENT_DATE + INTERVAL '365 days'),
('Vitamin D', 200, 200.00, 'Wellness Inc', CURRENT_DATE + INTERVAL '365 days'),
('Ibuprofen', 800, 60.00, 'Pain Relief Ltd', CURRENT_DATE + INTERVAL '365 days')
ON CONFLICT DO NOTHING;

-- Insert Sample Pharmacy Sales
INSERT INTO pharmacy_sales (pharmacist_id, medication_name, quantity_sold, total_price, patient_id, sale_date) VALUES
(4, 'Aspirin', 10, 500.00, 1, CURRENT_TIMESTAMP - INTERVAL '5 days'),
(4, 'Paracetamol', 20, 800.00, 1, CURRENT_TIMESTAMP - INTERVAL '3 days')
ON CONFLICT DO NOTHING;

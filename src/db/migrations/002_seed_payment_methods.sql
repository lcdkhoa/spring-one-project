INSERT INTO payment_methods (id, code, name)
VALUES
  (gen_random_uuid(), 'cash', 'Tiền mặt'),
  (gen_random_uuid(), 'bank_transfer', 'Chuyển khoản ngân hàng')
ON CONFLICT (code) DO NOTHING;

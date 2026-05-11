-- Limpiar datos existentes (en orden inverso para respetar FK)
TRUNCATE TABLE pagos, recibo_detalles, recibos, citas, mascotas, clientes, servicios, usuarios RESTART IDENTITY CASCADE;

-- Usuarios de prueba (password: 'password' hasheado con bcrypt)
INSERT INTO usuarios (nombre, apellidos, email, password_hash, rol) VALUES
('Admin', 'Sistema', 'admin@veterinaria.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'administrador'),
('Juan', 'Pérez', 'juan.perez@veterinaria.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'veterinario'),
('María', 'García', 'maria.garcia@veterinaria.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'recepcionista');

-- Servicios
INSERT INTO servicios (nombre, descripcion, precio_base, duracion_estimada_minutos) VALUES
('Consulta General', 'Revisión general del estado de salud', 50.00, 30),
('Vacunación', 'Aplicación de vacunas', 30.00, 15),
('Cirugía Menor', 'Procedimientos quirúrgicos menores', 200.00, 60),
('Peluquería', 'Corte de pelo y baño', 40.00, 45),
('Desparasitación', 'Tratamiento antiparasitario', 25.00, 20),
('Radiografía', 'Estudio radiográfico', 80.00, 30);

-- Clientes
INSERT INTO clientes (nombre, apellidos, telefono, email, direccion) VALUES
('Carlos', 'Rodríguez López', '987654321', 'carlos@email.com', 'Av. Principal 123'),
('Ana', 'Martínez Silva', '912345678', 'ana@email.com', 'Calle Secundaria 456'),
('Luis', 'González Torres', '956789012', 'luis@email.com', 'Jr. Las Flores 789'),
('Pedro', 'Sánchez Ruiz', '934567890', 'pedro@email.com', 'Av. Los Pinos 321'),
('Laura', 'Díaz Mendoza', '978901234', 'laura@email.com', 'Calle Los Olivos 654');

-- Mascotas
INSERT INTO mascotas (cliente_id, nombre, especie, raza, edad_aproximada, notas) VALUES
(1, 'Max', 'Perro', 'Labrador', 3, 'Muy juguetón'),
(1, 'Luna', 'Gato', 'Siamés', 2, 'Tímida con extraños'),
(2, 'Rocky', 'Perro', 'Bulldog', 5, 'Necesita dieta especial'),
(2, 'Mimi', 'Gato', 'Persa', 4, 'Mayor, requiere cuidados'),
(3, 'Toby', 'Perro', 'Beagle', 1, 'Recién adoptado'),
(3, 'Pelusa', 'Conejo', 'Enano', 2, 'Come mucha zanahoria'),
(4, 'Bruno', 'Perro', 'Pastor Alemán', 6, 'Problemas de cadera'),
(4, 'Nala', 'Gato', 'Maine Coon', 3, 'Muy grande'),
(5, 'Coco', 'Ave', 'Cacatúa', 8, 'Habla mucho'),
(5, 'Thor', 'Perro', 'Husky', 2, 'Necesita mucho ejercicio');

-- Citas de ejemplo (para hoy y próximos días)
INSERT INTO citas (cliente_id, mascota_id, servicio_id, fecha, hora_inicio, estado, notas) VALUES
(1, 1, 1, CURRENT_DATE, '09:00', 'pendiente', 'Control de rutina'),
(1, 2, 2, CURRENT_DATE, '09:00', 'pendiente', 'Vacuna anual'),
(2, 3, 1, CURRENT_DATE, '10:00', 'atendida', 'Consulta por vómitos'),
(3, 5, 4, CURRENT_DATE, '10:00', 'pendiente', 'Baño y corte'),
(4, 7, 1, CURRENT_DATE, '11:00', 'pendiente', 'Revisión de cadera'),
(5, 9, 1, CURRENT_DATE, '11:00', 'atendida', 'Consulta general'),
(1, 1, 3, CURRENT_DATE + INTERVAL '1 day', '09:00', 'pendiente', 'Castración'),
(2, 4, 2, CURRENT_DATE + INTERVAL '1 day', '10:00', 'pendiente', 'Vacuna triple'),
(3, 6, 5, CURRENT_DATE + INTERVAL '1 day', '10:00', 'pendiente', 'Desparasitación'),
(4, 8, 4, CURRENT_DATE + INTERVAL '2 days', '09:00', 'pendiente', 'Baño completo');

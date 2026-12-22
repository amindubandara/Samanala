<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Method not allowed']);
    exit;
}

try {
    $mysqli = @new mysqli('www.samanalacomplex.lk', 'samanal4_station', 'samanala1212', 'samanal4_power_station');
    if ($mysqli->connect_error) {
        throw new Exception('Database unavailable from this host');
    }

    if (!isset($_FILES['pdf_attachment']) || $_FILES['pdf_attachment']['error'] !== UPLOAD_ERR_OK) {
        throw new Exception('Request letter PDF is required.');
    }

    $file = $_FILES['pdf_attachment'];
    if ($file['size'] > 10 * 1024 * 1024) {
        throw new Exception('PDF size exceeds 10MB limit.');
    }

    $uploadDir = __DIR__ . '/../visit/uploads/';
    if (!is_dir($uploadDir)) {
        @mkdir($uploadDir, 0755, true);
    }

    $filename = uniqid('visit_', true) . '_' . preg_replace('/[^a-zA-Z0-9._-]/', '_', basename($file['name']));
    @move_uploaded_file($file['tmp_name'], $uploadDir . $filename);

    $title = trim($_POST['title'] ?? '');
    $name = trim($_POST['Name'] ?? '');
    $org = trim($_POST['Organization'] ?? '');
    $nic = trim($_POST['nic'] ?? '');
    $address = trim($_POST['address'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $contact = trim($_POST['contactNumber'] ?? '');
    $stationId = (int)($_POST['station'] ?? 0);
    $timeSlot = trim($_POST['time_slot'] ?? '');
    $visitorsCount = (int)($_POST['visitors_count'] ?? 0);
    $date = trim($_POST['date'] ?? '');
    $isCeb = ($_POST['is_ceb_employee'] ?? 'no') === 'yes' ? 1 : 0;
    $epf = trim($_POST['epf_number'] ?? '');
    $vehicle = trim($_POST['vehicle_number'] ?? '');
    $visitType = ($stationId === 2) ? 'Dam' : (($_POST['visit_type'] ?? '') === 'dam' ? 'Dam' : 'Power Station');

    $stmt = $mysqli->prepare("INSERT INTO bookings (title, name, organization, nic, address, email, contact_number, power_station_id, visit_type, time_slot, visitors_count, date, is_ceb_employee, epf_number, vehicle_number, pdf_attachment, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')");
    if (!$stmt) {
        throw new Exception('Failed to prepare booking statement.');
    }
    $stmt->bind_param('sssssssisssissss', $title, $name, $org, $nic, $address, $email, $contact, $stationId, $visitType, $timeSlot, $visitorsCount, $date, $isCeb, $epf, $vehicle, $filename);
    $stmt->execute();

    echo json_encode([
        'ok' => true,
        'message' => 'Your ' . $visitType . ' booking has been registered and is pending DGM Office approval.'
    ]);
} catch (Throwable $e) {
    http_response_code(503);
    echo json_encode(['ok' => false, 'message' => $e->getMessage()]);
}

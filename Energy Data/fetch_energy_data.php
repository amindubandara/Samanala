<?php
// fetch_energy_data.php

$host = 'www.mahawelicomplex.lk';
$dbname = 'mahawel4_wp62515';
$username = 'mahawel4_wp62515';
$password = 'Dgmmc62515';

try {
    $conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Fetch unit energy data
    $stmt = $conn->prepare("SELECT PlantId AS plantId, PlantName AS plantName, NetEnergy AS netEnergy FROM unit_energy");
    $stmt->execute();
    $energyData = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($energyData);
} catch (PDOException $e) {
    echo json_encode(['error' => $e->getMessage()]);
}

$conn = null;
?>

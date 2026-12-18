<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Database connection
$host = 'www.mahawelicomplex.lk';
$dbname = 'mahawel4_wp62515';
$username = 'mahawel4_wp62515';
$password = 'Dgmmc62515';

try {
    // Create database connection
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Get JSON data
    $jsonData = file_get_contents('php://input');
    $requestData = json_decode($jsonData, true);
    
    // Start transaction
    $pdo->beginTransaction();
    
    $processedRecords = 0;
    $energyRecords = 0;
    
    // Process Unit Status Data
    if (isset($requestData['unitStatus']) && is_array($requestData['unitStatus'])) {
        $stmt = $pdo->prepare("
            INSERT INTO generation_unit_status (
                plant_id,
                plant_name,
                generation_unit_id,
                generation_unit_name,
                status,
                transaction_date_time,
                stop_reason
            ) VALUES (
                :plantId,
                :plantName,
                :generationUnitId,
                :generationUnitName,
                :status,
                :transactionDateTime,
                :stopReason
            )
        ");
        
        foreach ($requestData['unitStatus'] as $unit) {
            // Skip if essential fields are missing
            if (!isset($unit['plantId']) || !isset($unit['plantName'])) {
                continue;
            }
            
            try {
                // Convert date format from dd/mm/yyyy to yyyy-mm-dd
                $transactionDateTime = null;
                if (!empty($unit['transactionDateTime'])) {
                    $date = DateTime::createFromFormat('d/m/Y H:i:s', $unit['transactionDateTime']);
                    if ($date) {
                        $transactionDateTime = $date->format('Y-m-d H:i:s');
                    }
                }
                
                $stmt->execute([
                    ':plantId' => $unit['plantId'],
                    ':plantName' => $unit['plantName'],
                    ':generationUnitId' => $unit['generationUnitId'] ?? null,
                    ':generationUnitName' => $unit['generationUnitName'] ?? null,
                    ':status' => $unit['status'],
                    ':transactionDateTime' => $transactionDateTime,
                    ':stopReason' => $unit['stopReason']
                ]);
                $processedRecords++;
            } catch (PDOException $e) {
                error_log("Error processing unit status record: " . $e->getMessage());
                continue;
            }
        }
    }
    
    // Process Unit Energy Data
    if (isset($requestData['unitEnergy']) && is_array($requestData['unitEnergy'])) {
        $stmt = $pdo->prepare("
            INSERT INTO generation_unit_energy (
                plant_id,
                plant_name,
                net_energy,
                reading_date
            ) VALUES (
                :plantId,
                :plantName,
                :netEnergy,
                :readingDate
            )
        ");
        
        foreach ($requestData['unitEnergy'] as $energy) {
            try {
                // Convert date format from dd/mm/yyyy to yyyy-mm-dd
                $readingDateTime = null;
                if (!empty($energy['readingDate'])) {
                    $date = DateTime::createFromFormat('d/m/Y H:i:s', $energy['readingDate']);
                    if ($date) {
                        $readingDateTime = $date->format('Y-m-d H:i:s');
                    }
                }
                
                $stmt->execute([
                    ':plantId' => $energy['plantId'],
                    ':plantName' => $energy['plantName'],
                    ':netEnergy' => $energy['netEnergy'],
                    ':readingDate' => $readingDateTime
                ]);
                $energyRecords++;
            } catch (PDOException $e) {
                error_log("Error processing unit energy record: " . $e->getMessage());
                continue;
            }
        }
    }
    
    // Commit transaction
    $pdo->commit();
    
    // Return success response
    echo json_encode([
        'status' => 'success',
        'message' => 'Data successfully saved',
        'records_processed' => [
            'status' => $processedRecords,
            'energy' => $energyRecords
        ],
        'timestamp' => date('Y-m-d H:i:s')
    ]);

} catch (Exception $e) {
    // Rollback transaction if error occurs
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    
    // Return error response
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage(),
        'debug_info' => [
            'file' => $e->getFile(),
            'line' => $e->getLine()
        ],
        'timestamp' => date('Y-m-d H:i:s')
    ]);
}
?>
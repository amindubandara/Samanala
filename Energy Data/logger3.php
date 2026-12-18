<?php
// Database configuration
$host = "www.samanalacomplex.lk";
$dbname = "samanal4_livedata";
$username = "samanal4_data";
$password = "samanal41679";

function logError($message) {
    error_log(date('Y-m-d H:i:s') . " ERROR: " . $message . "\n", 3, "ceb_errors.log");
}

function getAuthToken($maxRetries = 3, $retryDelay = 5) {
    $attempt = 0;
    while ($attempt < $maxRetries) {
        try {
            $auth_curl = curl_init();
            $auth_data = http_build_query([
                'username' => '099995',
                'password' => 'admin@mcweb'
            ]);
            
            curl_setopt_array($auth_curl, [
                CURLOPT_URL => 'https://cebassist.ceb.lk/AuthToken',
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_ENCODING => '',
                CURLOPT_MAXREDIRS => 10,
                CURLOPT_TIMEOUT => 30,
                CURLOPT_FOLLOWLOCATION => true,
                CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
                CURLOPT_CUSTOMREQUEST => 'POST',
                CURLOPT_POSTFIELDS => $auth_data,
                CURLOPT_HTTPHEADER => [
                    'Content-Type: application/x-www-form-urlencoded',
                    'Content-Length: ' . strlen($auth_data)
                ],
                // Added SSL verification options
                CURLOPT_SSL_VERIFYPEER => false,
                CURLOPT_SSL_VERIFYHOST => false
            ]);
            
            // Log attempt number
            logError("Auth attempt " . ($attempt + 1) . " of " . $maxRetries);
            
            $auth_response = curl_exec($auth_curl);
            $http_code = curl_getinfo($auth_curl, CURLINFO_HTTP_CODE);
            
            // Log response details
            logError("HTTP Code: " . $http_code);
            logError("Raw Response: " . $auth_response);
            
            if (curl_errno($auth_curl)) {
                throw new Exception('Curl error: ' . curl_error($auth_curl));
            }
            
            curl_close($auth_curl);
            
            // Check for empty response
            if (empty($auth_response)) {
                throw new Exception('Empty response received');
            }
            
            $auth_data = json_decode($auth_response, true);
            if (json_last_error() !== JSON_ERROR_NONE) {
                throw new Exception('Invalid JSON: ' . json_last_error_msg());
            }
            
            // Extract token
            $token = $auth_data['token'] ?? $auth_data['Token'] ?? $auth_data['access_token'] ?? null;
            if (!$token) {
                throw new Exception('No token in response');
            }
            
            return $token;
            
        } catch (Exception $e) {
            logError("Auth attempt " . ($attempt + 1) . " failed: " . $e->getMessage());
            
            $attempt++;
            if ($attempt < $maxRetries) {
                logError("Waiting " . $retryDelay . " seconds before retry...");
                sleep($retryDelay);
            }
        }
    }
    
    throw new Exception("Failed to get auth token after " . $maxRetries . " attempts");
}

try {
    // Calculate yesterday's date
    $dateToday = date('Y-m-d', strtotime('-1 day'));
    
    // Create database connection
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_TIMEOUT => 60
    ]);
    
    // Get auth token with retry logic
    $token = getAuthToken();
    logError("Successfully obtained token: " . $token);
    
    // Fetch reservoir level data
    $curl = curl_init();
    $apiUrl = "https://cebassist.ceb.lk/Public/GetGenerationDailyStatistics?data=reservoirlevel&datetoday={$dateToday}&caller=3";
    
    logError("Calling API URL: " . $apiUrl);
    
    curl_setopt_array($curl, [
        CURLOPT_URL => $apiUrl,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_ENCODING => '',
        CURLOPT_MAXREDIRS => 10,
        CURLOPT_TIMEOUT => 30,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
        CURLOPT_CUSTOMREQUEST => 'GET',
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/x-www-form-urlencoded',
            'Authorization: Bearer ' . $token,
            'Cookie: SRV_ID=S71'
        ],
        // Added SSL verification options
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => false
    ]);
    
    $response = curl_exec($curl);
    $http_code = curl_getinfo($curl, CURLINFO_HTTP_CODE);
    
    // Log response details
    logError("Data API HTTP Code: " . $http_code);
    logError("Data API Raw Response: " . $response);
    
    if (curl_errno($curl)) {
        throw new Exception('Data Curl error: ' . curl_error($curl));
    }
    curl_close($curl);
    
    if (empty($response)) {
        throw new Exception('API returned an empty response.');
    }
    
    $data = json_decode($response, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('Invalid JSON response: ' . $response);
    }
    
    // Check if we got valid data
    if (!is_array($data) || empty($data)) {
        throw new Exception('Invalid data format received');
    }
    
    // Prepare database insert statement for reservoir levels
    $stmt = $pdo->prepare("
        INSERT INTO reservoir_levels (reservoir_id, reservoir_name, water_level_converted, reading_date, rain_fall, created_at)
        VALUES (:reservoir_id, :reservoir_name, :water_level_converted, :reading_date, :rain_fall, NOW())
        ON DUPLICATE KEY UPDATE
            water_level_converted = VALUES(water_level_converted),
            rain_fall = VALUES(rain_fall),
            created_at = NOW()
    ");
    
    foreach ($data as $record) {
        // Convert the date format
        $readingDate = DateTime::createFromFormat('m/d/Y H:i:s', $record['readingDate']);
        if (!$readingDate) {
            logError("Invalid date format for reservoir " . ($record['reservoirName'] ?? 'Unknown') . ": " . ($record['readingDate'] ?? 'N/A'));
            continue;
        }
        
        try {
            $stmt->execute([
                ':reservoir_id' => $record['reservoirId'] ?? null,
                ':reservoir_name' => $record['reservoirName'] ?? null,
                ':water_level_converted' => $record['waterLevelConverted'] ?? null,
                ':reading_date' => $readingDate->format('Y-m-d H:i:s'),
                ':rain_fall' => $record['rainFall'] ?? null
            ]);
            
            echo "Successfully inserted/updated data for reservoir: " . ($record['reservoirName'] ?? 'Unknown') . "\n";
        } catch (PDOException $e) {
            logError("Database error for reservoir " . ($record['reservoirName'] ?? 'Unknown') . ": " . $e->getMessage());
        }
    }
    
    echo "Data processing completed successfully for date: " . $dateToday . "\n";
} catch (Exception $e) {
    logError("General error: " . $e->getMessage());
    die("Error: " . $e->getMessage());
}
?>
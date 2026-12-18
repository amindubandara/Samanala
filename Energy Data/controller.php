<?php
require_once __DIR__ . '/config.php';

define('BASE_DIR', __DIR__);
define('TOKEN_FILE', BASE_DIR . '/auth_token.json');
define('LOG_FILE', BASE_DIR . '/ceb_errors.log');
define('STATUS_FILE', BASE_DIR . '/last_run_status.json');
define('LOCK_FILE', BASE_DIR . '/ceb_process.lock');
define('UPDATE_INTERVAL', 660); // 11 minutes (browser auto-fetch loop only; CEB allows status once per 10 min)
define('DAILY_DONE_FILE', BASE_DIR . '/daily_done.json');
define('API_STATE_FILE', BASE_DIR . '/api_state.json');
define('HEARTBEAT_FILE', BASE_DIR . '/cron_heartbeat.json');

if (session_status() === PHP_SESSION_NONE && php_sapi_name() !== 'cli') {
    session_start();
}
error_reporting(E_ALL);
ini_set('display_errors', 1);

/**
 * Updates the status file with the latest run information.
 */
function updateStatus($status, $message, $recordCount = 0, $isCron = false) {
    $currentTime = date('Y-m-d H:i:s');
    $statusData = [
        'last_run' => $currentTime,
        'status' => $status,
        'message' => $message,
        'records_updated' => $recordCount,
        // cron runs: next 5:00 AM; browser auto-fetch loop: +10 minutes
        'next_run' => $isCron ? nextDailyRun() : date('Y-m-d H:i:s', strtotime($currentTime) + UPDATE_INTERVAL)
    ];
    file_put_contents(STATUS_FILE, json_encode($statusData, JSON_PRETTY_PRINT));
}

function logError($message) {
    error_log(date('Y-m-d H:i:s') . " ERROR: " . $message . "\n", 3, LOG_FILE);
}

function logMessage($type, $message) {
    $logEntry = date('Y-m-d H:i:s') . " [{$type}]: " . $message . "\n";
    error_log($logEntry, 3, LOG_FILE);
    if (php_sapi_name() === 'cli' || isset($_GET['cron']) || isset($_GET['cron_token'])) {
        echo $logEntry;
    }
}

function getStoredToken() {
    if (!file_exists(TOKEN_FILE)) {
        return null;
    }
    
    $tokenData = json_decode(file_get_contents(TOKEN_FILE), true);
    if (!$tokenData || !isset($tokenData['token']) || !isset($tokenData['expires_at'])) {
        return null;
    }
    
    // Refresh token 5 minutes before expiration to avoid issues
    if (time() > strtotime($tokenData['expires_at']) - 300) { 
        return null;
    }
    
    return $tokenData['token'];
}

function storeToken($token, $expiresIn = 3600) {
    $tokenData = [
        'token' => $token,
        'expires_at' => date('Y-m-d H:i:s', time() + $expiresIn)
    ];
    file_put_contents(TOKEN_FILE, json_encode($tokenData));
}

function getAuthToken($maxRetries = 3, $retryDelay = 5) {
    $token = getStoredToken();
    if ($token) {
        return $token;
    }

    $attempt = 0;
    while ($attempt < $maxRetries) {
        try {
            $auth_curl = curl_init();
            $auth_data = http_build_query([
                'username' => CEB_API_USER,
                'password' => CEB_API_PASS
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
                CURLOPT_SSL_VERIFYPEER => CEB_VERIFY_SSL,
                CURLOPT_SSL_VERIFYHOST => CEB_VERIFY_SSL ? 2 : 0
            ]);
            
            logError("Auth attempt " . ($attempt + 1) . " of " . $maxRetries);
            
            $auth_response = curl_exec($auth_curl);
            $http_code = curl_getinfo($auth_curl, CURLINFO_HTTP_CODE);
            
            logError("HTTP Code: " . $http_code);
            logError("Auth response length: " . strlen((string)$auth_response) . " bytes");
            
            if (curl_errno($auth_curl)) {
                throw new Exception('Curl error: ' . curl_error($auth_curl));
            }
            
            curl_close($auth_curl);
            
            if (empty($auth_response)) {
                throw new Exception('Empty response received');
            }
            
            $auth_data = json_decode($auth_response, true);
            if (json_last_error() !== JSON_ERROR_NONE) {
                throw new Exception('Invalid JSON: ' . json_last_error_msg());
            }
            
            $token = $auth_data['token'] ?? $auth_data['Token'] ?? $auth_data['access_token'] ?? null;
            if (!$token) {
                throw new Exception('No token in response');
            }
            
            storeToken($token);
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

/**
 * Records every automatic invocation, so the dashboard can show whether the
 * cPanel cron job is really running. $source: cli | web | visitor
 */
function writeCronHeartbeat($source, $result = null) {
    $hb = [];
    if (file_exists(HEARTBEAT_FILE)) {
        $old = json_decode((string) @file_get_contents(HEARTBEAT_FILE), true);
        if (is_array($old)) {
            $hb = $old;
        }
    }
    $hb['last_invoked'] = time();
    $hb['last_source'] = $source;
    if ($source !== 'visitor') {
        $hb['last_cron_time'] = time();
        $hb['last_cron_source'] = $source;
    }
    if (is_array($result)) {
        $hb['last_result_time'] = time();
        $hb['last_status'] = $result['status'] ?? '';
        $hb['last_message'] = substr((string) ($result['message'] ?? ''), 0, 300);
    }
    file_put_contents(HEARTBEAT_FILE, json_encode($hb, JSON_PRETTY_PRINT), LOCK_EX);
}

/**
 * Next scheduled daily run (used for the "Next Scheduled Run" display).
 */
function nextDailyRun() {
    $t = strtotime('today ' . DAILY_RUN_TIME);
    if ($t <= time()) {
        $t = strtotime('tomorrow ' . DAILY_RUN_TIME);
    }
    return date('Y-m-d H:i:s', $t);
}

/**
 * Keep the log file from growing forever (rotate at ~2 MB).
 */
function rotateLogIfNeeded() {
    if (file_exists(LOG_FILE) && filesize(LOG_FILE) > 2 * 1024 * 1024) {
        @rename(LOG_FILE, LOG_FILE . '.old');
    }
}

function clearStoredToken() {
    if (file_exists(TOKEN_FILE)) {
        @unlink(TOKEN_FILE);
    }
}

function getDailyDoneDate() {
    if (!file_exists(DAILY_DONE_FILE)) {
        return null;
    }
    $d = json_decode(@file_get_contents(DAILY_DONE_FILE), true);
    return is_array($d) ? ($d['date'] ?? null) : null;
}

function markDailyDone($date, $summary) {
    file_put_contents(DAILY_DONE_FILE, json_encode([
        'date' => $date,
        'completed_at' => date('Y-m-d H:i:s'),
        'summary' => $summary
    ]));
}

/**
 * Thrown when the CEB API says "this endpoint can only be called once every N minutes".
 * This is NOT a failure of our code - the run simply has to wait for the next window.
 */
class CebRateLimitException extends Exception {}

/**
 * How long (seconds) this run may sleep to wait out a rate limit.
 * Set per run in runFullDailyFetch(): CLI cron waits, browser requests never block.
 */
function cebMaxWait($set = null) {
    static $value = 0;
    if ($set !== null) {
        $value = (int) $set;
    }
    return $value;
}

function loadApiState() {
    if (!file_exists(API_STATE_FILE)) {
        return [];
    }
    $d = json_decode((string) @file_get_contents(API_STATE_FILE), true);
    return is_array($d) ? $d : [];
}

function saveApiState($state) {
    file_put_contents(API_STATE_FILE, json_encode($state, JSON_PRETTY_PRINT), LOCK_EX);
}

/** Minimum gap CEB enforces between calls to the same endpoint. */
function endpointMinInterval($endpoint) {
    return $endpoint === 'status' ? 600 : 3600;
}

/** Seconds until we may call this endpoint again (0 = allowed now). */
function secondsUntilAllowed($endpoint) {
    $s = loadApiState()[$endpoint] ?? [];
    $next = max(
        (int) ($s['blocked_until'] ?? 0),
        (int) ($s['last_ok'] ?? 0) + endpointMinInterval($endpoint) + 3
    );
    return max(0, $next - time());
}

function noteApiResult($endpoint, $ok, $waitSeconds = 0) {
    $state = loadApiState();
    if ($ok) {
        $state[$endpoint]['last_ok'] = time();
    }
    if ($waitSeconds > 0) {
        $state[$endpoint]['blocked_until'] = time() + $waitSeconds + 3;
    }
    saveApiState($state);
}

function wasFetchedRecently($endpoint, $date, $maxAge) {
    $t = (int) (loadApiState()[$endpoint]['dates'][$date] ?? 0);
    return $t > 0 && (time() - $t) < $maxAge;
}

function noteDateFetched($endpoint, $date) {
    $state = loadApiState();
    $dates = $state[$endpoint]['dates'] ?? [];
    $dates[$date] = time();
    arsort($dates);
    $state[$endpoint]['dates'] = array_slice($dates, 0, 10, true);
    saveApiState($state);
}

/** Reads "Please wait 32 minutes and 16 seconds." Returns seconds, or null if not a rate-limit message. */
function parseRateLimitWait($body) {
    if (stripos($body, 'can only be called once every') === false) {
        return null;
    }
    if (preg_match('/Please wait\s+(\d+)\s*minute[s]?(?:\s+and\s+(\d+)\s*second)?/i', $body, $m)) {
        return ((int) $m[1]) * 60 + (int) ($m[2] ?? 0);
    }
    return 600;
}

/**
 * Calls a CEB API endpoint.
 * - Respects CEB's per-endpoint rate limits (waits if allowed, otherwise throws CebRateLimitException).
 * - Retries only real transient problems (network errors, 5xx, bad JSON); refreshes the token on 401/403.
 * - Always logs the server's own message for errors, so the log shows the real reason.
 */
function cebRequest($url, $token, $label, $endpoint, $extraHeaders = [], $maxRetries = 3) {
    $lastError = 'unknown error';
    $rateLimited = false;

    for ($attempt = 1; $attempt <= $maxRetries; $attempt++) {
        $wait = secondsUntilAllowed($endpoint);
        if ($wait > 0) {
            if ($wait <= cebMaxWait()) {
                logMessage('INFO', "$label: waiting {$wait}s for the CEB rate limit to clear...");
                sleep($wait);
            } else {
                throw new CebRateLimitException("$label skipped: CEB rate limit, allowed again at " . date('H:i:s', time() + $wait));
            }
        }

        $curl = curl_init();
        curl_setopt_array($curl, [
            CURLOPT_URL => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_ENCODING => '',
            CURLOPT_MAXREDIRS => 10,
            CURLOPT_CONNECTTIMEOUT => 15,
            CURLOPT_TIMEOUT => 45,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
            CURLOPT_CUSTOMREQUEST => 'GET',
            CURLOPT_HTTPHEADER => array_merge([
                'Content-Type: application/x-www-form-urlencoded',
                'Authorization: Bearer ' . $token
            ], $extraHeaders),
            CURLOPT_SSL_VERIFYPEER => CEB_VERIFY_SSL,
            CURLOPT_SSL_VERIFYHOST => CEB_VERIFY_SSL ? 2 : 0
        ]);

        $response = curl_exec($curl);
        $errno = curl_errno($curl);
        $error = curl_error($curl);
        $code = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
        curl_close($curl);

        $body = trim((string) $response);

        if ($errno) {
            $lastError = "cURL error: $error";
        } elseif ($code === 400 && ($w = parseRateLimitWait($body)) !== null) {
            noteApiResult($endpoint, false, $w);
            $rateLimited = true;
            $lastError = 'rate limited: ' . substr($body, 0, 120);
            logMessage('WARNING', "$label attempt $attempt/$maxRetries: $lastError");
            continue;   // the top of the loop waits (if allowed) or gives up
        } elseif ($code === 400) {
            // A different kind of 400: retrying will not help, show what the server said.
            throw new Exception("$label failed: HTTP 400 - " . substr(strip_tags($body), 0, 200));
        } elseif ($code === 401 || $code === 403) {
            clearStoredToken();
            try {
                $token = getAuthToken();
            } catch (Exception $e) {
                $lastError = "HTTP $code and re-login failed: " . $e->getMessage();
                logMessage('WARNING', "$label attempt $attempt/$maxRetries failed: $lastError");
                continue;
            }
            $lastError = "HTTP $code (token refreshed)";
        } elseif ($code !== 200) {
            $lastError = "HTTP $code " . substr(strip_tags($body), 0, 100);
        } else {
            $data = json_decode($body, true);
            if (json_last_error() === JSON_ERROR_NONE && is_array($data)) {
                noteApiResult($endpoint, true);
                return $data;
            }
            $lastError = 'Invalid JSON response: ' . substr(strip_tags($body), 0, 120);
        }

        logMessage('WARNING', "$label attempt $attempt/$maxRetries failed: $lastError");
        if ($attempt < $maxRetries) {
            sleep(RETRY_DELAY_SECONDS * $attempt);
        }
    }

    if ($rateLimited) {
        throw new CebRateLimitException("$label skipped: $lastError");
    }
    throw new Exception("$label failed after $maxRetries attempts: $lastError");
}

/**
 * Makes sure a decoded response is a list of records (not an error object).
 */
function assertRecordList($data, $label) {
    if (!empty($data) && !isset($data[0])) {
        throw new Exception("$label returned an unexpected format: " . substr(json_encode($data), 0, 150));
    }
}

/**
 * Fetch and update plant status data (Unit operational status)
 */
function fetchAndUpdateData($pdo, $token) {
    $dateToday = date('Y-m-d');
    $url = "https://cebassist.ceb.lk/Public/GetGenerationDailyStatistics?data=status&datetoday={$dateToday}&caller=3";

    $data = cebRequest($url, $token, 'Status API', 'status');

    if (empty($data)) {
        logMessage('WARNING', 'No unit status records returned for ' . $dateToday);
        return 0;
    }
    assertRecordList($data, 'Status API');

    $pdo->beginTransaction();
    $processedRecords = 0;

    try {
        $currentTimestamp = date('Y-m-d H:i:s');

        $upsertStmt = $pdo->prepare("
            INSERT INTO power_generation_stats
            (plant_id, plant_name, generation_unit_id, generation_unit_name,
             status, transaction_datetime, stop_reason, created_at)
            VALUES
            (:plant_id, :plant_name, :generation_unit_id, :generation_unit_name,
             :status, :transaction_datetime, :stop_reason, :created_at)
            ON DUPLICATE KEY UPDATE
             plant_name = COALESCE(VALUES(plant_name), plant_name),
             generation_unit_name = COALESCE(VALUES(generation_unit_name), generation_unit_name),
             status = COALESCE(VALUES(status), status),
             transaction_datetime = COALESCE(VALUES(transaction_datetime), transaction_datetime),
             stop_reason = COALESCE(VALUES(stop_reason), stop_reason),
             created_at = VALUES(created_at)
        ");

        foreach ($data as $record) {
            if (empty($record['plantId']) || empty($record['generationUnitId'])) {
                logMessage('WARNING', 'Skipping record due to missing plantId or generationUnitId: ' . json_encode($record));
                continue;
            }

            $upsertStmt->execute([
                ':plant_id' => $record['plantId'],
                ':plant_name' => $record['plantName'] ?? null,
                ':generation_unit_id' => $record['generationUnitId'],
                ':generation_unit_name' => $record['generationUnitName'] ?? null,
                ':status' => $record['status'] ?? null,
                ':transaction_datetime' => !empty($record['transactionDateTime']) ?
                    date('Y-m-d H:i:s', strtotime($record['transactionDateTime'])) : null,
                ':stop_reason' => $record['stopReason'] ?? null,
                ':created_at' => $currentTimestamp
            ]);
            $processedRecords++;
        }

        $pdo->commit();
        return $processedRecords;
    } catch (Exception $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
}

/**
 * Fetch and update Reservoir Level Data
 */
function fetchAndUpdateReservoirData($pdo, $token, $targetDate = null) {
    if (!$targetDate) {
        $targetDate = date('Y-m-d', strtotime('-1 day'));
    }

    $url = "https://cebassist.ceb.lk/Public/GetGenerationDailyStatistics?data=reservoirlevel&datetoday={$targetDate}&caller=3";
    $data = cebRequest($url, $token, "Reservoir API ($targetDate)", 'reservoir', ['Cookie: SRV_ID=S71']);

    if (empty($data)) {
        logMessage('WARNING', 'No reservoir records returned for date: ' . $targetDate);
        return 0;
    }
    assertRecordList($data, "Reservoir API ($targetDate)");

    $stmt = $pdo->prepare("
        INSERT INTO reservoir_levels (reservoir_id, reservoir_name, water_level_converted, reading_date, rain_fall, created_at)
        VALUES (:reservoir_id, :reservoir_name, :water_level_converted, :reading_date, :rain_fall, NOW())
        ON DUPLICATE KEY UPDATE
            water_level_converted = VALUES(water_level_converted),
            rain_fall = VALUES(rain_fall),
            created_at = NOW()
    ");

    $count = 0;
    foreach ($data as $record) {
        $readingDate = DateTime::createFromFormat('m/d/Y H:i:s', $record['readingDate'] ?? '');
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
            $count++;
        } catch (PDOException $e) {
            logError("Database error for reservoir " . ($record['reservoirName'] ?? 'Unknown') . ": " . $e->getMessage());
        }
    }

    logMessage('INFO', "Reservoir data processed for $targetDate (Count: $count)");
    return $count;
}

/**
 * Fetch and update Energy Generation Data
 */
function fetchAndUpdateEnergyData($pdo, $token, $targetDate = null) {
    if (!$targetDate) {
        $targetDate = date('Y-m-d', strtotime('-1 day'));
    }

    $url = "https://cebassist.ceb.lk/Public/GetGenerationDailyStatistics?data=energy&datetoday={$targetDate}&caller=3";
    $data = cebRequest($url, $token, "Energy API ($targetDate)", 'energy', ['Cookie: SRV_ID=S71']);

    if (empty($data)) {
        logMessage('WARNING', 'No energy records returned for date: ' . $targetDate);
        return 0;
    }
    assertRecordList($data, "Energy API ($targetDate)");

    $stmt = $pdo->prepare("
        INSERT INTO power_generation_energy_stats2
            (plant_id, plant_name, net_energy, reading_date, created_at)
        VALUES
            (:plant_id, :plant_name, :net_energy, :reading_date, NOW())
        ON DUPLICATE KEY UPDATE
            net_energy = VALUES(net_energy),
            created_at = NOW()
    ");

    $count = 0;
    foreach ($data as $record) {
        $readingDate = DateTime::createFromFormat('m/d/Y H:i:s', $record['readingDate'] ?? '');
        if (!$readingDate) {
            logError("Invalid date format for plant " . ($record['plantName'] ?? 'Unknown') . ": " . ($record['readingDate'] ?? 'N/A'));
            continue;
        }

        try {
            $stmt->execute([
                ':plant_id' => $record['plantId'] ?? null,
                ':plant_name' => $record['plantName'] ?? null,
                ':net_energy' => $record['netEnergy'] ?? null,
                ':reading_date' => $readingDate->format('Y-m-d H:i:s')
            ]);
            $count++;
        } catch (PDOException $e) {
            logError("Database error for plant " . ($record['plantName'] ?? 'Unknown') . ": " . $e->getMessage());
        }
    }

    logMessage('INFO', "Energy data processed for $targetDate (Count: $count)");
    return $count;
}

/**
 * Unified full run: Status + Reservoir + Energy (one call per endpoint).
 *
 * - Respects CEB's limits: status once per 10 min, reservoir/energy once per 60 min.
 *   The cron run waits for a window if it is short; otherwise it stops cleanly and
 *   the 6:00 / 7:00 cron retries pick it up.
 * - Each step is independent, so one failure no longer blocks the others.
 * - In cron mode it skips if today's run already completed, unless $force is true.
 * - $targetDate (YYYY-MM-DD) re-fetches reservoir + energy for that one day (manual backfill).
 */
function runFullDailyFetch($host, $dbname, $username, $password, $isCron = false, $force = false, $targetDate = null) {
    @set_time_limit(1500);
    @ignore_user_abort(true);
    rotateLogIfNeeded();

    // CLI cron may sleep until a rate limit clears; web requests must not block for long.
    cebMaxWait($isCron ? (php_sapi_name() === 'cli' ? 700 : 100) : 0);

    $lock_fp = fopen(LOCK_FILE, 'c+');
    if ($lock_fp === false) {
        logMessage('ERROR', 'Could not open lock file: ' . LOCK_FILE);
        return ['status' => 'error', 'message' => 'Could not acquire lock file.'];
    }

    if (!flock($lock_fp, LOCK_EX | LOCK_NB)) {
        logMessage('INFO', 'Another instance of the script is already running. Skipping fetch.');
        fclose($lock_fp);
        return ['status' => 'info', 'message' => 'Another fetch process is already running.'];
    }

    try {
        $today = date('Y-m-d');
        $dayToFetch = $targetDate ?: date('Y-m-d', strtotime('-1 day'));

        // Cron may fire at any time (e.g. every 30 min, or in a different server time zone).
        // The daily run itself only starts from DAILY_RUN_TIME (Sri Lanka time) onwards.
        if ($isCron && !$force && !$targetDate && date('H:i') < DAILY_RUN_TIME) {
            return ['status' => 'info', 'message' => 'Before ' . DAILY_RUN_TIME . ' - waiting for the daily run time.'];
        }

        if ($isCron && !$force && !$targetDate && getDailyDoneDate() === $today) {
            logMessage('INFO', "Daily fetch for $today already completed. Skipping (use force=1 to override).");
            return ['status' => 'info', 'message' => "Daily fetch for $today already completed."];
        }

        try {
            $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password, array(
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_TIMEOUT => 60,
                PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8"
            ));

            logMessage('INFO', "=== Starting Full Daily Fetch (" . ($isCron ? 'cron' : 'manual') . ") ===");
            getAuthToken();
            logMessage('INFO', "Auth token successfully validated.");
        } catch (Exception $e) {
            $errMsg = 'Daily fetch failed before start: ' . $e->getMessage();
            logMessage('ERROR', $errMsg);
            updateStatus('ERROR', $errMsg, 0, $isCron);
            return ['status' => 'error', 'message' => $errMsg];
        }

        $counts = ['status' => 0, 'reservoir' => 0, 'energy' => 0];
        $errors = [];
        $limited = [];
        $dayOk = ['reservoir' => false, 'energy' => false];

        // 1. Live unit status (skipped in single-day backfill mode)
        if (!$targetDate) {
            try {
                $counts['status'] = fetchAndUpdateData($pdo, getAuthToken());
                logMessage('INFO', "Unit Status updated: {$counts['status']} records.");
            } catch (CebRateLimitException $e) {
                $limited[] = $e->getMessage();
                logMessage('INFO', $e->getMessage());
            } catch (Exception $e) {
                $errors[] = $e->getMessage();
                logMessage('ERROR', $e->getMessage());
            }
        }

        // 2 & 3. Reservoir + Energy for the target day
        $steps = [
            'reservoir' => 'fetchAndUpdateReservoirData',
            'energy' => 'fetchAndUpdateEnergyData'
        ];
        foreach ($steps as $endpoint => $fn) {
            if (!$force && wasFetchedRecently($endpoint, $dayToFetch, REFETCH_AFTER_SECONDS)) {
                logMessage('INFO', ucfirst($endpoint) . " data for $dayToFetch was already fetched recently - skipping.");
                $dayOk[$endpoint] = true;
                continue;
            }

            try {
                $n = $fn($pdo, getAuthToken(), $dayToFetch);
                $counts[$endpoint] = $n;
                if ($n > 0) {
                    $dayOk[$endpoint] = true;
                    noteDateFetched($endpoint, $dayToFetch);
                }
            } catch (CebRateLimitException $e) {
                $limited[] = $e->getMessage();
                logMessage('INFO', $e->getMessage());
            } catch (Exception $e) {
                $errors[] = $e->getMessage();
                logMessage('ERROR', $e->getMessage());
            }
        }

        $total = array_sum($counts);
        $summary = "Status: {$counts['status']}, Reservoir: {$counts['reservoir']}, Energy: {$counts['energy']}";
        $complete = empty($errors) && $dayOk['reservoir'] && $dayOk['energy'];

        if ($complete) {
            $label = 'SUCCESS';
            $summary = "Daily run complete ($dayToFetch). $summary";
            if (!empty($limited)) {
                $summary .= '. Note: ' . implode(' | ', $limited);
            }
            logMessage('SUCCESS', $summary);
        } elseif ($total > 0) {
            $label = 'PARTIAL';
            $issues = array_merge($errors, $limited);
            $summary = "Daily run partial ($dayToFetch). $summary. Issues: " .
                (empty($issues) ? "data for $dayToFetch not published yet" : implode(' | ', $issues));
            logMessage('WARNING', $summary);
        } elseif (empty($errors) && !empty($limited)) {
            $label = 'WAITING';
            $summary = "Waiting for CEB rate limit. " . implode(' | ', $limited);
            logMessage('INFO', $summary);
        } else {
            $label = 'ERROR';
            $issues = array_merge($errors, $limited);
            $summary = "Daily run failed. " . (empty($issues) ? 'No data returned.' : implode(' | ', $issues));
            logMessage('ERROR', $summary);
        }

        updateStatus($label, $summary, $total, $isCron);

        if ($complete && $isCron && !$targetDate) {
            markDailyDone($today, $summary);
        }

        if ($label !== 'ERROR') {
            file_put_contents(BASE_DIR . '/fetch_active', '1');
        }

        return [
            'status' => $complete ? 'success' : ($total > 0 ? 'partial' : (($label === 'WAITING') ? 'info' : 'error')),
            'message' => $summary,
            'counts' => $counts + ['total' => $total]
        ];
    } finally {
        // The lock file is intentionally NOT deleted: flock is released with the handle.
        flock($lock_fp, LOCK_UN);
        fclose($lock_fp);
    }
}

// -------------------------------------------------------------
// Automated Cron execution (runs even when no browser is open):
// 1. CLI (recommended): php /home/samanal4/public_html/test/test/cron_daily.php
// 2. Web cron: controller.php?cron_token=YOUR_TOKEN   (add &force=1 to re-run today)
// The token is defined in config.php and is never printed on the dashboard.
// -------------------------------------------------------------
$isCli = (php_sapi_name() === 'cli');
$isWebCron = false;
$forceRun = isset($_GET['force']) || ($isCli && in_array('--force', $_SERVER['argv'] ?? [], true));

// Optional manual backfill of one day: &date=2026-11-03  or  --date=2026-11-03
$backfillDate = null;
$dateArg = $_GET['date'] ?? null;
if ($isCli) {
    foreach (($_SERVER['argv'] ?? []) as $arg) {
        if (strpos($arg, '--date=') === 0) {
            $dateArg = substr($arg, 7);
        }
    }
}
if ($dateArg !== null && preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $dateArg) && strtotime($dateArg)) {
    $backfillDate = $dateArg;
    $forceRun = true;
}

if (!$isCli && (isset($_GET['cron']) || isset($_GET['cron_token']) || isset($_GET['token']))) {
    $providedToken = (string) ($_GET['cron_token'] ?? $_GET['token'] ?? '');
    if ($providedToken !== '' && hash_equals((string) CRON_SECRET_TOKEN, $providedToken)) {
        $isWebCron = true;
    } else {
        http_response_code(403);
        die("Invalid cron token.");
    }
}

if ($isCli || $isWebCron) {
    @ignore_user_abort(true);   // keep running even if the caller (e.g. a visitor trigger) disconnects
    @set_time_limit(1500);
    header('Content-Type: text/plain; charset=utf-8');
    $cronSource = $isCli ? 'cli' : ((($_GET['src'] ?? '') === 'visitor') ? 'visitor' : 'web');
    writeCronHeartbeat($cronSource);
    echo "Starting automated daily data fetch (" . date('Y-m-d H:i:s') . ")...\n";
    $result = runFullDailyFetch($host, $dbname, $username, $password, true, $forceRun, $backfillDate);
    writeCronHeartbeat($cronSource, $result);
    echo "\nResult:\n" . json_encode($result, JSON_PRETTY_PRINT) . "\n";
    exit;
}

// Handle AJAX actions from the Web Dashboard
if (isset($_POST['action'])) {
    header('Content-Type: application/json');
    
    switch ($_POST['action']) {
        case 'start':
            file_put_contents(BASE_DIR . '/fetch_active', '1');
            echo json_encode(['status' => 'success', 'message' => 'Auto Fetch active flag set to ON']);
            break;
            
        case 'stop':
            if (file_exists(BASE_DIR . '/fetch_active')) {
                unlink(BASE_DIR . '/fetch_active');
            }
            echo json_encode(['status' => 'success', 'message' => 'Fetching stopped']);
            break;
            
        case 'status':
            $isActive = file_exists(BASE_DIR . '/fetch_active');
            $lastRun = file_exists(STATUS_FILE) ? json_decode(file_get_contents(STATUS_FILE), true) : null;
            $logs = file_exists(LOG_FILE) ? array_slice(file(LOG_FILE), -15) : [];
            
            echo json_encode([
                'active' => $isActive,
                'lastRun' => $lastRun,
                'logs' => $logs
            ]);
            break;
            
        case 'fetch':
            // automatic browser loop: honours CEB limits, skips data fetched recently
            $result = runFullDailyFetch($host, $dbname, $username, $password, false, false);
            echo json_encode($result);
            break;

        case 'manual_fetch_all':
            // "Manual Fetch All Now" button: ignores the skip-if-recent rule (CEB limits still apply)
            $result = runFullDailyFetch($host, $dbname, $username, $password, false, true);
            echo json_encode($result);
            break;
    }
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CEB Data Controller - Samanala Complex</title>
    <style>
        :root {
            --primary: #1e5631;
            --primary-hover: #164024;
            --danger: #d9534f;
            --danger-hover: #c9302c;
            --bg: #f4f6f9;
            --card-bg: #ffffff;
            --text-main: #333333;
            --border: #e1e4e8;
        }
        * { box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; 
            padding: 30px 20px; 
            background-color: var(--bg);
            color: var(--text-main);
            margin: 0;
        }
        .container { 
            max-width: 950px; 
            margin: 0 auto; 
            background: var(--card-bg);
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.06);
        }
        h1 { 
            margin-top: 0;
            color: var(--primary);
            font-size: 28px;
            border-bottom: 2px solid var(--border);
            padding-bottom: 15px;
        }
        .controls {
            margin: 20px 0;
            display: flex;
            gap: 12px;
            flex-wrap: wrap;
        }
        button {
            padding: 12px 24px;
            cursor: pointer;
            background: var(--primary);
            color: white;
            border: none;
            border-radius: 6px;
            font-size: 15px;
            font-weight: 600;
            transition: background 0.2s, transform 0.1s;
        }
        button:hover { background: var(--primary-hover); }
        button:active { transform: scale(0.98); }
        #stopBtn { background: var(--danger); }
        #stopBtn:hover { background: var(--danger-hover); }
        #manualFetchBtn { background: #2e7d32; }
        
        .status-panel { 
            background: #f8fafc; 
            padding: 20px; 
            border-radius: 8px;
            border: 1px solid var(--border);
            margin: 20px 0;
        }
        .status-panel h3 { margin-top: 0; color: #1a202c; }
        .status-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
        }
        .status-card {
            background: white;
            padding: 12px 16px;
            border-radius: 6px;
            border: 1px solid var(--border);
        }
        .status-card .label { font-size: 13px; color: #718096; margin-bottom: 4px; }
        .status-card .val { font-size: 16px; font-weight: bold; }
        
        .status-running { color: #2e7d32; }
        .status-stopped { color: #c62828; }

        .cron-info-box {
            background: #eef7ee;
            border-left: 4px solid #2e7d32;
            padding: 16px;
            margin: 20px 0;
            border-radius: 0 6px 6px 0;
        }
        .cron-info-box h4 { margin: 0 0 8px 0; color: #1e5631; }
        .cron-code {
            background: #272822;
            color: #f8f8f2;
            padding: 10px 14px;
            border-radius: 6px;
            font-family: monospace;
            font-size: 13px;
            overflow-x: auto;
            margin-top: 8px;
        }

        .log-section h3 { margin-bottom: 8px; }
        .log-panel {
            height: 350px;
            overflow-y: auto;
            background: #1e1e1e;
            color: #00ff66;
            padding: 15px;
            border-radius: 6px;
            font-family: Consolas, Monaco, "Courier New", monospace;
            font-size: 13px;
            line-height: 1.5;
            white-space: pre-wrap;
            word-wrap: break-word;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>CEB Data Controller</h1>
        
        <div class="controls">
            <button id="startBtn">Start Auto Fetch</button>
            <button id="stopBtn">Stop Auto Fetch</button>
            <button id="manualFetchBtn">Manual Fetch All Now</button>
        </div>

        <div class="cron-info-box">
            <h4>⏰ Daily 5:00 AM Automated Schedule</h4>
            <p style="margin: 0 0 6px 0; font-size: 14px;">
                <strong>Important:</strong> this page does not create the schedule by itself. Add the cron job below <strong>once</strong> in
                cPanel &rarr; Cron Jobs. It checks every 30 minutes; the script ignores checks before 5:00 AM (Sri Lanka time),
                saves the data at the first check after 5:00 AM, and then stops for that day. It retries automatically if CEB data is not ready.
            </p>
            <p style="margin: 0; font-size: 13px;">cPanel cron: Minute <code>*/30</code>, Hour/Day/Month/Weekday <code>*</code>, Command:</p>
            <div class="cron-code">/usr/local/bin/php /home/samanal4/public_html/test/test/cron_daily.php >> /home/samanal4/cron_daily.log 2>&amp;1</div>
            <p style="margin: 8px 0 0 0; font-size: 12px; color: #555;">
                If "php" is not found in the log, use the PHP path shown by <code>which php</code> in cPanel Terminal. The secret token for URL-style cron is kept in config.php.
            </p>
        </div>

        <?php
        $hbData = file_exists(HEARTBEAT_FILE) ? json_decode((string) @file_get_contents(HEARTBEAT_FILE), true) : [];
        $hbData = is_array($hbData) ? $hbData : [];
        $doneInfo = file_exists(DAILY_DONE_FILE) ? json_decode((string) @file_get_contents(DAILY_DONE_FILE), true) : [];
        $doneToday = is_array($doneInfo) && ($doneInfo['date'] ?? '') === date('Y-m-d');
        $lastCronTime = (int) ($hbData['last_cron_time'] ?? 0);
        $cronAlive = $lastCronTime && (time() - $lastCronTime) < 3 * 3600;
        $srcNames = ['cli' => 'cPanel cron (PHP)', 'web' => 'cPanel cron (URL)'];
        ?>
        <div style="margin: 0 0 18px 0; padding: 12px 16px; border-radius: 8px; font-size: 14px; background: <?php echo ($doneToday && $cronAlive) ? '#eaf7ee' : '#fff4e5'; ?>; border: 1px solid <?php echo ($doneToday && $cronAlive) ? '#b7dfc2' : '#f0c98a'; ?>;">
            <div><strong>Automatic save today (<?php echo date('Y-m-d'); ?>):</strong>
                <?php if ($doneToday): ?>
                    ✅ completed at <?php echo htmlspecialchars($doneInfo['completed_at'] ?? ''); ?>
                <?php elseif (date('H:i') < DAILY_RUN_TIME): ?>
                    ⏳ waiting for <?php echo DAILY_RUN_TIME; ?>
                <?php else: ?>
                    ⏳ not completed yet
                <?php endif; ?>
            </div>
            <div><strong>cPanel cron last checked:</strong>
                <?php if ($lastCronTime): ?>
                    <?php echo date('Y-m-d H:i:s', $lastCronTime); ?> (<?php echo htmlspecialchars($srcNames[$hbData['last_cron_source'] ?? ''] ?? 'cron'); ?>)
                    <?php if (!$cronAlive): ?> &mdash; ❌ <strong>no cron check in the last 3 hours. Check the cron job in cPanel.</strong><?php endif; ?>
                <?php else: ?>
                    ❌ <strong>never. The cron job is not set up (or not working) in cPanel yet.</strong>
                <?php endif; ?>
            </div>
            <?php if (!empty($hbData['last_message'])): ?>
                <div style="font-size: 12px; color: #555;">Last automatic result (<?php echo date('Y-m-d H:i', (int) ($hbData['last_result_time'] ?? 0)); ?>): <?php echo htmlspecialchars($hbData['last_message']); ?></div>
            <?php endif; ?>
        </div>

        <div class="status-panel">
            <h3>Status Information</h3>
            <div class="status-grid">
                <div class="status-card">
                    <div class="label">Current Status</div>
                    <div class="val" id="currentStatus">Checking...</div>
                </div>
                <div class="status-card">
                    <div class="label">Last Run</div>
                    <div class="val" id="lastRunTime">Checking...</div>
                </div>
                <div class="status-card">
                    <div class="label">Next Scheduled Run</div>
                    <div class="val" id="nextRunTime">Checking...</div>
                </div>
            </div>
        </div>
        
        <div class="log-section">
            <h3>Live Execution Log</h3>
            <div id="logPanel" class="log-panel"></div>
        </div>
    </div>

    <script>
        let fetchTimer = null;
        const UPDATE_INTERVAL_MS = 660000; // 11 minutes (CEB allows the status call once per 10 min)

        function performFetch(redirectOnComplete = false, manual = false) {
            console.log('Attempting to perform fetch...');
            const btn = document.getElementById('manualFetchBtn');
            const originalText = btn.textContent;
            btn.textContent = 'Fetching data...';
            btn.disabled = true;

            fetch('', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: manual ? 'action=manual_fetch_all' : 'action=fetch'
            })
            .then(response => response.json())
            .then(data => {
                console.log('Fetch response:', data);
                btn.textContent = originalText;
                btn.disabled = false;
                updateStatus();

                if (redirectOnComplete) {
                    window.location.href = 'index.php';
                }
            })
            .catch(error => {
                console.error('Error during fetch:', error);
                btn.textContent = originalText;
                btn.disabled = false;
                updateStatus();

                if (redirectOnComplete) {
                    window.location.href = 'index.php';
                }
            });
        }
        
        function updateStatus() {
            fetch('', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: 'action=status'
            })
            .then(response => response.json())
            .then(data => {
                document.getElementById('currentStatus').textContent = 
                    data.active ? 'Running' : 'Stopped';
                document.getElementById('currentStatus').className = 
                    'val ' + (data.active ? 'status-running' : 'status-stopped');
                
                if (data.lastRun) {
                    document.getElementById('lastRunTime').textContent = 
                        data.lastRun.last_run || 'Never';
                    document.getElementById('nextRunTime').textContent = 
                        data.lastRun.next_run || 'Not scheduled';
                } else {
                    document.getElementById('lastRunTime').textContent = 'Never';
                    document.getElementById('nextRunTime').textContent = 'Not scheduled';
                }
                
                const logPanel = document.getElementById('logPanel');
                if (data.logs && data.logs.length > 0) {
                    logPanel.innerHTML = data.logs.join('<br>');
                    logPanel.scrollTop = logPanel.scrollHeight;
                } else {
                    logPanel.innerHTML = 'No logs recorded yet.';
                }
            })
            .catch(error => console.error('Error fetching status:', error));
        }
        
        function startFetching() {
            fetch('', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: 'action=start'
            })
            .then(response => response.json())
            .then(data => {
                alert(data.message);
                if (data.status === 'success') {
                    if (fetchTimer) {
                        clearInterval(fetchTimer);
                    }
                    performFetch();
                    fetchTimer = setInterval(performFetch, UPDATE_INTERVAL_MS);
                }
                updateStatus();
            })
            .catch(error => console.error('Error starting fetch:', error));
        }
        
        function stopFetching() {
            fetch('', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: 'action=stop'
            })
            .then(response => response.json())
            .then(data => {
                alert(data.message);
                if (fetchTimer) {
                    clearInterval(fetchTimer);
                    fetchTimer = null;
                }
                updateStatus();
            })
            .catch(error => console.error('Error stopping fetch:', error));
        }
        
        document.getElementById('startBtn').addEventListener('click', startFetching);
        document.getElementById('stopBtn').addEventListener('click', stopFetching);
        
        document.getElementById('manualFetchBtn').addEventListener('click', () => {
            performFetch(false, true);
        });
        
        updateStatus();
        setInterval(updateStatus, 8000);

        function initializeAutoFetchTimer() {
            fetch('', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: 'action=status'
            })
            .then(response => response.json())
            .then(data => {
                if (data.active && !fetchTimer) {
                    console.log('Re-initializing auto fetch timer based on server status.');
                    fetchTimer = setInterval(performFetch, UPDATE_INTERVAL_MS);
                }
            })
            .catch(error => console.error('Error initializing auto fetch timer:', error));
        }
        initializeAutoFetchTimer();
    </script>
</body>
</html>
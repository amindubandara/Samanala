<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache, no-store, must-revalidate');

$response = [
    'ok' => false,
    'source' => 'none',
    'recordDate' => date('Y-m-d'),
    'plants' => [],
    'totals' => [
        'dailyGen' => 0,
        'annualGen' => 0,
        'expectedAnnualGen' => 0,
        'runningUnits' => 0,
        'maintenanceUnits' => 0,
        'stoppedUnits' => 0
    ],
    'reservoirs' => []
];

function mapPlantKey($plantName) {
    $n = strtolower(trim($plantName));
    if (strpos($n, 'samanala') !== false) return 'SMW';
    if (strpos($n, 'kukule') !== false) return 'KUK';
    if (strpos($n, 'uma') !== false) return 'UMA';
    if (strpos($n, 'ingini') !== false || strpos($n, 'ingeni') !== false) return 'ING';
    if (strpos($n, 'udawala') !== false) return 'UDA';
    return strtoupper(substr(preg_replace('/[^a-zA-Z]/', '', $plantName), 0, 3));
}

function fetchLiveHtml($url) {
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_TIMEOUT => 10,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_SSL_VERIFYPEER => false,
            CURLOPT_USERAGENT => 'SamanalaPortal/1.0'
        ]);
        $html = curl_exec($ch);
        $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        if ($html && $code >= 200 && $code < 400) return $html;
    }
    $ctx = stream_context_create([
        'http' => ['timeout' => 10],
        'ssl' => ['verify_peer' => false, 'verify_peer_name' => false]
    ]);
    return @file_get_contents($url, false, $ctx);
}

// 1. Try live HTTPS feed from samanalacomplex.lk/test/test/index.php
$liveUrl = 'https://samanalacomplex.lk/test/test/index.php';
$html = fetchLiveHtml($liveUrl);

if ($html && strlen($html) > 1000) {
    libxml_use_internal_errors(true);
    $dom = new DOMDocument();
    $dom->loadHTML('<?xml encoding="utf-8" ?>' . $html);
    $xpath = new DOMXPath($dom);

    // Parse Energy Table (MWh -> convert to GWh for portal display, also include raw MWh)
    $energyHeaders = [];
    $thNodes = $xpath->query("//table[contains(@class,'energy-table')]//thead//th");
    foreach ($thNodes as $idx => $th) {
        if ($idx === 0) continue;
        $energyHeaders[] = trim($th->textContent);
    }

    $trNodes = $xpath->query("//table[contains(@class,'energy-table')]//tbody//tr");
    $dailyVals = [];
    $dateVals = [];
    foreach ($trNodes as $rIdx => $tr) {
        $tds = $xpath->query(".//td", $tr);
        $rowLabel = $tds->length > 0 ? strtolower(trim($tds->item(0)->textContent)) : '';
        $vals = [];
        for ($i = 1; $i < $tds->length; $i++) {
            $vals[] = trim($tds->item($i)->textContent);
        }
        if (strpos($rowLabel, 'daily gen') !== false) {
            $dailyVals = $vals;
        } elseif (strpos($rowLabel, 'date') !== false) {
            $dateVals = $vals;
        }
    }

    if (!empty($dateVals)) {
        $response['recordDate'] = $dateVals[0];
    }

    foreach ($energyHeaders as $i => $hName) {
        if (strtolower($hName) === 'total') continue;
        $key = mapPlantKey($hName);
        $rawMwh = isset($dailyVals[$i]) ? (float)str_replace(',', '', $dailyVals[$i]) : 0.0;
        $gwh = round($rawMwh / 1000.0, 3);
        if (!isset($response['plants'][$key])) {
            $response['plants'][$key] = [
                'id' => $key,
                'name' => $hName,
                'units' => [],
                'dailyGen' => $gwh,
                'dailyMwh' => $rawMwh,
                'annualGen' => null,
                'expectedAnnualGen' => null
            ];
        } else {
            $response['plants'][$key]['dailyGen'] = $gwh;
            $response['plants'][$key]['dailyMwh'] = $rawMwh;
        }
        $response['totals']['dailyGen'] += $gwh;
    }

    // Parse Unit Status Grid (.graph .graph-header & .graph-row)
    $graphHeaders = [];
    foreach ($xpath->query("//div[contains(@class,'graph')]//div[contains(@class,'graph-header')]") as $gh) {
        $graphHeaders[] = trim($gh->textContent);
    }
    foreach ($xpath->query("//div[contains(@class,'graph')]//div[contains(@class,'graph-row')]") as $gr) {
        $cells = $xpath->query(".//div[contains(@class,'graph-cell')]", $gr);
        foreach ($cells as $colIdx => $cell) {
            if (!isset($graphHeaders[$colIdx])) continue;
            $pKey = mapPlantKey($graphHeaders[$colIdx]);
            if (!isset($response['plants'][$pKey])) {
                $response['plants'][$pKey] = [
                    'id' => $pKey,
                    'name' => $graphHeaders[$colIdx],
                    'units' => [],
                    'dailyGen' => 0,
                    'dailyMwh' => 0,
                    'annualGen' => null,
                    'expectedAnnualGen' => null
                ];
            }
            $cls = $cell->getAttribute('class');
            if (strpos($cls, 'status-running') !== false) {
                $response['plants'][$pKey]['units'][] = 'R';
                $response['totals']['runningUnits']++;
            } elseif (strpos($cls, 'status-maintenance') !== false) {
                $response['plants'][$pKey]['units'][] = 'PO';
                $response['totals']['maintenanceUnits']++;
            } elseif (strpos($cls, 'status-stopped') !== false) {
                $response['plants'][$pKey]['units'][] = 'FO';
                $response['totals']['stoppedUnits']++;
            }
        }
    }

    // Fallback pie counts if regex matches statusPieChart
    if (preg_match('/statusPieChart\s*=\s*new\s*Chart[\s\S]*?data:\s*\[([\d,\s]+)\]/', $html, $pm)) {
        $parts = array_map('intval', explode(',', $pm[1]));
        if (count($parts) >= 3 && ($response['totals']['runningUnits'] + $response['totals']['maintenanceUnits'] + $response['totals']['stoppedUnits']) === 0) {
            $response['totals']['runningUnits'] = $parts[0];
            $response['totals']['maintenanceUnits'] = $parts[1];
            $response['totals']['stoppedUnits'] = $parts[2];
        }
    }

    // Parse Reservoir JSON (`const data = {...};`)
    if (preg_match('/const\s+data\s*=\s*(\{[\s\S]*?\});/', $html, $rm)) {
        $resJson = json_decode($rm[1], true);
        if (is_array($resJson)) {
            foreach ($resJson as $rKey => $rVal) {
                $response['reservoirs'][$rKey] = [
                    'name' => $rVal['name'] ?? $rKey,
                    'level' => isset($rVal['level']) ? (float)$rVal['level'] : 0,
                    'percentage' => isset($rVal['percentage']) ? max(0, min(100, (float)$rVal['percentage'])) : 0,
                    'minLevel' => $rVal['levelRange']['min'] ?? 0,
                    'maxLevel' => $rVal['levelRange']['max'] ?? 1000,
                    'color' => $rVal['color'] ?? '#3498db'
                ];
            }
        }
    }

    $response['ok'] = true;
    $response['source'] = 'live_https';
    echo json_encode($response, JSON_UNESCAPED_UNICODE);
    exit;
}

// 2. Fallback: Direct MySQL connection (works when hosted on samanalacomplex.lk server)
try {
    $conn = new PDO("mysql:host=www.samanalacomplex.lk;dbname=samanal4_livedata;charset=utf8mb4", "samanal4_data", "samanal41679", [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_TIMEOUT => 3
    ]);

    $stmt = $conn->prepare("SELECT plant_name, generation_unit_name, status, stop_reason FROM power_generation_stats WHERE plant_name != 'Thambapawani PS' ORDER BY plant_name ASC, generation_unit_name ASC");
    $stmt->execute();
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $key = mapPlantKey($row['plant_name']);
        if (!isset($response['plants'][$key])) {
            $response['plants'][$key] = ['id' => $key, 'name' => $row['plant_name'], 'units' => [], 'dailyGen' => 0, 'annualGen' => null, 'expectedAnnualGen' => null];
        }
        if ($row['status'] == "1") {
            $response['plants'][$key]['units'][] = 'R';
            $response['totals']['runningUnits']++;
        } elseif ($row['status'] == "0" && $row['stop_reason'] == "1") {
            $response['plants'][$key]['units'][] = 'PO';
            $response['totals']['maintenanceUnits']++;
        } else {
            $response['plants'][$key]['units'][] = 'FO';
            $response['totals']['stoppedUnits']++;
        }
    }

    $response['ok'] = true;
    $response['source'] = 'mysql';
} catch (Throwable $e) {
    $response['ok'] = false;
    $response['error'] = $e->getMessage();
}

echo json_encode($response, JSON_UNESCAPED_UNICODE);

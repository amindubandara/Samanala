<?php //index.php
// Database connection details
$host = "www.samanalacomplex.lk";
$dbname = "samanal4_livedata";
$username = "samanal4_data";
$password = "samanal41679";


// Create connection
try {
    $conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    // Set the PDO error mode to exception
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Prepare SQL query to get power generation stats - excluding Thambapawani PS
    // *** MODIFIED: Added stop_reason to the SELECT query ***
    $stmt = $conn->prepare("SELECT plant_name, generation_unit_name, status, stop_reason FROM power_generation_stats WHERE plant_name != 'Thambapawani PS'");
    $stmt->execute();

    // Set the resulting array to associative
    $result = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Prepare SQL query to get Thambapawani PS data separately
    // *** MODIFIED: Added stop_reason to the SELECT query ***
    $stmt_thamba = $conn->prepare("SELECT plant_name, generation_unit_name, status, stop_reason FROM power_generation_stats WHERE plant_name = 'Thambapawani PS'");
    $stmt_thamba->execute();

    // Set the resulting array to associative
    $thambapawani_result = $stmt_thamba->fetchAll(PDO::FETCH_ASSOC);

    // Process data for the main graph
    $plantNames = [];
    $generationUnits = [];
    $graphData = [];
    $runningCount = 0;
    $stoppedForMaintenanceCount = 0; // New count for yellow
    $stoppedCount = 0; // Count for red

    foreach ($result as $row) {
        if (!in_array($row['plant_name'], $plantNames)) {
            $plantNames[] = $row['plant_name'];
        }

        if (!in_array($row['generation_unit_name'], $generationUnits)) {
            $generationUnits[] = $row['generation_unit_name'];
        }

        $graphData[] = [
            'plant' => $row['plant_name'],
            'unit' => $row['generation_unit_name'],
            'status' => $row['status'],
            'stop_reason' => $row['stop_reason'] // Store stop_reason
        ];

        // Count running, stopped for maintenance, and stopped units
        if ($row['status'] == "1") {
            $runningCount++;
        } elseif ($row['status'] == "0") {
            if ($row['stop_reason'] == "1") {
                $stoppedForMaintenanceCount++;
            } else {
                $stoppedCount++;
            }
        }
    }


// --- Start of Energy Generation Data Fetching (from index (10).php) ---
$energyPlantData = []; // Will store net_energy, annual_gen, expected_annual_gen for each plant
$latestEnergyDate = null;

// 1. Find the maximum (latest) reading date from the database
$stmtEnergyDate = $conn->query("SELECT MAX(reading_date) AS latest_date FROM power_generation_energy_stats2");
$resultEnergyDate = $stmtEnergyDate->fetch();
if ($resultEnergyDate && $resultEnergyDate['latest_date']) {
    $latestEnergyDate = $resultEnergyDate['latest_date'];
}

if ($latestEnergyDate) {
    // 2. Calculate the date for the day before the latest date
    $previousDayDate = date('Y-m-d H:i:s', strtotime($latestEnergyDate . ' -1 day'));

    // 3. FETCH THE PREVIOUS DAY'S *ANNUAL* GENERATION
    $stmtPreviousDayData = $conn->prepare("
        SELECT plant_name, annual_gen
        FROM power_generation_energy_stats2
        WHERE reading_date = :previous_date
    ");
    $stmtPreviousDayData->execute([':previous_date' => $previousDayDate]);
    // Fetch results into an associative array where plant_name is the key
    $previousDayAnnualGen = $stmtPreviousDayData->fetchAll(PDO::FETCH_KEY_PAIR);

    // 4. Fetch the full data for the latest date. We need the 'id' for the update.
    // We are also fetching 'expected_annual_gen' here to populate the final array.
    // This value will NOT be modified.
    $stmtEnergyData = $conn->prepare("
        SELECT id, plant_name, net_energy, annual_gen, expected_annual_gen
        FROM power_generation_energy_stats2
        WHERE reading_date = :latest_date
        ORDER BY plant_name ASC
    ");
    $stmtEnergyData->execute([':latest_date' => $latestEnergyDate]);
    
    // 5. Prepare the UPDATE statement outside the loop for efficiency
    // This statement only updates the 'annual_gen' column.
    $stmtUpdate = $conn->prepare("
        UPDATE power_generation_energy_stats2
        SET annual_gen = :annual_gen
        WHERE id = :id
    ");

    // 6. Loop through the latest data, calculate the new value, and save it to the database
    foreach ($stmtEnergyData as $row) {
        $plantName = $row['plant_name'];
        $latestDayNetEnergy = $row['net_energy'];
        $recordId = $row['id'];
        
        // Get the previous day's annual_gen. Use 0 if the record is not found (e.g., first day of the year).
        $previousDayAnnualGenValue = $previousDayAnnualGen[$plantName] ?? 0;

        // CALCULATE THE NEW ANNUAL_GEN as the sum of the previous day's ANNUAL_GEN and the latest day's NET_ENERGY
        $calculatedAnnualGen = ($previousDayAnnualGenValue + $latestDayNetEnergy);

        // Execute the prepared UPDATE query to save the calculated value
        $stmtUpdate->execute([
            ':annual_gen' => $calculatedAnnualGen,
            ':id' => $recordId
        ]);

        // Populate the final array with the new calculated value for display
        // The 'expected_annual_gen' value is read from the fetched row and used here.
        // It is not changed or updated in the database.
        $energyPlantData[$plantName] = [
            'net_energy' => ($latestDayNetEnergy),
            'annual_gen' => $calculatedAnnualGen,
            'expected_annual_gen' => $row['expected_annual_gen']
        ];
    }
}
// --- End of Energy Generation Data Fetching ---

   // --- START OF NEW RESERVOIR DATA FETCHING AND PROCESSING ---
    $reservoirData = [];
    $stmt = $conn->query("SELECT reservoir_name, water_level_converted FROM reservoir_levels");
    $dbReservoirData = $stmt->fetchAll(PDO::FETCH_KEY_PAIR); // Fetch as an associative array: name => level

    // Define the desired display order of reservoirs
    $displayOrder = [
        'Kukule Pond',
        'Samanalawewa Reservoir',
        'Udawalawa Reservoir', 
        'Senanayake Samudraya',
        'Dyraaba Pond',
        'Puhulpola Pond',
    ];

    // Define a map of reservoir names to their colors
    $reservoirColors = [
        'Kukule Pond' => '#0056b3', // Deep blue 
        'Samanalawewa Reservoir' => '#36a2eb', // Lighter blue
        'Udawalawa Reservoir' => '#2a7c4a', // Dark green
        'Senanayake Samudraya' => '#8e44ad', // Purple
        'Dyraaba Pond' => '#e74c3c', // Red
        'Puhulpola Pond' => '#f39c12', // Orange
    ];

    // Process data according to the desired order
    foreach ($displayOrder as $reservoirName) {
        // Check if the reservoir data exists in the fetched database results
        if (isset($dbReservoirData[$reservoirName])) {
            $level = (float)$dbReservoirData[$reservoirName];
            
            // Set min and max levels based on the reservoir
            switch ($reservoirName) {
                case 'Kukule Pond':
                    $minLevel = 204.25;
                    $maxLevel = 206;
                    break;
                case 'Samanalawewa Reservoir':
                    $minLevel = 424;
                    $maxLevel = 460;
                    break;
                case 'Udawalawa Reservoir':
                    $minLevel = 82;
                    $maxLevel = 88.39;
                    break;
                    
                default:
                    // Use default values for other reservoirs
                    $minLevel = 0; 
                    $maxLevel = 1000;
                    break;
                    
            }

            $percentage = ($maxLevel > $minLevel) ? (($level - $minLevel) / ($maxLevel - $minLevel)) * 100 : 0;
            
            $reservoirNameKey = strtolower(str_replace(' ', '', $reservoirName));
            $color = $reservoirColors[$reservoirName] ?? '#3498db';

            $reservoirData[$reservoirNameKey] = [
                'name' => $reservoirName,
                'level' => $level,
                'percentage' => round($percentage, 2),
                'levelRange' => ['min' => $minLevel, 'max' => $maxLevel],
                'color' => $color
            ];
        }
    }

    $jsonData = json_encode($reservoirData);
// --- END OF NEW RESERVOIR DATA FETCHING AND PROCESSING ---


} catch(PDOException $e) {
    $error_message = "Connection failed: " . $e->getMessage();
}
// *** NEW ADDITION: Calculate the total daily generation for all plants ***
    $totalDailyGen = 0;
    foreach ($energyPlantData as $data) {
        $totalDailyGen += $data['net_energy'];
    }

    // *** ADDED: Calculate the total Annual Gen for all plants ***
    $totalAnnualGen = 0;
    foreach ($energyPlantData as $data) {
        $totalAnnualGen += $data['annual_gen'];
    }

    // *** ADDED: Calculate the total Expected Annual Gen for all plants ***
    $totalExpectedAnnualGen = 0;
    foreach ($energyPlantData as $data) {
        $totalExpectedAnnualGen += $data['expected_annual_gen'];
    }
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Power Generation & Reservoir Stats</title>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/3.9.1/chart.min.js"></script>
    <style>
        /* Your original CSS for power generation stats */
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            margin: 0;
            padding: 30px;
            background-color: #f5f5f5;
        }

        h1 {
            text-align: center;
            color: #2c3e50;
            margin-bottom: 15px;
            font-size: 1.5rem;
        }

        .dashboard {
            display: flex;
            flex-wrap: wrap;
            margin-bottom: 20px;
            position: relative;
        }

        .stats-summary {
            display: flex;
            gap: 15px;
            margin-bottom: 15px;
            width: 100%;
        }

        .stat-card {
            flex: 1;
            padding: 20px 25px;
            border-radius: 8px;
            box-shadow: 0 0 5px rgba(0, 0, 0, 0.1);
            text-align: center;
        }

        .stat-card.running {
            background-color: rgba(46, 204, 113, 0.2);
            border-left: 4px solid #2ecc71;
        }

        .stat-card.stopped {
            background-color: rgba(231, 76, 60, 0.2);
            border-left: 4px solid #e74c3c;
        }

        .stat-card.total {
            background-color: rgba(52, 152, 219, 0.2);
            border-left: 4px solid #3498db;
        }

        .stat-value {
            font-size: 1.5rem;
            font-weight: bold;
            margin: 5px 0;
        }

        .stat-label {
            font-size: 0.9rem;
            color: #7f8c8d;
        }

        .chart-container {
            position: absolute;
            top: 38px;
            right: 0;
            width: 200px;
            height: 200px;
            z-index: 10;
        }

        /* --- NEW STATUS STYLES --- */
        .status-running {
            background-color: #2ecc71;
            color: white;
            padding: 5px 8px;
            border-radius: 4px;
            font-weight: bold;
            font-size: 0.8rem;
        }

        .status-stopped {
            background-color: #e74c3c;
            color: white;
            padding: 5px 8px;
            border-radius: 4px;
            font-weight: bold;
            font-size: 0.8rem;
        }

        .status-maintenance {
            background-color: #f1c40f;
            color: #333;
            padding: 5px 8px;
            border-radius: 4px;
            font-weight: bold;
            font-size: 0.8rem;
        }
        /* --- END NEW STATUS STYLES --- */

        .error-message {
            color: #e74c3c;
            text-align: center;
            font-weight: bold;
            padding: 20px;
        }

        /* Compact Graph Styles */
        .graph-container {
            margin-top: 20px;
            overflow-x: auto;
            width: 900px;
            min-width: 500px;
        }

        .graph {
            display: grid;
            border: 1px solid #ddd;
            border-radius: 8px;
            padding: 10px;
            grid-template-columns: 120px repeat(<?php echo count($plantNames); ?>, minmax(80px, 1fr));
            font-size: 0.9rem;
            gap:12px;
        }

        .graph-header {
            font-weight: bold;
            text-align: center;
            padding: 4px 5px;
            background-color: #3498db;
            color: white;
            border-radius: 4px;
            margin-bottom: 5px;
            font-size: 0.8rem;
        }

        .graph-row {
            display: contents;
        }

        .graph-label {
            font-weight: bold;
            padding: 6px 5px;
            display: flex;
            align-items: center;
            font-size: 0.8rem;
        }

        .graph-cell {
            padding: 8px 5px;
            text-align: center;
            margin: 1px;
            border-radius: 4px;
            font-size: 0.8rem;
            width:80px;
             align-items: center;
            
        }

        .legend {
            display: flex;
            justify-content: center;
            margin-top: 15px;
            gap: 20px;
        }

        .legend-item {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 0.8rem;
        }

        .legend-color {
            width: 16px;
            height: 16px;
            border-radius: 4px;
        }

        h2 {
            font-size: 1.2rem;
            color: #2c3e50;
            margin: 25px 0 15px;
            text-align: center;
        }


        /* NEW STYLES for Energy Generation Table */
        .energy-section {
            margin-top: 30px;
            background-color: #e3f2e1;
            padding: 0;
        }

        .energy-section h1 {
            color: white;
            background-color: #2a6442;
            padding: 10px 20px;
            margin: 0;
            text-align: left;
            font-size: 1.2rem;
        }

        .energy-table-container {
            overflow-x: auto;
            margin-top: 0;
        }

        .energy-table {
            width: 100%;
            border-collapse: collapse;
            font-family: inherit;
        }

        .energy-table th, .energy-table td {
            padding: 10px;
text-align: right;
padding-left: 45px;
            border: none;
            white-space: nowrap;
            font-weight: normal;
        }

        .energy-table th {
            background-color: #2a6442;
            color: white;
            font-weight: 600;
            text-align: center;
        }
        
        .energy-table th:first-child {
            background-color: #2a6442;
            text-align: left;
            padding-left: 20px;
        }
        
        .energy-table tr:nth-child(2) {
             background-color: #f7fff5;
        }
        
        .energy-table tr:nth-child(3) {
             background-color: #e6f9e3;
        }
        
        .energy-table tr:nth-child(4) {
             background-color: #f7fff5;
        }
        
        .energy-table tr:nth-child(5) {
             background-color: #e6f9e3;
        }
        
        /* Specific styling for the first column */
        .energy-table td:first-child {
            text-align: left;
            padding-left: 8px;
            font-weight: bold;
            color: #2a6442;
        }
        
        /* Remove the latest date display as it's not in the image */
        .energy-date-display {
            display: none;
        }

        /* --- START OF NEW RESERVOIR CSS --- */
        .reservoir-header {
            background: linear-gradient(to right, #2c3e50, #3498db);
            color: white;
            padding: 20px 20px;
            text-align: center;
            margin-bottom: 19px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        }

        .reservoir-header h1 {
            margin: 0;
            font-size: 1.6em;
            letter-spacing: 0.5px;
        }

       .reservoir-dashboard {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 18px;
    padding: 12px;
    justify-items: center; /* centers cards horizontally */
}

/* Adjust reservoir-card width to 100% inside grid cell */
.reservoir-card {
    width: 100%;
    max-width: 320px; /* optional max width */
    min-width: unset; /* reset previous min-width */
}


        .reservoir-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
        }

        .reservoir-card h2 {
            color: #2980b9;
            margin-top: 0;
            margin-bottom: 15px;
            font-size: 1.4em;
            font-weight: 600;
        }

        .graph-container-reservoir { /* Renamed to avoid conflicts */
            display: flex;
            justify-content: space-around;
            align-items: center;
            margin-top: 8px;
            gap: 15px;
        }

        .level-chart-wrapper {
            position: relative;
            width: 120px;
            height: 150px;
            display: flex;
            align-items: flex-end;
        }
        .level-chart-wrapper canvas {
            max-width: 100%;
            max-height: 100%;
        }

        .percentage-chart-wrapper {
            position: relative;
            width: 130px;
            height: 130px;
            display: flex;
            justify-content: center;
            align-items: center;
        }

        .percentage-chart-wrapper canvas {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
        }

        .percentage-text {
            position: relative;
            z-index: 1;
            font-size: 1.6em;
            font-weight: bold;
            color: #555;
            text-shadow: 1px 1px 2px rgba(0,0,0,0.05);
            transition: color 0.2s ease-in-out;
        }
        .percentage-chart-wrapper:hover .percentage-text {
            color: #2980b9;
        }
        @media (max-width: 1200px) {
            .reservoir-card {
                width: calc(33.33% - 30px);
            }
        }
        @media (max-width: 1024px) {
            .reservoir-card {
                width: calc(45% - 30px);
            }
        }
        @media (max-width: 768px) {
            .reservoir-card {
                width: 90%;
                min-width: unset;
            }
            .reservoir-dashboard {
                padding: 10px;
            }
            .reservoir-header h1 {
                font-size: 1.4em;
            }
            .graph-container-reservoir {
                flex-direction: column;
                gap: 10px;
            }
        }
        /* --- END OF NEW RESERVOIR CSS --- */

        /* ===== RESPONSIVE LAYOUT FIX (status grid + pie chart + reservoir cards) ===== */
        *, *::before, *::after { box-sizing: border-box; }

        /* Status grid and pie sit side by side on wide screens, stack and center on narrow ones */
        .dashboard {
            display: flex;
            flex-wrap: wrap;
            align-items: flex-start;
            justify-content: center;
            gap: 24px 40px;
            position: relative;
        }
        .graph-container {
            order: 1;
            flex: 1 1 520px;
            width: auto;
            min-width: 0;
            max-width: 900px;
            overflow-x: auto;
            margin-top: 20px;
        }
        .chart-container {
            order: 2;
            position: relative;      /* was absolute: it floated over the grid on small screens */
            top: auto;
            right: auto;
            flex: 0 0 240px;
            width: 240px;
            height: 260px;
            margin-top: 20px;
            z-index: auto;
        }
        .graph { width: 100%; }
        .graph-cell { width: auto; min-height: 34px; }   /* fill the column instead of a fixed 80px */

        .reservoir-header h1 { color: #fff; }             /* was dark text on the dark gradient */

        @media (max-width: 1100px) {
            .reservoir-dashboard { grid-template-columns: repeat(2, 1fr); }
            .reservoir-card { width: 100%; max-width: 340px; }
        }
        @media (max-width: 768px) {
            body { padding: 12px; }
            .dashboard { flex-direction: column; align-items: center; }
            .graph-container { flex: 1 1 auto; width: 100%; }
            .chart-container { flex: 0 0 auto; width: min(260px, 100%); height: 260px; }
            .graph {
                grid-template-columns: 64px repeat(<?php echo count($plantNames); ?>, minmax(52px, 1fr));
                gap: 6px;
                padding: 6px;
                font-size: 0.75rem;
            }
            .graph-header { font-size: 0.62rem; padding: 4px 2px; word-break: break-word; }
            .graph-label { font-size: 0.7rem; padding: 4px 2px; }
            .legend { flex-wrap: wrap; gap: 10px 16px; }
            .energy-table th, .energy-table td { padding: 8px 10px; }
            .reservoir-dashboard { grid-template-columns: 1fr; }
            .reservoir-card { width: 100%; max-width: 360px; }
            .reservoir-header h1 { font-size: 1.15em; }
        }
        /* ===== END RESPONSIVE LAYOUT FIX ===== */

        /* ===== ENERGY TABLE: clean look (green title, dark header, striped rows, right-aligned numbers) ===== */
        .energy-section {
            background-color: transparent;
            margin-top: 30px;
            padding: 0 0 10px 0;
        }
        .energy-section h1 {
            background: none;
            color: #1a5c2e;
            text-align: center;
            font-size: 1.7rem;
            font-weight: 700;
            padding: 0;
            margin: 0 0 22px 0;
        }
        .energy-table-container {
            overflow-x: auto;
            border-radius: 10px;
            box-shadow: 0 1px 5px rgba(0, 0, 0, 0.08);
        }
        .energy-table {
            width: 100%;
            border-collapse: separate;
            border-spacing: 0;
            background: #fff;
            font-size: 15px;
        }
        .energy-table th, .energy-table td {
            padding: 14px 12px;
            text-align: right;
            white-space: nowrap;
        }
        .energy-table thead th,
        .energy-table thead th:first-child {
            background-color: #1b4d2b;
            color: #fff;
            font-size: 12.5px;
            font-weight: 700;
            letter-spacing: 0.3px;
            text-transform: uppercase;
            text-align: right;
            padding: 12px 12px;
        }
        .energy-table tbody tr:nth-child(odd)  { background-color: #ffffff; }
        .energy-table tbody tr:nth-child(even) { background-color: #f3f7fc; }
        .energy-table tbody td {
            color: #222;
            font-weight: 400;
        }
        .energy-table tbody td:first-child {
            text-align: left;
            padding-left: 12px;
            font-weight: 700;
            color: #1f2d3a;
        }
        @media (max-width: 768px) {
            .energy-section h1 { font-size: 1.25rem; }
            .energy-table { font-size: 13px; }
            .energy-table th, .energy-table td { padding: 10px 8px; }
            .energy-table thead th, .energy-table thead th:first-child { font-size: 11px; padding: 10px 8px; }
        }
        /* ===== END ENERGY TABLE ===== */
    </style>
</head>
<body>
     
    
<div class="energy-section">
<h1 style="text-align: center;">Daily & Annual Energy Generation Data</h1>
         <div class="energy-table-container">
             <table class="energy-table">
                 <?php if (isset($error_message)): ?>
                     <div class="error-message">
                         <?php echo $error_message; ?>
                     </div>
                 <?php elseif (!empty($energyPlantData)): ?>
                     <thead>
                         <tr>
                             <th></th>
                             <?php
                             foreach (array_keys($energyPlantData) as $plantName) {
                                 echo "<th>" . htmlspecialchars($plantName) . "</th>";
                             }
                             ?>
                             <th>Total</th>
                         </tr>
                     </thead>
                     <tbody>
                         <tr>
                             <td>Daily Gen. on latest date (MWh)</td>
                             <?php
                             foreach ($energyPlantData as $data) {
                                 echo "<td>" . htmlspecialchars(number_format($data['net_energy'], 3)) . "</td>";
                             }
                             ?>
                             <td><?php echo htmlspecialchars(number_format($totalDailyGen, 3)); ?></td>
                         </tr>
                         <tr>
                             <td>Latest Date of data</td>
                             <?php
                             foreach ($energyPlantData as $data) {
                                 echo "<td>" . htmlspecialchars(date('Y-m-d', strtotime($latestEnergyDate))) . "</td>";
                             }
                             ?>
                             <td><?php echo htmlspecialchars(date('Y-m-d', strtotime($latestEnergyDate))); ?></td>
                         </tr>
                     </tbody>
                 <?php else: ?>
                     <div class="no-data">No Hydro Power energy generation data available to display.</div>
                 <?php endif; ?>
             </table>
         </div>
     </div><br>
    <div class="container">
        <h1>Samanala Complex Hydro Power Stations Statistics</h1>

        <?php if (isset($error_message)): ?>
            <div class="error-message">
                <?php echo $error_message; ?>
            </div>
        <?php else: ?>
            <div class="dashboard">
                <div class="chart-container">
                    <canvas id="statusPieChart"></canvas>
                </div>
                <div class="graph-container">
                    <?php if (count($result) > 0): ?>
                        <div class="graph">
                            <div class="graph-label">Plant/Unit</div>
                            <?php foreach ($plantNames as $plant): ?>
                                <div class="graph-header"><?php echo htmlspecialchars($plant); ?></div>
                            <?php endforeach; ?>
                            <?php foreach ($generationUnits as $unit): ?>
                                <div class="graph-row">
                                    <div class="graph-label"><?php echo htmlspecialchars($unit); ?></div>
                                    <?php
                                    foreach ($plantNames as $plant):
                                        $found = false;
                                        $cellStatus = "N/A";
                                        $cellStopReason = "N/A";
                                        $cellClass = "";
                                        $displayText = "N/A";

                                        foreach ($graphData as $data) {
                                            if ($data['plant'] == $plant && $data['unit'] == $unit) {
                                                $found = true;
                                                $cellStatus = $data['status'];
                                                $cellStopReason = $data['stop_reason'];
                                                if ($cellStatus == "1") {
                                                    $cellClass = 'status-running';
                                                    $displayText = "";
                                                } elseif ($cellStatus == "0") {
                                                    if ($cellStopReason == "1") {
                                                        $cellClass = 'status-maintenance';
                                                        $displayText = "";
                                                    } else {
                                                        $cellClass = 'status-stopped';
                                                        $displayText = "";
                                                    }
                                                } else {
                                                    $displayText = htmlspecialchars($cellStatus);
                                                }
                                                break;
                                            }
                                        }
                                        ?>
                                        <?php if ($found): ?>
                                            <div class="graph-cell <?php echo $cellClass; ?>">
                                                <?php echo $displayText; ?>
                                            </div>
                                        <?php else: ?>
                                            <div class="graph-cell" style="background-color: #f8f9fa; color: #6c757d;">
                                            </div>
                                        <?php endif; ?>
                                    <?php endforeach; ?>
                                </div>
                            <?php endforeach; ?>
                        </div>
                        <div class="legend">
                            <div class="legend-item">
                                <div class="legend-color status-running"></div>
                                <span>Running</span>
                            </div>
                            <div class="legend-item">
                                <div class="legend-color status-maintenance"></div>
                                <span>Standstill</span>
                            </div>
                            <div class="legend-item">
                                <div class="legend-color status-stopped"></div>
                                <span>Force Outage</span>
                            </div>
                        </div>
                    <?php else: ?>
                        <div class="error-message">No records found to generate the graph</div>
                    <?php endif; ?>
                </div>
            </div>
        <?php endif; ?>
    </div><br>
<div class="reservoir-header">
        <h1>Major Reservoir Water Level & Percentage of Active Storage(MASL)</h1>
    </div>

    <div class="reservoir-dashboard">
        <?php foreach ($reservoirData as $key => $reservoir): ?>
        <div class="reservoir-card">
            <h2><?php echo htmlspecialchars($reservoir['name']); ?></h2>
            <div class="graph-container-reservoir">
                <div class="level-chart-wrapper">
                    <canvas id="<?php echo $key; ?>LevelChart"></canvas>
                </div>
                <div class="percentage-chart-wrapper">
                    <canvas id="<?php echo $key; ?>PercentageChart"></canvas>
                    <span class="percentage-text" id="<?php echo $key; ?>PercentageText"></span>
                </div>
            </div>
        </div>
        <?php endforeach; ?>
    </div>
    <script>
        // Create main power generation pie chart
        const ctx = document.getElementById('statusPieChart').getContext('2d');
        const statusPieChart = new Chart(ctx, {
            type: 'pie',
            data: {
                datasets: [{
                    data: [<?php echo $runningCount; ?>, <?php echo $stoppedForMaintenanceCount; ?>, <?php echo $stoppedCount; ?>],
                    backgroundColor: [
                        '#2ecc71',
                        '#f1c40f',
                        '#e74c3c'
                    ],
                    borderColor: [
                        '#fff',
                        '#fff',
                        '#fff'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                plugins: {
                    legend: {
                        position: 'bottom'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const value = context.raw;
                                const total = context.dataset.data.reduce((acc, data) => acc + data, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${context.label}: ${value} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });

        // --- START OF NEW RESERVOIR CHART JAVASCRIPT ---
        document.addEventListener('DOMContentLoaded', () => {
            const data = <?php echo $jsonData; ?>;

            function createLevelChart(canvasId, level, minLevel, maxLevel, barColor) {
                const ctx = document.getElementById(canvasId).getContext('2d');
                new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: ['Current Level'],
                        datasets: [{
                            data: [level],
                            backgroundColor: barColor,
                            borderColor: barColor,
                            borderWidth: 1,
                            borderRadius: 5
                        }]
                    },
                    options: {
                        indexAxis: 'x',
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                            y: {
                                beginAtZero: false,
                                min: minLevel,
                                max: maxLevel,
                                ticks: {
                                    stepSize: (maxLevel - minLevel) / 5,
                                    callback: function(value) {
                                        return Math.round(value);
                                    }
                                },
                                grid: { display: false },
                                border: { display: false }
                            },
                            x: {
                                display: false,
                                grid: { display: false },
                                border: { display: false }
                            }
                        },
                        plugins: {
                            legend: { display: false },
                            tooltip: {
                                enabled: true,
                                mode: 'index',
                                intersect: false,
                                callbacks: {
                                    label: function(context) {
                                        let label = context.dataset.label || '';
                                        if (label) {
                                            label += ': ';
                                        }
                                        if (context.parsed.y !== null) {
                                            label += `Level: ${context.parsed.y} `;
                                        }
                                        return label;
                                    },
                                }
                            }
                        },
                        layout: {
                            padding: { top: 10, bottom: 10 }
                        }
                    }
                });
            }

            function createPercentageChart(canvasId, percentage, activeColor, inactiveColor, textElementId) {
                const ctx = document.getElementById(canvasId).getContext('2d');
                const remaining = 100 - percentage;
                new Chart(ctx, {
                    type: 'doughnut',
                    data: {
                        datasets: [{
                            data: [percentage, remaining],
                            backgroundColor: [activeColor, inactiveColor],
                            borderColor: [activeColor, inactiveColor],
                            borderWidth: 0,
                            borderRadius: 5
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        cutout: '80%',
                        plugins: {
                            legend: { display: false },
                            tooltip: {
                                enabled: true,
                                callbacks: {
                                    label: function(context) {
                                        return `Capacity: ${context.parsed}%`;
                                    }
                                }
                            }
                        }
                    }
                });
                document.getElementById(textElementId).textContent = `${percentage.toFixed(2)}%`;
            }

            for (const key in data) {
                if (data.hasOwnProperty(key)) {
                    const reservoir = data[key];
                    createLevelChart(
                        `${key}LevelChart`,
                        reservoir.level,
                        reservoir.levelRange.min,
                        reservoir.levelRange.max,
                        reservoir.color
                    );
                    createPercentageChart(
                        `${key}PercentageChart`,
                        reservoir.percentage,
                        reservoir.color,
                        '#e0e0e0',
                        `${key}PercentageText`
                    );
                }
            }
        });
        // --- END OF NEW RESERVOIR CHART JAVASCRIPT ---
    </script>
<?php if (file_exists(__DIR__ . '/auto_trigger.php')) { require_once __DIR__ . '/auto_trigger.php'; } ?>
</body>
</html>
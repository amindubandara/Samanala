<?php
// Database connection details
$host = 'www.mahawelicomplex.lk';
$dbname = 'mahawel4_wp62515';
$username = 'mahawel4_wp62515';
$password = 'Dgmmc62515';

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

    // Process Thambapawani PS data
    $thambaRunningCount = 0;
    $thambaStoppedForMaintenanceCount = 0;
    $thambaStoppedCount = 0;
    $thambaGenerationUnits = []; // To store unique generation units for Thambapawani PS

    foreach ($thambapawani_result as $row) {
        if (!in_array($row['generation_unit_name'], $thambaGenerationUnits)) {
            $thambaGenerationUnits[] = $row['generation_unit_name'];
        }
        if ($row['status'] == "1") {
            $thambaRunningCount++;
        } elseif ($row['status'] == "0") {
            if ($row['stop_reason'] == "1") {
                $thambaStoppedForMaintenanceCount++;
            } else {
                $thambaStoppedCount++;
            }
        }
    }
    sort($thambaGenerationUnits); // Sort Thambapawani units for consistent display

    // Calculate total units for pie chart percentage (now considering 3 states)
    $totalUnits = count($result);
    // No need to calculate percentages here, Chart.js handles it.
    // However, for display outside the chart, you'd calculate them if needed.

    // Calculate Thambapawani total units for its pie chart
    $thambaTotalUnits = count($thambapawani_result);


} catch(PDOException $e) {
    $error_message = "Connection failed: " . $e->getMessage();
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Power Generation Statistics</title>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/3.9.1/chart.min.js"></script>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            margin: 0;
            padding: 35px;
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
            width: 200px; /* Fixed width */
            height: 200px; /* Fixed height */
            z-index: 10;
        }

        /* --- NEW STATUS STYLES --- */
        .status-running {
            background-color: #2ecc71; /* Green */
            color: white;
            padding: 5px 8px;
            border-radius: 4px;
            font-weight: bold;
            font-size: 0.8rem;
        }

        .status-stopped {
            background-color: #e74c3c; /* Red */
            color: white;
            padding: 5px 8px;
            border-radius: 4px;
            font-weight: bold;
            font-size: 0.8rem;
        }

        .status-maintenance {
            background-color: #f1c40f; /* Yellow */
            color: #333; /* Darker text for readability */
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
            width: 950px; /* Fixed width: 1210px (container) - 200px (chart) - some margin */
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
            padding: 6px 5px;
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
            padding: 8px 5px;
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

        /* Thambapawani PS Section Styles */
        .thambapawani-section {
            margin-top: 30px;
            padding: 20px;
            background-color: #f8f9fa;
            border-radius: 8px;
            border: 1px solid #dee2e6;
        }

        .thambapawani-content-wrapper {
            display: flex; /* Use flexbox for layout */
            justify-content: space-between; /* Space out table and chart */
            align-items: flex-start; /* Align items to the top */
            gap: 20px; /* Space between table and chart */
            flex-wrap: nowrap; /* Prevent wrapping unless forced by container size */
        }

        .thambapawani-table-container {
            flex: 1 1 700px; /* Grow, shrink, and base width. Adjust base width as needed */
            min-width: 700px; /* Ensure table doesn't shrink too much */
            overflow-x: auto; /* Enable horizontal scrolling if table is too wide */
        }

        .thambapawani-chart-container {
            width: 250px; /* Fixed width for the chart */
            height: 250px; /* Fixed height for the chart */
            flex-shrink: 0; /* Prevent chart from shrinking */
            /* Removed margin-left as gap handles it */
        }

        .thambapawani-table {
            width: 100%; /* Make table fill its container */
            border-collapse: collapse;
            margin-top: 15px;
            background-color: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            margin-bottom: 15px; /* Add margin to separate multiple tables if they exist */
        }

        .thambapawani-table th {
            background-color: #6c757d;
            color: white;
            padding: 12px;
            text-align: center;
            font-weight: bold;
        }

        .thambapawani-table td {
            padding: 5px; /* Reduced padding for more compact cells */
            text-align: center;
            border-bottom: 1px solid #dee2e6;
            vertical-align: middle; /* Vertically align content in the middle */
        }

        .thambapawani-table tbody tr:hover {
            background-color: #f8f9fa;
        }

        .thambapawani-table tbody tr:last-child td {
            border-bottom: none;
        }

        .no-data {
            text-align: center;
            color: #6c757d;
            font-style: italic;
            padding: 20px;
        }

        /* New style for status box within Thambapawani table */
        .thamba-status-box {
            display: inline-block; /* Make it an inline block to size to content */
            width: 20px; /* Fixed width for the colored box */
            height: 20px; /* Fixed height for the colored box */
            border-radius: 4px;
            vertical-align: middle; /* Align with text if any, though none here */
        }

        .thamba-status-box.status-running {
            background-color: #2ecc71; /* Green */
        }

        .thamba-status-box.status-stopped {
            background-color: #e74c3c; /* Red */
        }

        .thamba-status-box.status-maintenance {
            background-color: #f1c40f; /* Yellow */
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Mahaweli Complex Hydro Power Stations Statistics</h1>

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
                                        $cellStopReason = "N/A"; // Initialize stop_reason
                                        $cellClass = "";
                                        $displayText = "N/A";

                                        foreach ($graphData as $data) {
                                            if ($data['plant'] == $plant && $data['unit'] == $unit) {
                                                $found = true;
                                                $cellStatus = $data['status'];
                                                $cellStopReason = $data['stop_reason']; // Get stop_reason

                                                // Determine class based on status and stop_reason
                                                if ($cellStatus == "1") {
                                                    $cellClass = 'status-running';
                                                    $displayText = ""; // Green for running
                                                } elseif ($cellStatus == "0") {
                                                    if ($cellStopReason == "1") {
                                                        $cellClass = 'status-maintenance';
                                                        $displayText = ""; // Yellow for stopped (maintenance)
                                                    } else {
                                                        $cellClass = 'status-stopped';
                                                        $displayText = ""; // Red for stopped (other reason)
                                                    }
                                                } else {
                                                    // For any other status values not explicitly handled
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

            <div class="thambapawani-section">
                <h1>Thambapawani Wind Power Station Statistics</h1>

                <?php if ($thambaTotalUnits > 0): ?>
                    <div class="thambapawani-content-wrapper">
                        <div class="thambapawani-table-container">
                            <?php
                            // Group Thambapawani data by plant name (even if there's only one, for consistency)
                            $thambaGroupedByPlant = [];
                            foreach ($thambapawani_result as $row) {
                                $thambaGroupedByPlant[$row['plant_name']][] = $row;
                            }

                            foreach ($thambaGroupedByPlant as $plantName => $unitsData):
                                // Create a map for quick lookup of status and stop_reason by unit name for the current plant
                                $currentPlantUnitStatus = [];
                                foreach ($unitsData as $unitRow) {
                                    $currentPlantUnitStatus[$unitRow['generation_unit_name']] = [
                                        'status' => $unitRow['status'],
                                        'stop_reason' => $unitRow['stop_reason']
                                    ];
                                }

                                // Chunk the thambaGenerationUnits array into groups of 10
                                $chunkedUnits = array_chunk($thambaGenerationUnits, 10);
                                $isFirstChunk = true; // Flag to display Plant Name only once for the entire plant


                                foreach ($chunkedUnits as $unitChunk):
                                    ?>
                                    <table class="thambapawani-table">
                                        <thead>

                                            <?php foreach ($unitChunk as $unit): ?>
                                                <th><?php echo htmlspecialchars($unit); ?></th>
                                            <?php endforeach; ?>
                                        </tr>
                                        </thead>
                                        <tbody>

                                            <?php
                                            foreach ($unitChunk as $unit):
                                                $cellStatus = isset($currentPlantUnitStatus[$unit]) ? $currentPlantUnitStatus[$unit]['status'] : 'N/A';
                                                $cellStopReason = isset($currentPlantUnitStatus[$unit]) ? $currentPlantUnitStatus[$unit]['stop_reason'] : 'N/A';
                                                $cellClass = "";

                                                if ($cellStatus == "1") {
                                                    $cellClass = 'status-running';
                                                } elseif ($cellStatus == "0") {
                                                    if ($cellStopReason == "1") {
                                                        $cellClass = 'status-maintenance';
                                                    } else {
                                                        $cellClass = 'status-stopped';
                                                    }
                                                }
                                                ?>
                                                <td>
                                                    <?php if ($cellStatus != "N/A"): ?>
                                                        <div class="thamba-status-box <?php echo $cellClass; ?>"></div>
                                                    <?php else: ?>
                                                        <span>N/A</span>
                                                    <?php endif; ?>
                                                </td>
                                            <?php endforeach; ?>
                                        </tr>
                                        </tbody>
                                    </table>
                                    <?php $isFirstChunk = false; // Set to false after the first chunk (first table) ?>
                                <?php endforeach; ?>
                            <?php endforeach; ?>
                            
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
                        </div>

                        <div class="thambapawani-chart-container">
                            <canvas id="thambapawaniPieChart"></canvas>
                        </div>
                    </div>
                <?php else: ?>
                    <div class="no-data">No Thambapawani PS data found</div>
                <?php endif; ?>
            </div>
        <?php endif; ?>
    </div>

    <script>
        // Create main power generation pie chart
        const ctx = document.getElementById('statusPieChart').getContext('2d');
        const statusPieChart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['Running', 'Standstill', 'Force Outage'], // Updated labels
                datasets: [{
                    data: [<?php echo $runningCount; ?>, <?php echo $stoppedForMaintenanceCount; ?>, <?php echo $stoppedCount; ?>], // Updated data
                    backgroundColor: [
                        '#2ecc71', // Green for running
                        '#f1c40f', // Yellow for stopped (maintenance)
                        '#e74c3c'  // Red for stopped (other)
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

        // Create Thambapawani PS pie chart
        <?php if ($thambaTotalUnits > 0): ?>
        const thambaCtx = document.getElementById('thambapawaniPieChart').getContext('2d');
        const thambapawaniPieChart = new Chart(thambaCtx, {
            type: 'pie',
            data: {
                labels: ['Running', 'Standstill', 'Force Outage'], // Updated labels
                datasets: [{
                    data: [<?php echo $thambaRunningCount; ?>, <?php echo $thambaStoppedForMaintenanceCount; ?>, <?php echo $thambaStoppedCount; ?>], // Updated data
                    backgroundColor: [
                        '#2ecc71', // Green for running
                        '#f1c40f', // Yellow for stopped (maintenance)
                        '#e74c3c'  // Red for stopped (other)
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
                    },
                    title: {
                        display: true,
                        text: 'Thambapawani Unit Status' // Title for the Thambapawani pie chart
                    }
                }
            }
        });
        <?php endif; ?>
    </script>
</body>
</html>
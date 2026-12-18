<?php

// Database configuration - Use your provided credentials
$host = 'www.mahawelicomplex.lk';
$dbname = 'mahawel4_wp62515';
$username = 'mahawel4_wp62515';
$password = 'Dgmmc62515';

/**
 * Function to log errors. For a real application, consider a more robust logging solution.
 * @param string $message The error message to log.
 */
function logError($message) {
    echo "<p style='color: red;'>Error: " . htmlspecialchars($message) . "</p>";
}

// Initialize variables for data
$plantData = []; // Will store net_energy, annual_gen, expected_annual_gen for each plant
$latestDate = null;
$errorMessages = [];
$successMessage = '';

// --- Handle Form Submissions for Updates ---
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'update_energy') {
    try {
        $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_TIMEOUT => 60
        ]);

        $latestDateFromPost = filter_input(INPUT_POST, 'latest_date_hidden', FILTER_SANITIZE_STRING);

        if (!$latestDateFromPost) {
            throw new Exception("Latest date not provided for update.");
        }

        // Loop through submitted data to update each plant
        foreach ($_POST['plant'] as $plantName => $values) {
            $netEnergy = filter_var($values['net_energy'], FILTER_VALIDATE_FLOAT);
            $annualGen = filter_var($values['annual_gen'], FILTER_VALIDATE_FLOAT);
            $expectedAnnualGen = filter_var($values['expected_annual_gen'], FILTER_VALIDATE_FLOAT);

            // Basic validation
            if ($netEnergy === false || $annualGen === false || $expectedAnnualGen === false) {
                logError("Invalid numeric data for plant: " . htmlspecialchars($plantName));
                continue; // Skip this plant and try to update others
            }

            // Prepare and execute the update statement
            // Assuming 'plant_name' and 'reading_date' together form a unique identifier
            // If you have an 'id' column as primary key, it's safer to update by 'id'.
            $stmtUpdate = $pdo->prepare("
                UPDATE power_generation_energy_stats2
                SET net_energy = :net_energy,
                    annual_gen = :annual_gen,
                    expected_annual_gen = :expected_annual_gen
                WHERE plant_name = :plant_name AND reading_date = :reading_date
            ");

            $stmtUpdate->execute([
                ':net_energy' => $netEnergy,
                ':annual_gen' => $annualGen,
                ':expected_annual_gen' => $expectedAnnualGen,
                ':plant_name' => $plantName,
                ':reading_date' => $latestDateFromPost // Use the date from the hidden field
            ]);
        }
        $successMessage = "Energy data updated successfully!";

    } catch (PDOException $e) {
        $errorMessages[] = "Database update error: " . $e->getMessage();
        logError("Database update failed: " . $e->getMessage());
    } catch (Exception $e) {
        $errorMessages[] = "Update error: " . $e->getMessage();
        logError("Application update error: " . $e->getMessage());
    }
}
// --- End Handle Form Submissions ---


try {
    // Create database connection for fetching data (after potential update)
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, // Throw exceptions on errors
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, // Fetch results as associative arrays
        PDO::ATTR_TIMEOUT => 60 // Set timeout for database connection
    ]);

    // 1. Get the latest reading_date from the table
    $stmtDate = $pdo->query("SELECT MAX(reading_date) AS latest_date FROM power_generation_energy_stats2");
    $resultDate = $stmtDate->fetch();
    if ($resultDate && $resultDate['latest_date']) {
        $latestDate = $resultDate['latest_date'];
    } else {
        throw new Exception("No data found or could not determine the latest date in the database.");
    }

    // 2. Fetch plant_name, net_energy, annual_gen, and expected_annual_gen for the latest reading_date
    $stmtData = $pdo->prepare("
        SELECT plant_name, net_energy, annual_gen, expected_annual_gen
        FROM power_generation_energy_stats2
        WHERE reading_date = :latest_date
        ORDER BY plant_name ASC
    ");
    $stmtData->execute([':latest_date' => $latestDate]);

    // Organize data into an associative array for easy display
    foreach ($stmtData as $row) {
        $plantData[$row['plant_name']] = [
            'net_energy' => $row['net_energy'],
            'annual_gen' => $row['annual_gen'],
            'expected_annual_gen' => $row['expected_annual_gen']
        ];
    }

    if (empty($plantData)) {
        throw new Exception("No energy generation data found for the latest date: " . $latestDate);
    }

} catch (PDOException $e) {
    $errorMessages[] = "Database error: " . $e->getMessage();
    logError("Database connection or query failed: " . $e->getMessage());
} catch (Exception $e) {
    $errorMessages[] = "General error: " . $e->getMessage();
    logError("Application error: " . $e->getMessage());
}

?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Hydro Power - Daily Energy Generation (Editable)</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body {
            font-family: 'Inter', sans-serif;
            background-color: #f0fdf4; /* Light green background */
            display: flex;
            justify-content: center;
            align-items: flex-start; /* Align to top for better layout */
            min-height: 100vh;
            padding: 20px;
            box-sizing: border-box;
        }

        h1 {
            color: #166534; /* Dark green for heading */
            text-align: center;
            margin-bottom: 24px;
            font-size: 1.875rem; /* 30px */
            font-weight: 700;
        }
        table {
            width: 100%;
            border-collapse: separate; /* Use separate to allow border-radius on cells */
            border-spacing: 0;
            margin-top: 20px;
            border-radius: 8px; /* Rounded corners for the entire table */
            overflow: hidden; /* Ensures rounded corners are visible */
        }
        th, td {
            padding: 8px 8px;
            text-align: center;
            border: 1px solid #a7f3d0; /* Light green border */
        }
        th {
            background-color: #4ade80; /* Brighter green for header */
            color: #ffffff;
            font-weight: 600;
            white-space: nowrap; /* Prevent plant names from wrapping */
        }
        td {
            background-color: #dcfce7; /* Light green for data cells */
            color: #166534; /* Dark green for text */
        }
        tr:nth-child(even) td {
            background-color: #ecfdf5; /* Slightly different shade for even rows */
        }
        /* Style for the first column header (label) */
        th:first-child {
            background-color: #22c55e; /* Even darker green for the first header */
            color: #ffffff;
            font-weight: 700;
            text-align: left; /* Align to left as in the image */
        }
        /* Style for the first column data (label) */
        td:first-child {
            background-color: #86efac; /* Medium green for the first data cell */
            color: #166534;
            font-weight: 600;
            text-align: left; /* Align to left as in the image */
        }
        .error-section {
            background-color: #fee2e2;
            color: #ef4444;
            border: 1px solid #fca5a5;
            padding: 15px;
            margin-top: 20px;
            border-radius: 8px;
        }
        .success-section {
            background-color: #d1fae5; /* Light green */
            color: #065f46; /* Dark green */
            border: 1px solid #34d399; /* Medium green */
            padding: 15px;
            margin-top: 20px;
            border-radius: 8px;
            text-align: center;
            font-weight: 600;
            opacity: 1; /* Start visible */
            transition: opacity 0.5s ease-out; /* Smooth fade-out */
        }
        .success-section.fade-out {
            opacity: 0;
        }
        input[type="number"] {
            width: 80px; /* Adjust width as needed */
            padding: 4px;
            border: 1px solid #a7f3d0;
            border-radius: 4px;
            text-align: center;
            background-color: #f0fdf4;
            color: #166534;
        }
        .submit-button {
            background-color: #16a34a; /* Green */
            color: white;
            padding: 10px 20px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 1rem;
            margin-top: 20px;
            transition: background-color 0.3s ease;
        }
        .submit-button:hover {
            background-color: #15803d; /* Darker green on hover */
        }
    </style>
</head>
<body class="antialiased">
    <div class="container">
        <h1>Hydro Power - Daily Energy Generation Data In 2025 (GWh)</h1>

        <?php if (!empty($errorMessages)): ?>
            <div class="error-section">
                <p>An error occurred:</p>
                <ul>
                    <?php foreach ($errorMessages as $msg): ?>
                        <li><?php echo htmlspecialchars($msg); ?></li>
                    <?php endforeach; ?>
                </ul>
                <p>Please check the server logs for more details if necessary.</p>
            </div>
        <?php endif; ?>

        <?php if (!empty($successMessage)): ?>
            <div id="successMessage" class="success-section">
                <p><?php echo htmlspecialchars($successMessage); ?></p>
            </div>
            <script>
                // JavaScript to make the success message disappear after 5 seconds
                document.addEventListener('DOMContentLoaded', function() {
                    const successMsg = document.getElementById('successMessage');
                    if (successMsg) {
                        setTimeout(() => {
                            successMsg.classList.add('fade-out'); // Add fade-out class
                            // Optional: Remove the element completely after fade out
                            setTimeout(() => {
                                successMsg.remove();
                            }, 500); // This should match the CSS transition duration
                        }, 5000); // 5000 milliseconds = 5 seconds
                    }
                });
            </script>
        <?php endif; ?>

        <?php if ($latestDate && !empty($plantData)): ?>
            <div class="text-center mb-4 text-green-700 font-semibold">
                Latest Data Available: <?php echo date('Y-m-d', strtotime($latestDate)); ?>
            </div>

            <form action="" method="POST">
                <input type="hidden" name="action" value="update_energy">
                <input type="hidden" name="latest_date_hidden" value="<?php echo htmlspecialchars($latestDate); ?>">

                <table>
                    <thead>
                        <tr>
                            <th class="rounded-tl-lg"></th>
                            <?php
                            foreach (array_keys($plantData) as $plantName) {
                                echo "<th>" . htmlspecialchars($plantName) . "</th>";
                            }
                            ?>
                            <th class="rounded-tr-lg"></th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Daily Gen. (GWh)</td>
                            <?php
                            foreach ($plantData as $plantName => $data) {
                                // Add input fields for editing net_energy
                                echo "<td><input type='number' step='0.001' name='plant[" . htmlspecialchars($plantName) . "][net_energy]' value='" . htmlspecialchars(number_format($data['net_energy'], 3, '.', '')) . "'></td>";
                            }
                            ?>
                            <td></td>
                        </tr>
                        <tr>
                            <td>Annual Gen. (GWh)</td>
                            <?php
                            foreach ($plantData as $plantName => $data) {
                                // Add input fields for editing annual_gen
                                echo "<td><input type='number' step='0.001' name='plant[" . htmlspecialchars($plantName) . "][annual_gen]' value='" . htmlspecialchars(number_format($data['annual_gen'], 3, '.', '')) . "'></td>";
                            }
                            ?>
                            <td></td>
                        </tr>
                        <tr>
                            <td>Expected Annual Gen. (GWh)</td>
                            <?php
                            foreach ($plantData as $plantName => $data) {
                                // Add input fields for editing expected_annual_gen
                                echo "<td><input type='number' step='0.001' name='plant[" . htmlspecialchars($plantName) . "][expected_annual_gen]' value='" . htmlspecialchars(number_format($data['expected_annual_gen'], 3, '.', '')) . "'></td>";
                            }
                            ?>
                            <td></td>
                        </tr>
                    </tbody>
                </table>
                <div class="text-center">
                    <button type="submit" class="submit-button">Save Changes</button>
                </div>
            </form>

            <p class="mt-4 text-center text-sm text-green-600">
                Data presented as "Daily Gen. on latest date", "Annual Gen." and "Expected Annual Gen." reflecting the energy generated.
            </p>
        <?php elseif (empty($errorMessages)): ?>
            <div class="text-center text-gray-600 p-4 border rounded-md border-gray-300">
                <p>No data available to display. Please ensure the data fetching script has run successfully and populated the database.</p>
            </div>
        <?php endif; ?>
    </div>
</body>
</html>
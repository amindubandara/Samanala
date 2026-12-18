<?php
// --- Configuration and Core Functions ---
// Database configuration
$host = 'www.mahawelicomplex.lk';
$dbname = 'mahawel4_genaratedata';
$username = 'mahawel4_genaratedata';
$password = 'Dgmmc62515';

// Message variable to display to the user
$message = '';

// Connect to the database
try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Database connection failed: " . $e->getMessage());
}

// --- Logic to handle different actions ---
$action = $_GET['action'] ?? 'view';
$record = null;

// Handle form submission for updating a record
if ($_SERVER["REQUEST_METHOD"] == "POST" && $action == 'edit') {
    if (isset($_POST['id'], $_POST['net_energy'], $_POST['reading_date'])) {
        $id = $_POST['id'];
        $net_energy = $_POST['net_energy'];
        $reading_date = $_POST['reading_date'];
        
        // Get the new annual fields, using NULL if they are empty
        $annual_gen = empty($_POST['annual_gen']) ? null : $_POST['annual_gen'];
        $expected_annual_gen = empty($_POST['expected_annual_gen']) ? null : $_POST['expected_annual_gen'];

        try {
            $stmt = $pdo->prepare("
                UPDATE power_generation_energy_stats2
                SET net_energy = :net_energy,
                    annual_gen = :annual_gen,
                    expected_annual_gen = :expected_annual_gen,
                    reading_date = :reading_date
                WHERE id = :id
            ");

            $stmt->execute([
                ':net_energy' => $net_energy,
                ':annual_gen' => $annual_gen,
                ':expected_annual_gen' => $expected_annual_gen,
                ':reading_date' => $reading_date,
                ':id' => $id
            ]);

            $message = "Record updated successfully!";
            // Change action to 'view' to show the updated list
            $action = 'view';
        } catch (PDOException $e) {
            $message = "Database update failed: " . $e->getMessage();
        }
    }
}

// Prepare data for the requested action
switch ($action) {
    case 'edit':
        if (isset($_GET['id'])) {
            $id = $_GET['id'];
            $stmt = $pdo->prepare("SELECT * FROM power_generation_energy_stats2 WHERE id = :id");
            $stmt->execute([':id' => $id]);
            $record = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$record) {
                $message = "Record not found.";
                $action = 'view'; // Fallback to view if record is not found
            }
        } else {
            $message = "Invalid request. No ID specified.";
            $action = 'view';
        }
        break;

    case 'view':
    default:
        // Fetch all data for the table view
        // **UPDATED QUERY:** Find the maximum date and then select all records from that date
        $stmt = $pdo->query("SELECT * FROM power_generation_energy_stats2 WHERE reading_date = (SELECT MAX(reading_date) FROM power_generation_energy_stats2)");
        $all_data = $stmt->fetchAll(PDO::FETCH_ASSOC);
        break;
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Power Generation Data Manager</title>
    <style>
        /* Basic CSS styling to make the form and table presentable */
        body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            color: #333;
            margin: 0;
            padding: 20px;
        }

        .container {
            margin: auto;
            background: #fff;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        }

        h1 {
            text-align: center;
            color: #007bff;
        }

        .message {
            padding: 10px;
            border-radius: 4px;
            margin-bottom: 20px;
            opacity: 1; /* Initial opacity */
            transition: opacity 0.5s ease-in-out; /* Smooth transition for fading */
        }

        .message.success {
            background-color: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }

        .message.error {
            background-color: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
        }
        
        .message.fade-out {
            opacity: 0;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }

        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }

        th {
            background-color: #007bff;
            color: white;
        }

        tr:hover {
            background-color: #f1f1f1;
        }

        .edit-btn {
            display: inline-block;
            padding: 5px 10px;
            background-color: #28a745;
            color: white;
            text-decoration: none;
            border-radius: 4px;
        }

        form {
            display: flex;
            flex-direction: column;
        }

        label {
            margin-top: 10px;
            font-weight: bold;
        }

        input[type="text"], input[type="number"], input[type="datetime-local"] {
            width: 100%;
            padding: 8px;
            margin-top: 5px;
            border: 1px solid #ccc;
            border-radius: 4px;
            box-sizing: border-box;
        }

        button {
            margin-top: 20px;
            padding: 10px 15px;
            background-color: #007bff;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
        }

        button:hover {
            background-color: #0056b3;
        }

        .back-link {
            margin-top: 10px;
            text-align: center;
            display: block;
            text-decoration: none;
            color: #007bff;
        }
    </style>
</head>
<body>
    <div class="container">
        <?php if ($message): ?>
            <div id="message-container" class="message <?php echo strpos($message, 'successfully') !== false ? 'success' : 'error'; ?>">
                <?php echo htmlspecialchars($message); ?>
            </div>
        <?php endif; ?>

        <?php if ($action == 'view'): ?>
            <h1>Power Generation Data for Latest Date</h1>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Plant Name</th>
                        <th>Net Energy</th>
                        <th>Annual Gen</th>
                        <th>Expected Annual Gen</th>
                        <th>Reading Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <?php if (empty($all_data)): ?>
                        <tr>
                            <td colspan="7">No data found for the latest date.</td>
                        </tr>
                    <?php else: ?>
                        <?php foreach ($all_data as $row): ?>
                            <tr>
                                <td><?php echo htmlspecialchars($row['id']); ?></td>
                                <td><?php echo htmlspecialchars($row['plant_name']); ?></td>
                                <td><?php echo htmlspecialchars($row['net_energy']); ?></td>
                                <td><?php echo htmlspecialchars($row['annual_gen'] ?? 'N/A'); ?></td>
                                <td><?php echo htmlspecialchars($row['expected_annual_gen'] ?? 'N/A'); ?></td>
                                <td><?php echo htmlspecialchars($row['reading_date']); ?></td>
                                <td>
                                    <a href="?action=edit&id=<?php echo htmlspecialchars($row['id']); ?>" class="edit-btn">Edit</a>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    <?php endif; ?>
                </tbody>
            </table>

        <?php elseif ($action == 'edit' && $record): ?>
            <h1>Edit Record</h1>
            <form action="?action=edit" method="post">
                <input type="hidden" name="id" value="<?php echo htmlspecialchars($record['id']); ?>">
                
                <label for="plant_name">Plant Name:</label>
                <input type="text" id="plant_name" value="<?php echo htmlspecialchars($record['plant_name']); ?>" disabled>

                <label for="net_energy">Net Energy (GWh):</label>
                <input type="number" step="0.001" id="net_energy" name="net_energy" value="<?php echo htmlspecialchars($record['net_energy']); ?>" required>
                
                <label for="annual_gen">Annual Generation:</label>
                <input type="number" step="0.001" id="annual_gen" name="annual_gen" value="<?php echo htmlspecialchars($record['annual_gen']); ?>">
                
                <label for="expected_annual_gen">Expected Annual Generation:</label>
                <input type="number" step="0.001" id="expected_annual_gen" name="expected_annual_gen" value="<?php echo htmlspecialchars($record['expected_annual_gen']); ?>">

                <label for="reading_date">Reading Date:</label>
                <input type="datetime-local" id="reading_date" name="reading_date" value="<?php echo date('Y-m-d\TH:i:s', strtotime($record['reading_date'])); ?>" required>

                <button type="submit">Update Record</button>
                <a href="?action=view" class="back-link">Cancel and Go Back</a>
            </form>

        <?php endif; ?>
    </div>

    <script>
        document.addEventListener('DOMContentLoaded', function() {
            const messageContainer = document.getElementById('message-container');
            if (messageContainer) {
                setTimeout(function() {
                    messageContainer.classList.add('fade-out');
                    // Remove the element from the DOM after the fade-out transition is complete
                    messageContainer.addEventListener('transitionend', function() {
                        messageContainer.style.display = 'none';
                    });
                }, 2000); // 2000 milliseconds = 2 seconds
            }
        });
    </script>
</body>
</html>
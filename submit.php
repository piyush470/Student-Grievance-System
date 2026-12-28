<?php
// submit.php - Adds a new student grievance to grievances.xml

header('Content-Type: application/json');

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method.']);
    exit;
}

$xmlFile = __DIR__ . '/grievances.xml';

// Read and trim form inputs
$name        = trim($_POST['name'] ?? '');
$roll        = trim($_POST['roll'] ?? '');
$email       = trim($_POST['email'] ?? '');
$department  = trim($_POST['department'] ?? '');
$category    = trim($_POST['category'] ?? '');
$subject     = trim($_POST['subject'] ?? '');
$description = trim($_POST['description'] ?? '');

// Basic validation
if ($name === '' || $roll === '' || $email === '' || $department === '' || $category === '' || $subject === '' || $description === '') {
    echo json_encode(['success' => false, 'message' => 'Please fill in all fields.']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Please enter a valid email address.']);
    exit;
}

// Create XML file if it does not exist
if (!file_exists($xmlFile)) {
    file_put_contents($xmlFile, "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<grievances></grievances>\n");
}

$xml = simplexml_load_file($xmlFile);
if ($xml === false) {
    echo json_encode(['success' => false, 'message' => 'Could not load grievances XML file.']);
    exit;
}

// Generate next Grievance ID (e.g., GRV1003)
$maxNum = 1000;
foreach ($xml->grievance as $g) {
    $idStr = (string)$g['id'];
    if (preg_match('/^GRV(\d+)$/', $idStr, $matches)) {
        $num = (int)$matches[1];
        if ($num > $maxNum) {
            $maxNum = $num;
        }
    }
}
$newId = 'GRV' . ($maxNum + 1);

// Add new <grievance> node (assigning properties safely escapes special characters like &, <, >)
$grievance = $xml->addChild('grievance');
$grievance->addAttribute('id', $newId);
$grievance->name        = $name;
$grievance->roll        = $roll;
$grievance->email       = $email;
$grievance->department  = $department;
$grievance->category    = $category;
$grievance->subject     = $subject;
$grievance->description = $description;
$grievance->date        = date('Y-m-d');
$grievance->status      = 'Pending';
$grievance->remarks     = '';

// Format XML nicely before saving
$dom = new DOMDocument('1.0', 'UTF-8');
$dom->preserveWhiteSpace = false;
$dom->formatOutput = true;
$dom->loadXML($xml->asXML());

if ($dom->save($xmlFile) === false) {
    echo json_encode(['success' => false, 'message' => 'Failed to save grievance.']);
    exit;
}

echo json_encode([
    'success' => true,
    'id'      => $newId,
    'message' => "Grievance submitted successfully! Your Tracking ID is $newId."
]);
?>

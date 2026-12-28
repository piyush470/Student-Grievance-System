<?php
// update_status.php - Updates status and remarks of a grievance in grievances.xml

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method.']);
    exit;
}

$xmlFile = __DIR__ . '/grievances.xml';
$id      = trim($_POST['id'] ?? '');
$status  = trim($_POST['status'] ?? '');
$remarks = trim($_POST['remarks'] ?? '');

$allowedStatuses = ['Pending', 'In Progress', 'Resolved'];

if ($id === '' || !in_array($status, $allowedStatuses, true)) {
    echo json_encode(['success' => false, 'message' => 'Invalid ID or status value.']);
    exit;
}

if (!file_exists($xmlFile)) {
    echo json_encode(['success' => false, 'message' => 'XML file not found.']);
    exit;
}

$xml = simplexml_load_file($xmlFile);
if ($xml === false) {
    echo json_encode(['success' => false, 'message' => 'Failed to load XML file.']);
    exit;
}

$found = false;
foreach ($xml->grievance as $g) {
    if ((string)$g['id'] === $id) {
        $g->status  = $status;
        $g->remarks = $remarks;
        $found = true;
        break;
    }
}

if (!$found) {
    echo json_encode(['success' => false, 'message' => 'Grievance ID not found.']);
    exit;
}

$dom = new DOMDocument('1.0', 'UTF-8');
$dom->preserveWhiteSpace = false;
$dom->formatOutput = true;
$dom->loadXML($xml->asXML());

if ($dom->save($xmlFile) === false) {
    echo json_encode(['success' => false, 'message' => 'Failed to update XML file.']);
    exit;
}

echo json_encode(['success' => true, 'message' => "Grievance $id updated to $status."]);
?>

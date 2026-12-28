<?php
// delete.php - Deletes a grievance by ID from grievances.xml

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method.']);
    exit;
}

$xmlFile = __DIR__ . '/grievances.xml';
$id = trim($_POST['id'] ?? '');

if ($id === '') {
    echo json_encode(['success' => false, 'message' => 'Grievance ID is required.']);
    exit;
}

if (!file_exists($xmlFile)) {
    echo json_encode(['success' => false, 'message' => 'XML file not found.']);
    exit;
}

$dom = new DOMDocument('1.0', 'UTF-8');
$dom->preserveWhiteSpace = false;
$dom->formatOutput = true;

if (!$dom->load($xmlFile)) {
    echo json_encode(['success' => false, 'message' => 'Failed to load XML file.']);
    exit;
}

$found = false;
$grievances = $dom->getElementsByTagName('grievance');

foreach ($grievances as $g) {
    if ($g->getAttribute('id') === $id) {
        $g->parentNode->removeChild($g);
        $found = true;
        break;
    }
}

if (!$found) {
    echo json_encode(['success' => false, 'message' => 'Grievance ID not found.']);
    exit;
}

if ($dom->save($xmlFile) === false) {
    echo json_encode(['success' => false, 'message' => 'Failed to save changes.']);
    exit;
}

echo json_encode(['success' => true, 'message' => "Grievance $id deleted."]);
?>

<?php
// get_grievances.php - Reads grievances from grievances.xml and returns JSON

header('Content-Type: application/json');

$xmlFile = __DIR__ . '/grievances.xml';

if (!file_exists($xmlFile)) {
    echo json_encode(['success' => true, 'data' => []]);
    exit;
}

$xml = simplexml_load_file($xmlFile);
if ($xml === false) {
    echo json_encode(['success' => false, 'message' => 'Failed to read XML file.']);
    exit;
}

$search = strtolower(trim($_GET['search'] ?? ''));
$statusFilter = trim($_GET['status'] ?? '');

$list = [];

foreach ($xml->grievance as $g) {
    $item = [
        'id'          => (string)$g['id'],
        'name'        => (string)$g->name,
        'roll'        => (string)$g->roll,
        'email'       => (string)$g->email,
        'department'  => (string)$g->department,
        'category'    => (string)$g->category,
        'subject'     => (string)$g->subject,
        'description' => (string)$g->description,
        'date'        => (string)$g->date,
        'status'      => (string)$g->status,
        'remarks'     => (string)$g->remarks
    ];

    // Filter by status if requested
    if ($statusFilter !== '' && $statusFilter !== 'All' && $item['status'] !== $statusFilter) {
        continue;
    }

    // Filter by search keyword (ID, Roll No, Name, or Subject)
    if ($search !== '') {
        $match = strpos(strtolower($item['id']), $search) !== false
              || strpos(strtolower($item['roll']), $search) !== false
              || strpos(strtolower($item['name']), $search) !== false
              || strpos(strtolower($item['subject']), $search) !== false;
        if (!$match) {
            continue;
        }
    }

    $list[] = $item;
}

// Show newest grievances first
$list = array_reverse($list);

echo json_encode(['success' => true, 'data' => $list]);
?>

// script.js - Handles AJAX requests to PHP/XML backend for both Student & Admin pages

// Helper: Escape HTML to prevent XSS when inserting XML values into the page
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}

// Helper: Show success or error banner message
function showMessage(elementId, message, isSuccess) {
  const box = document.getElementById(elementId);
  if (!box) return;
  box.textContent = message;
  box.className = 'alert ' + (isSuccess ? 'alert-success' : 'alert-error');
}

// Helper: Return badge HTML for a grievance status
function getStatusBadge(status) {
  let cls = 'badge-pending';
  if (status === 'In Progress') cls = 'badge-in-progress';
  if (status === 'Resolved') cls = 'badge-resolved';
  return '<span class="badge ' + cls + '">' + escapeHtml(status) + '</span>';
}

// ==================================================
// STUDENT PORTAL (index.html)
// ==================================================
const grievanceForm = document.getElementById('grievanceForm');
if (grievanceForm) {
  // Load all grievances when page opens
  loadStudentGrievances('');

  // Handle form submission with AJAX (XMLHttpRequest)
  grievanceForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const formData = new FormData(grievanceForm);
    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'submit.php', true);

    xhr.onload = function () {
      if (xhr.status === 200) {
        const res = JSON.parse(xhr.responseText);
        showMessage('formMessage', res.message, res.success);
        if (res.success) {
          grievanceForm.reset();
          loadStudentGrievances('');
        }
      } else {
        showMessage('formMessage', 'Server error. Please try again.', false);
      }
    };

    xhr.onerror = function () {
      showMessage('formMessage', 'Could not connect to server.', false);
    };

    xhr.send(formData);
  });

  // Search button
  document.getElementById('searchBtn').addEventListener('click', function () {
    const query = document.getElementById('studentSearch').value.trim();
    loadStudentGrievances(query);
  });

  // Reset search button
  document.getElementById('resetSearchBtn').addEventListener('click', function () {
    document.getElementById('studentSearch').value = '';
    loadStudentGrievances('');
  });

  // Allow pressing Enter in search box
  document.getElementById('studentSearch').addEventListener('keyup', function (e) {
    if (e.key === 'Enter') {
      loadStudentGrievances(this.value.trim());
    }
  });
}

// Fetch grievances from PHP and display them in index.html table
function loadStudentGrievances(search) {
  const tbody = document.getElementById('studentTableBody');
  const xhr = new XMLHttpRequest();
  xhr.open('GET', 'get_grievances.php?search=' + encodeURIComponent(search), true);

  xhr.onload = function () {
    if (xhr.status !== 200) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty">Error loading grievances.</td></tr>';
      return;
    }

    const res = JSON.parse(xhr.responseText);
    if (!res.success || res.data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty">No grievances found.</td></tr>';
      return;
    }

    let html = '';
    res.data.forEach(function (g) {
      html += '<tr>' +
        '<td><strong>' + escapeHtml(g.id) + '</strong></td>' +
        '<td>' + escapeHtml(g.name) + '<br><span class="small-text">' + escapeHtml(g.roll) + '</span></td>' +
        '<td>' + escapeHtml(g.category) + '</td>' +
        '<td><strong>' + escapeHtml(g.subject) + '</strong><br><span class="small-text">' + escapeHtml(g.description) + '</span></td>' +
        '<td>' + escapeHtml(g.date) + '</td>' +
        '<td>' + getStatusBadge(g.status) + '</td>' +
        '<td>' + (g.remarks ? escapeHtml(g.remarks) : '<span class="small-text">No remarks yet</span>') + '</td>' +
      '</tr>';
    });

    tbody.innerHTML = html;
  };

  xhr.send();
}

// ==================================================
// ADMIN PANEL (admin.html)
// ==================================================
const adminTableBody = document.getElementById('adminTableBody');
if (adminTableBody) {
  loadAdminGrievances();

  document.getElementById('adminRefreshBtn').addEventListener('click', loadAdminGrievances);
  document.getElementById('statusFilter').addEventListener('change', loadAdminGrievances);
  document.getElementById('adminSearch').addEventListener('keyup', function (e) {
    if (e.key === 'Enter') loadAdminGrievances();
  });
}

// Update summary count cards on admin.html
function updateStats() {
  const xhr = new XMLHttpRequest();
  xhr.open('GET', 'get_grievances.php', true);
  xhr.onload = function () {
    if (xhr.status !== 200) return;
    const res = JSON.parse(xhr.responseText);
    if (!res.success) return;

    let pending = 0, progress = 0, resolved = 0;
    res.data.forEach(function (g) {
      if (g.status === 'Pending') pending++;
      else if (g.status === 'In Progress') progress++;
      else if (g.status === 'Resolved') resolved++;
    });

    document.getElementById('countTotal').textContent = res.data.length;
    document.getElementById('countPending').textContent = pending;
    document.getElementById('countProgress').textContent = progress;
    document.getElementById('countResolved').textContent = resolved;
  };
  xhr.send();
}

// Fetch grievances and render admin table with status dropdown & delete button
function loadAdminGrievances() {
  const search = document.getElementById('adminSearch').value.trim();
  const status = document.getElementById('statusFilter').value;

  const url = 'get_grievances.php?search=' + encodeURIComponent(search) +
              '&status=' + encodeURIComponent(status);

  const xhr = new XMLHttpRequest();
  xhr.open('GET', url, true);

  xhr.onload = function () {
    updateStats();

    if (xhr.status !== 200) {
      adminTableBody.innerHTML = '<tr><td colspan="7" class="empty">Error loading grievances.</td></tr>';
      return;
    }

    const res = JSON.parse(xhr.responseText);
    if (!res.success || res.data.length === 0) {
      adminTableBody.innerHTML = '<tr><td colspan="7" class="empty">No grievances found.</td></tr>';
      return;
    }

    let html = '';
    res.data.forEach(function (g) {
      html += '<tr>' +
        '<td><strong>' + escapeHtml(g.id) + '</strong></td>' +
        '<td>' + escapeHtml(g.name) + '<br><span class="small-text">' + escapeHtml(g.roll) + ' &bull; ' + escapeHtml(g.department) + '<br>' + escapeHtml(g.email) + '</span></td>' +
        '<td><span class="small-text">' + escapeHtml(g.category) + '</span><br><strong>' + escapeHtml(g.subject) + '</strong><br><span class="small-text">' + escapeHtml(g.description) + '</span></td>' +
        '<td>' + escapeHtml(g.date) + '</td>' +
        '<td>' +
          '<select id="status-' + escapeHtml(g.id) + '">' +
            '<option value="Pending"' + (g.status === 'Pending' ? ' selected' : '') + '>Pending</option>' +
            '<option value="In Progress"' + (g.status === 'In Progress' ? ' selected' : '') + '>In Progress</option>' +
            '<option value="Resolved"' + (g.status === 'Resolved' ? ' selected' : '') + '>Resolved</option>' +
          '</select>' +
        '</td>' +
        '<td>' +
          '<input type="text" class="remarks-input" id="remarks-' + escapeHtml(g.id) + '" value="' + escapeHtml(g.remarks) + '" placeholder="Add remark...">' +
        '</td>' +
        '<td>' +
          '<div class="action-buttons">' +
            '<button class="btn btn-primary btn-sm" onclick="updateGrievance(\'' + escapeHtml(g.id) + '\')">Update</button>' +
            '<button class="btn btn-danger btn-sm" onclick="deleteGrievance(\'' + escapeHtml(g.id) + '\')">Delete</button>' +
          '</div>' +
        '</td>' +
      '</tr>';
    });

    adminTableBody.innerHTML = html;
  };

  xhr.send();
}

// Update status and remarks via AJAX
function updateGrievance(id) {
  const status = document.getElementById('status-' + id).value;
  const remarks = document.getElementById('remarks-' + id).value.trim();

  const formData = new FormData();
  formData.append('id', id);
  formData.append('status', status);
  formData.append('remarks', remarks);

  const xhr = new XMLHttpRequest();
  xhr.open('POST', 'update_status.php', true);

  xhr.onload = function () {
    if (xhr.status === 200) {
      const res = JSON.parse(xhr.responseText);
      showMessage('adminMessage', res.message, res.success);
      if (res.success) loadAdminGrievances();
    } else {
      showMessage('adminMessage', 'Failed to update grievance.', false);
    }
  };

  xhr.send(formData);
}

// Delete a grievance via AJAX
function deleteGrievance(id) {
  if (!confirm('Are you sure you want to delete grievance ' + id + '?')) {
    return;
  }

  const formData = new FormData();
  formData.append('id', id);

  const xhr = new XMLHttpRequest();
  xhr.open('POST', 'delete.php', true);

  xhr.onload = function () {
    if (xhr.status === 200) {
      const res = JSON.parse(xhr.responseText);
      showMessage('adminMessage', res.message, res.success);
      if (res.success) loadAdminGrievances();
    } else {
      showMessage('adminMessage', 'Failed to delete grievance.', false);
    }
  };

  xhr.send(formData);
}

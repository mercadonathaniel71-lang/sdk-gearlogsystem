// ============================================
// ANONANG NATIONAL HIGH SCHOOL
// DIGITAL LOGBOOK - QR LIBRARY SYSTEM
// ============================================

// ===== GLOBAL STATE =====
let currentUser = null;
let userRole = null;
let userData = null;
let booksListener = null;
let transListener = null;
let studentsListener = null;
let historyListener = null;
let html5QrCode = null;
let bookFilter = 'all';
let actionBookId = null;
let actionType = null;

const SCHOOL_DOMAIN = 'anonang.edu.ph';

// ===== SCREEN MANAGEMENT =====
function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}

function showLoading(show) {
    document.getElementById('loading').classList.toggle('active', show);
}

// ===== TOAST =====
function showToast(msg, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
    toast.innerHTML = `<i class="fas ${icons[type]}"></i> <span>${msg}</span>`;
    container.appendChild(toast);
    setTimeout(() => { toast.classList.add('hide'); setTimeout(() => toast.remove(), 300); }, 3500);
}

// ===== LOGIN TABS =====
function switchLoginTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.login-panel').forEach(p => p.classList.remove('active'));
    event.target.classList.add('active');
    document.getElementById(`${tab}-login-panel`).classList.add('active');
}

function showStudentRegister() {
    document.getElementById('student-login-form').style.display = 'none';
    document.getElementById('student-register-form').style.display = 'block';
}

function showStudentLogin() {
    document.getElementById('student-register-form').style.display = 'none';
    document.getElementById('student-login-form').style.display = 'block';
}

// ===== USERNAME <-> EMAIL HELPERS =====
function toEmail(username) { return username.toLowerCase().trim() + '@' + SCHOOL_DOMAIN; }
function fromEmail(email) { return email.split('@')[0]; }

// ===== STUDENT REGISTRATION =====
function studentRegister() {
    const lrn = document.getElementById('stu-reg-lrn').value.trim();
    const fullname = document.getElementById('stu-reg-fullname').value.trim();
    const username = document.getElementById('stu-reg-user').value.trim().toLowerCase();
    const pass = document.getElementById('stu-reg-pass').value;
    const pass2 = document.getElementById('stu-reg-pass2').value;
    const grade = document.getElementById('stu-reg-grade').value;
    const section = document.getElementById('stu-reg-section').value.trim().toUpperCase();

    if (!lrn || !fullname || !username || !pass || !grade || !section) {
        showToast('Punan ang lahat ng field.', 'warning'); return;
    }
    if (lrn.length !== 12 || !/^\d+$/.test(lrn)) {
        showToast('Ang LRN ay 12 na numero.', 'warning'); return;
    }
    if (pass.length < 6) {
        showToast('Password ay dapat 6+ characters.', 'warning'); return;
    }
    if (pass !== pass2) {
        showToast('Hindi magkapareho ang password.', 'warning'); return;
    }
    if (!/^[a-z0-9_]+$/.test(username)) {
        showToast('Username: letters, numbers, underscore lang.', 'warning'); return;
    }

    showLoading(true);
    const email = toEmail(username);

    // Check if username already exists in Firestore
    db.collection('users').where('username', '==', username).get()
        .then((snap) => {
            if (!snap.empty) {
                showLoading(false);
                showToast('Ginagamit na ang username na ito.', 'warning');
                return Promise.reject('exists');
            }
            return auth.createUserWithEmailAndPassword(email, pass);
        })
        .then((cred) => {
            const uid = cred.user.uid;
            const userDoc = {
                uid: uid,
                username: username,
                email: email,
                fullName: fullname,
                lrn: lrn,
                grade: grade,
                section: section,
                role: 'student',
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            };
            return db.collection('users').doc(uid).set(userDoc);
        })
        .then(() => {
            showLoading(false);
            showToast('Account created! Welcome, ' + fullname + '!', 'success');
            showStudentLogin();
            // Pre-fill username
            document.getElementById('stu-login-user').value = username;
        })
        .catch((err) => {
            showLoading(false);
            if (err === 'exists') return;
            if (err.code === 'auth/email-already-in-use') {
                showToast('Ginagamit na ang username na ito.', 'warning');
            } else {
                showToast('Error: ' + (err.message || err), 'error');
            }
        });
}

// ===== STUDENT LOGIN =====
function studentLogin() {
    const username = document.getElementById('stu-login-user').value.trim().toLowerCase();
    const pass = document.getElementById('stu-login-pass').value;

    if (!username || !pass) {
        showToast('Ilagay ang username at password.', 'warning'); return;
    }

    showLoading(true);
    const email = toEmail(username);

    auth.signInWithEmailAndPassword(email, pass)
        .then((cred) => {
            return db.collection('users').doc(cred.user.uid).get();
        })
        .then((doc) => {
            if (!doc.exists) {
                showToast('Hindi mahanap ang account.', 'error');
                auth.signOut(); showLoading(false); return;
            }
            const data = doc.data();
            if (data.role !== 'student') {
                showToast('Hindi student account ito.', 'error');
                auth.signOut(); showLoading(false); return;
            }
            // Success - auth state listener will handle the rest
        })
        .catch((err) => {
            showLoading(false);
            if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
                showToast('Maling username o password.', 'error');
            } else {
                showToast('Error: ' + err.message, 'error');
            }
        });
}

// ===== ADMIN LOGIN =====
function adminLogin() {
    const username = document.getElementById('admin-login-user').value.trim();
    const pass = document.getElementById('admin-login-pass').value;

    if (!username || !pass) {
        showToast('Ilagay ang username at password.', 'warning'); return;
    }

    // Hardcoded admin credentials
    if (username !== 'staff' || pass !== 'anonangnationalhighschool') {
        showToast('Maling staff credentials.', 'error'); return;
    }

    showLoading(true);
    const email = toEmail('staff');

    auth.signInWithEmailAndPassword(email, pass)
        .then((cred) => {
            return db.collection('users').doc(cred.user.uid).get();
        })
        .then((doc) => {
            if (!doc.exists) {
                // Create admin doc if not exists
                return db.collection('users').doc(auth.currentUser.uid).set({
                    uid: auth.currentUser.uid,
                    username: 'staff',
                    email: email,
                    fullName: 'School Staff',
                    role: 'admin',
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            }
        })
        .then(() => {
            // Success - auth state listener handles rest
        })
        .catch((err) => {
            showLoading(false);
            // If admin account doesn't exist in Firebase Auth, create it
            if (err.code === 'auth/user-not-found') {
                auth.createUserWithEmailAndPassword(email, pass)
                    .then((cred) => {
                        return db.collection('users').doc(cred.user.uid).set({
                            uid: cred.user.uid,
                            username: 'staff',
                            email: email,
                            fullName: 'School Staff',
                            role: 'admin',
                            createdAt: firebase.firestore.FieldValue.serverTimestamp()
                        });
                    })
                    .then(() => {
                        showToast('Staff account initialized!', 'success');
                    })
                    .catch((err2) => {
                        showLoading(false);
                        showToast('Error: ' + err2.message, 'error');
                    });
            } else {
                showToast('Error: ' + err.message, 'error');
            }
        });
}

// ===== LOGOUT =====
function logout() {
    showLoading(true);
    if (booksListener) booksListener();
    if (transListener) transListener();
    if (studentsListener) studentsListener();
    if (historyListener) historyListener();
    auth.signOut().then(() => {
        currentUser = null; userRole = null; userData = null;
        showScreen('login-screen'); showLoading(false);
        showToast('Naka-logout na.', 'info');
        // Clear inputs
        document.querySelectorAll('input').forEach(i => { if (i.type !== 'button') i.value = ''; });
    });
}

// ===== AUTH STATE LISTENER =====
auth.onAuthStateChanged((user) => {
    showLoading(true);
    if (user) {
        currentUser = user;
        db.collection('users').doc(user.uid).get().then((doc) => {
            if (doc.exists) {
                userData = doc.data();
                userRole = userData.role;

                if (userRole === 'admin') {
                    setupAdmin();
                    showScreen('admin-screen');
                } else {
                    setupStudent();
                    showScreen('student-screen');
                }
            }
            showLoading(false);
        }).catch((err) => {
            console.error(err);
            showToast('Error loading user data.', 'error');
            showLoading(false);
        });
    } else {
        currentUser = null; userRole = null; userData = null;
        showScreen('login-screen');
        showLoading(false);
    }
});

// ===== STUDENT DASHBOARD =====
function setupStudent() {
    const name = userData.fullName || userData.username;
    const grade = userData.grade || '';
    const section = userData.section || '';

    document.getElementById('stu-dash-name').textContent = name;
    document.getElementById('stu-dash-grade').textContent = grade + (section ? ' - ' + section : '');
    document.getElementById('welcome-stu-name').textContent = name.split(' ')[0];

    loadStudentHistory();
}

function loadStudentHistory() {
    if (historyListener) historyListener();
    const list = document.getElementById('student-history');

    historyListener = db.collection('transactions')
        .where('studentId', '==', currentUser.uid)
        .orderBy('timestamp', 'desc')
        .limit(50)
        .onSnapshot((snap) => {
            if (snap.empty) {
                list.innerHTML = `<div class="empty-state"><i class="fas fa-inbox"></i><p>Wala pang record. I-scan ang QR code para magsimula!</p></div>`;
                return;
            }
            let html = '';
            snap.forEach((doc) => {
                const t = doc.data();
                const time = t.timestamp ? t.timestamp.toDate().toLocaleString('en-PH') : 'Kakalipas lang';
                const icon = t.type === 'borrow' ? 'fa-book' : 'fa-undo';
                const cls = t.type === 'borrow' ? 'borrow' : 'return';
                const label = t.type === 'borrow' ? 'Hiniram' : 'Ibinalik';
                html += `
                    <div class="transaction-item">
                        <div class="transaction-icon ${cls}"><i class="fas ${icon}"></i></div>
                        <div class="transaction-details">
                            <div class="transaction-book">${esc(t.bookTitle)}</div>
                            <div class="transaction-meta">${label} ${t.notes ? '· ' + esc(t.notes) : ''}</div>
                        </div>
                        <div class="transaction-time">${time}</div>
                    </div>`;
            });
            list.innerHTML = html;
        }, (err) => {
            console.error(err);
        });
}

// ===== ADMIN DASHBOARD =====
function setupAdmin() {
    document.getElementById('admin-name').innerHTML = `<i class="fas fa-user-shield"></i> Staff`;
    loadAdminStats();
    loadBooks();
    loadTransactions();
    loadStudents();
}

function loadAdminStats() {
    db.collection('books').onSnapshot((snap) => {
        document.getElementById('stat-total').textContent = snap.size;
        let borrowed = 0, available = 0;
        snap.forEach((d) => { const b = d.data(); if (b.status === 'borrowed') borrowed++; else available++; });
        document.getElementById('stat-borrowed').textContent = borrowed;
        document.getElementById('stat-available').textContent = available;
    });
    db.collection('transactions').onSnapshot((snap) => {
        document.getElementById('stat-trans').textContent = snap.size;
    });
    db.collection('users').where('role', '==', 'student').onSnapshot((snap) => {
        document.getElementById('stat-students').textContent = snap.size;
    });
}

// ===== BOOKS =====
function loadBooks() {
    if (booksListener) booksListener();
    const list = document.getElementById('books-list');

    booksListener = db.collection('books').orderBy('createdAt', 'desc').onSnapshot((snap) => {
        if (snap.empty) {
            list.innerHTML = `<div class="empty-state"><i class="fas fa-books"></i><p>Wala pang libro. Magdagdag ng unang libro sa itaas!</p></div>`;
            return;
        }
        let html = '';
        snap.forEach((doc) => {
            const b = doc.data(); const id = doc.id;
            if (bookFilter !== 'all' && b.status !== bookFilter) return;

            const stClass = b.status === 'borrowed' ? 'borrowed' : 'available';
            const stLabel = b.status === 'borrowed' ? 'Nahiram' : 'Available';
            const stBadge = b.status === 'borrowed' ? 'status-borrowed' : 'status-available';

            let borrowedHtml = '';
            if (b.status === 'borrowed' && b.borrowedByName) {
                const time = b.borrowedAt ? b.borrowedAt.toDate().toLocaleString('en-PH') : '';
                borrowedHtml = `<div class="borrowed-info"><i class="fas fa-user-clock"></i> Hiniram ni ${esc(b.borrowedByName)}${time ? ' · ' + time : ''}</div>`;
            }

            html += `
                <div class="book-card ${stClass}">
                    <div class="book-header">
                        <div>
                            <div class="book-title">${esc(b.title)}</div>
                            <div class="book-author">ni ${esc(b.author)}</div>
                        </div>
                        <span class="book-status ${stBadge}">${stLabel}</span>
                    </div>
                    <div class="book-actions">
                        <button class="btn-small btn-view" onclick="showQRCode('${id}', '${esc(b.title)}')">
                            <i class="fas fa-qrcode"></i> QR Code
                        </button>
                        <button class="btn-small btn-delete" onclick="deleteBook('${id}', '${esc(b.title)}')">
                            <i class="fas fa-trash"></i> Burahin
                        </button>
                    </div>
                    ${borrowedHtml}
                </div>`;
        });
        list.innerHTML = html || `<div class="empty-state"><i class="fas fa-filter"></i><p>Walang libro na tumutugma sa filter.</p></div>`;
    });
}

function filterBooks(filter) {
    bookFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
    loadBooks();
}

function addBook() {
    const title = document.getElementById('book-title').value.trim();
    const author = document.getElementById('book-author').value.trim();

    if (!title || !author) { showToast('Ilagay ang pamagat at may-akda.', 'warning'); return; }

    showLoading(true);
    db.collection('books').add({
        title: title, author: author, status: 'available',
        borrowedBy: null, borrowedByName: null, borrowedAt: null,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }).then((ref) => {
        return ref.update({ qrData: ref.id }).then(() => ref);
    }).then((ref) => {
        showToast(`"${title}" nadagdag na!`, 'success');
        document.getElementById('book-title').value = '';
        document.getElementById('book-author').value = '';
        showLoading(false);
        setTimeout(() => showQRCode(ref.id, title), 400);
    }).catch((err) => {
        showToast('Error: ' + err.message, 'error'); showLoading(false);
    });
}

function deleteBook(id, title) {
    if (!confirm(`Sigurado ka bang burahin ang "${title}"?`)) return;
    showLoading(true);
    db.collection('books').doc(id).delete()
        .then(() => { showToast(`"${title}" nabura na.`, 'success'); showLoading(false); })
        .catch((err) => { showToast('Error: ' + err.message, 'error'); showLoading(false); });
}

// ===== QR CODE =====
function showQRCode(bookId, title) {
    const modal = document.getElementById('qr-modal');
    const display = document.getElementById('qr-display');
    document.getElementById('qr-book-title').textContent = title;
    display.innerHTML = '';
    new QRCode(display, { text: bookId, width: 200, height: 200, colorDark: '#1a3a5c', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.H });
    modal.classList.add('active');
}

function closeQRModal() { document.getElementById('qr-modal').classList.remove('active'); }

function downloadQR() {
    const canvas = document.querySelector('#qr-display canvas');
    if (canvas) {
        const link = document.createElement('a');
        link.download = 'anonang-nhs-book-qr.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
        showToast('QR code na-download!', 'success');
    }
}

// ===== QR SCANNER =====
function openScanner() {
    const modal = document.getElementById('scanner-modal');
    modal.classList.add('active');
    const reader = document.getElementById('reader');
    reader.innerHTML = '';
    html5QrCode = new Html5Qrcode('reader');
    html5QrCode.start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 250, height: 250 } }, onScanSuccess, onScanFailure)
        .catch((err) => { showToast('Camera error: ' + err.message, 'error'); closeScanner(); });
}

function closeScanner() {
    document.getElementById('scanner-modal').classList.remove('active');
    if (html5QrCode) {
        html5QrCode.stop().then(() => { html5QrCode.clear(); html5QrCode = null; }).catch(() => {});
    }
}

function onScanSuccess(text) {
    closeScanner(); showLoading(true);
    db.collection('books').doc(text).get().then((doc) => {
        showLoading(false);
        if (!doc.exists) { showToast('Hindi valid ang QR code. Hindi mahanap ang libro.', 'error'); return; }
        showBookAction(doc.id, doc.data());
    }).catch((err) => { showLoading(false); showToast('Error: ' + err.message, 'error'); });
}

function onScanFailure(err) { /* ignore */ }

// ===== BOOK ACTION (Borrow/Return) =====
function showBookAction(bookId, book) {
    actionBookId = bookId;
    const modal = document.getElementById('book-action-modal');
    const info = document.getElementById('action-book-info');
    const btn = document.getElementById('action-btn');

    const isBorrowed = book.status === 'borrowed';
    const isMine = book.borrowedBy === currentUser.uid;

    let statusHtml = '';
    if (isBorrowed) {
        if (isMine) statusHtml = `<span class="book-status-large status-borrowed">Hiniram mo na ito</span>`;
        else statusHtml = `<span class="book-status-large status-borrowed">Hiniram ni ${esc(book.borrowedByName || 'Iba')}</span>`;
    } else {
        statusHtml = `<span class="book-status-large status-available">Available</span>`;
    }

    info.innerHTML = `
        <div class="book-title-large">${esc(book.title)}</div>
        <div class="book-author-large">ni ${esc(book.author)}</div>
        <div style="margin-top:12px;">${statusHtml}</div>
    `;

    if (isBorrowed) {
        if (isMine) {
            actionType = 'return';
            btn.innerHTML = '<i class="fas fa-undo"></i> Ibalik ang Libro';
            btn.style.background = 'var(--success)';
            btn.onclick = () => doAction('return');
        } else {
            actionType = 'unavailable';
            btn.innerHTML = '<i class="fas fa-lock"></i> Hindi Available';
            btn.style.background = 'var(--gray)';
            btn.style.cursor = 'not-allowed';
            btn.onclick = null;
        }
    } else {
        actionType = 'borrow';
        btn.innerHTML = '<i class="fas fa-book"></i> Hiramin ang Libro';
        btn.style.background = 'var(--school-blue)';
        btn.style.cursor = 'pointer';
        btn.onclick = () => doAction('borrow');
    }

    modal.classList.add('active');
}

function closeBookAction() {
    document.getElementById('book-action-modal').classList.remove('active');
    actionBookId = null; actionType = null;
    document.getElementById('action-notes').value = '';
}

function doAction(type) {
    if (!actionBookId || !currentUser) return;
    const notes = document.getElementById('action-notes').value.trim();
    showLoading(true);

    const batch = db.batch();
    const bookRef = db.collection('books').doc(actionBookId);
    const transRef = db.collection('transactions').doc();

    bookRef.get().then((doc) => {
        if (!doc.exists) throw new Error('Hindi mahanap ang libro.');
        const book = doc.data();

        if (type === 'borrow') {
            batch.update(bookRef, {
                status: 'borrowed',
                borrowedBy: currentUser.uid,
                borrowedByName: userData.fullName || userData.username,
                borrowedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        } else {
            batch.update(bookRef, { status: 'available', borrowedBy: null, borrowedByName: null, borrowedAt: null });
        }

        batch.set(transRef, {
            bookId: actionBookId,
            bookTitle: book.title,
            studentId: currentUser.uid,
            studentName: userData.fullName || userData.username,
            studentGrade: userData.grade || '',
            studentSection: userData.section || '',
            type: type,
            notes: notes || null,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });

        return batch.commit();
    }).then(() => {
        showLoading(false); closeBookAction();
        const msg = type === 'borrow' ? 'Nahiram na ang libro!' : 'Naibalik na ang libro!';
        showToast(msg, 'success');
    }).catch((err) => {
        showLoading(false);
        showToast('Error: ' + err.message, 'error');
    });
}

// ===== TRANSACTIONS =====
function loadTransactions() {
    if (transListener) transListener();
    const list = document.getElementById('transactions-list');

    transListener = db.collection('transactions').orderBy('timestamp', 'desc').limit(100).onSnapshot((snap) => {
        if (snap.empty) {
            list.innerHTML = `<div class="empty-state"><i class="fas fa-inbox"></i><p>Wala pang transaksyon.</p></div>`;
            return;
        }
        let html = '';
        snap.forEach((doc) => {
            const t = doc.data();
            const time = t.timestamp ? t.timestamp.toDate().toLocaleString('en-PH') : 'Kakalipas lang';
            const icon = t.type === 'borrow' ? 'fa-book' : 'fa-undo';
            const cls = t.type === 'borrow' ? 'borrow' : 'return';
            const label = t.type === 'borrow' ? 'Hiniram' : 'Ibinalik';
            const stuInfo = t.studentGrade && t.studentSection ? `(${t.studentGrade} - ${t.studentSection})` : '';
            html += `
                <div class="transaction-item">
                    <div class="transaction-icon ${cls}"><i class="fas ${icon}"></i></div>
                    <div class="transaction-details">
                        <div class="transaction-book">${esc(t.bookTitle)}</div>
                        <div class="transaction-meta">${label} ni ${esc(t.studentName)} <span class="stu-tag">${esc(stuInfo)}</span>${t.notes ? ' · ' + esc(t.notes) : ''}</div>
                    </div>
                    <div class="transaction-time">${time}</div>
                </div>`;
        });
        list.innerHTML = html;
    });
}

// ===== STUDENTS LIST (Admin) =====
function loadStudents() {
    if (studentsListener) studentsListener();
    const list = document.getElementById('students-list');

    studentsListener = db.collection('users').where('role', '==', 'student').orderBy('createdAt', 'desc').onSnapshot((snap) => {
        if (snap.empty) {
            list.innerHTML = `<div class="empty-state"><i class="fas fa-users"></i><p>Wala pang rehistradong estudyante.</p></div>`;
            return;
        }
        let html = `
            <table class="students-table">
                <thead>
                    <tr>
                        <th>LRN</th>
                        <th>Pangalan</th>
                        <th>Grade & Section</th>
                        <th>Username</th>
                    </tr>
                </thead>
                <tbody>`;
        snap.forEach((doc) => {
            const s = doc.data();
            html += `
                <tr>
                    <td>${esc(s.lrn || '-')}</td>
                    <td><span class="stu-name">${esc(s.fullName || s.username)}</span></td>
                    <td><span class="stu-grade">${esc(s.grade || '-')} ${esc(s.section || '')}</span></td>
                    <td>${esc(s.username)}</td>
                </tr>`;
        });
        html += `</tbody></table>`;
        list.innerHTML = html;
    });
}

// ===== UTILITIES =====
function esc(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeScanner(); closeBookAction(); closeQRModal(); }
});

console.log('Anonang NHS Digital Logbook loaded.');

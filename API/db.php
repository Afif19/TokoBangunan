<?php
/**
 * Backend REST/JSON API untuk SI Toko Bangunan
 * Menghubungkan frontend HTML/JS (db.js) langsung ke database MySQL (phpMyAdmin).
 */

ini_set('display_errors', '0');
date_default_timezone_set('Asia/Jakarta');

session_start();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

require_once __DIR__ . '/../Database.php';

function jsonResponse(array $payload, int $statusCode = 200): void
{
    http_response_code($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function getJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if (!$raw) {
        return $_POST;
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function fetchAllTables(PDO $pdo): array
{
    $kategori = array_map(static function ($r) {
        return [
            'id_kategori' => (int)$r['id_kategori'],
            'nama_kategori' => (string)$r['nama_kategori'],
        ];
    }, $pdo->query('SELECT id_kategori, nama_kategori FROM kategori ORDER BY id_kategori ASC')->fetchAll());

    $barang = array_map(static function ($r) {
        $stokUtuh = isset($r['stok_utuh']) ? (int)$r['stok_utuh'] : (int)$r['stok'];
        return [
            'id_inventori' => (int)$r['id_inventori'],
            'kode_barang' => (string)$r['kode_barang'],
            'nama_barang' => (string)$r['nama_barang'],
            'kategori' => (string)$r['kategori'],
            'satuan' => (string)$r['satuan'],
            'satuan_eceran' => $r['satuan_eceran'] !== null && $r['satuan_eceran'] !== '' ? (string)$r['satuan_eceran'] : null,
            'nilai_konversi' => (int)($r['nilai_konversi'] ?? 1),
            'harga_beli' => (float)$r['harga_beli'],
            'harga_jual' => (float)$r['harga_jual'],
            'stok' => (int)$r['stok'],
            'stok_utuh' => $stokUtuh,
            'stok_eceran' => (int)($r['stok_eceran'] ?? 0),
            'stok_minimum' => (int)$r['stok_minimum'],
            'lead_time' => (int)($r['lead_time'] ?? 3),
            'safety_stock' => (int)($r['safety_stock'] ?? 5),
        ];
    }, $pdo->query('SELECT * FROM barang ORDER BY id_inventori ASC')->fetchAll());

    $supplier = array_map(static function ($r) {
        return [
            'id_supplier' => (int)$r['id_supplier'],
            'kode_supplier' => (string)$r['kode_supplier'],
            'nama_supplier' => (string)$r['nama_supplier'],
            'alamat' => $r['alamat'] !== null ? (string)$r['alamat'] : '-',
            'no_telp' => $r['no_telp'] !== null ? (string)$r['no_telp'] : '-',
        ];
    }, $pdo->query('SELECT * FROM supplier ORDER BY id_supplier ASC')->fetchAll());

    $pelanggan = array_map(static function ($r) {
        return [
            'id_pelanggan' => (int)$r['id_pelanggan'],
            'kode_pelanggan' => (string)$r['kode_pelanggan'],
            'nama_pelanggan' => (string)$r['nama_pelanggan'],
            'jenis_pelanggan' => (string)$r['jenis_pelanggan'],
            'alamat' => $r['alamat'] !== null ? (string)$r['alamat'] : '-',
            'no_telp' => $r['no_telp'] !== null ? (string)$r['no_telp'] : '-',
        ];
    }, $pdo->query('SELECT * FROM pelanggan ORDER BY id_pelanggan ASC')->fetchAll());

    $pembelian = array_map(static function ($r) {
        return [
            'no_pembelian' => (string)$r['no_pembelian'],
            'tanggal' => (string)$r['tanggal'],
            'id_supplier' => (int)$r['id_supplier'],
            'total_pembelian' => (float)$r['total_pembelian'],
            'nomor_faktur_supplier' => $r['nomor_faktur_supplier'] !== null ? (string)$r['nomor_faktur_supplier'] : '-',
            'metode_pembayaran' => (string)$r['metode_pembayaran'],
            'status_pembayaran' => (string)$r['status_pembayaran'],
            'jatuh_tempo' => $r['jatuh_tempo'] !== null && $r['jatuh_tempo'] !== '' ? (string)$r['jatuh_tempo'] : '-',
        ];
    }, $pdo->query('SELECT * FROM pembelian ORDER BY no_pembelian ASC')->fetchAll());

    $detailPembelian = array_map(static function ($r) {
        return [
            'id_detail' => (int)$r['id_detail'],
            'no_pembelian' => (string)$r['no_pembelian'],
            'id_inventori' => (int)$r['id_inventori'],
            'qty' => (int)$r['qty'],
            'satuan' => $r['satuan'] !== null ? (string)$r['satuan'] : null,
            'harga_beli' => (float)$r['harga_beli'],
            'subtotal' => (float)$r['subtotal'],
        ];
    }, $pdo->query('SELECT * FROM detail_pembelian ORDER BY id_detail ASC')->fetchAll());

    $penjualan = array_map(static function ($r) {
        $numericId = (int)preg_replace('/\D/', '', (string)$r['no_penjualan']);
        return [
            'id_penjualan' => $numericId,
            'no_penjualan' => (string)$r['no_penjualan'],
            'tanggal' => (string)$r['tanggal'],
            'id_pelanggan' => (int)$r['id_pelanggan'],
            'jenis_transaksi' => (string)($r['jenis_transaksi'] ?? 'PENJUALAN'),
            'metode_pembayaran' => (string)$r['metode_pembayaran'],
            'status_pembayaran' => (string)$r['status_pembayaran'],
            'jatuh_tempo' => $r['jatuh_tempo'] !== null && $r['jatuh_tempo'] !== '' ? (string)$r['jatuh_tempo'] : '-',
            'total_penjualan' => (float)$r['total_penjualan'],
            'keterangan' => $r['keterangan'] !== null ? (string)$r['keterangan'] : '-',
        ];
    }, $pdo->query('SELECT * FROM penjualan ORDER BY no_penjualan ASC')->fetchAll());

    $detailPenjualan = array_map(static function ($r) {
        return [
            'id_detail' => (int)$r['id_detail'],
            'no_penjualan' => (string)$r['no_penjualan'],
            'id_inventori' => (int)$r['id_inventori'],
            'qty' => (int)$r['qty'],
            'satuan' => $r['satuan'] !== null ? (string)$r['satuan'] : null,
            'harga_jual' => (float)$r['harga_jual'],
            'subtotal' => (float)$r['subtotal'],
            'is_dipakai_sendiri' => (int)($r['is_dipakai_sendiri'] ?? 0),
            'diskon_percent' => (float)($r['diskon_percent'] ?? 0),
            'keterangan' => $r['keterangan'] !== null ? (string)$r['keterangan'] : '-',
        ];
    }, $pdo->query('SELECT * FROM detail_penjualan ORDER BY id_detail ASC')->fetchAll());

    $pembayaranPembelian = array_map(static function ($r) {
        return [
            'id_pembayaran' => (int)$r['id_pembayaran'],
            'no_pembelian' => (string)$r['no_pembelian'],
            'tanggal_pembayaran' => (string)$r['tanggal_pembayaran'],
            'jumlah_pembayaran' => (float)$r['jumlah_pembayaran'],
            'metode_pembayaran' => (string)$r['metode_pembayaran'],
            'keterangan' => $r['keterangan'] !== null ? (string)$r['keterangan'] : '',
        ];
    }, $pdo->query('SELECT * FROM pembayaran_pembelian ORDER BY id_pembayaran ASC')->fetchAll());

    $pembayaranPenjualan = array_map(static function ($r) {
        return [
            'id_pembayaran' => (int)$r['id_pembayaran'],
            'no_penjualan' => (string)$r['no_penjualan'],
            'tanggal_pembayaran' => (string)$r['tanggal_pembayaran'],
            'jumlah_pembayaran' => (float)$r['jumlah_pembayaran'],
            'metode_pembayaran' => (string)$r['metode_pembayaran'],
            'keterangan' => $r['keterangan'] !== null ? (string)$r['keterangan'] : '',
        ];
    }, $pdo->query('SELECT * FROM pembayaran_penjualan ORDER BY id_pembayaran ASC')->fetchAll());

    $pemecahanBarang = array_map(static function ($r) {
        return [
            'id_pemecahan' => (int)$r['id_pemecahan'],
            'tanggal' => (string)$r['tanggal'],
            'id_inventori' => (int)$r['id_inventori'],
            'nama_barang' => $r['nama_barang'] !== null ? (string)$r['nama_barang'] : null,
            'qty_utuh' => (int)$r['qty_utuh'],
            'satuan_utuh' => (string)$r['satuan_utuh'],
            'qty_eceran' => (int)$r['qty_eceran'],
            'satuan_eceran' => (string)$r['satuan_eceran'],
            'nilai_konversi' => (int)$r['nilai_konversi'],
            'keterangan' => $r['keterangan'] !== null ? (string)$r['keterangan'] : '',
        ];
    }, $pdo->query(
        'SELECT pb.*, b.nama_barang
         FROM pemecahan_barang pb
         LEFT JOIN barang b ON b.id_inventori = pb.id_inventori
         ORDER BY pb.id_pemecahan ASC'
    )->fetchAll());

    return [
        'kategori' => $kategori,
        'barang' => $barang,
        'supplier' => $supplier,
        'pelanggan' => $pelanggan,
        'pembelian' => $pembelian,
        'detail_pembelian' => $detailPembelian,
        'penjualan' => $penjualan,
        'detail_penjualan' => $detailPenjualan,
        'pembayaran_pembelian' => $pembayaranPembelian,
        'pembayaran_penjualan' => $pembayaranPenjualan,
        'pemecahan_barang' => $pemecahanBarang,
    ];
}

function nextPrefixedCode(PDO $pdo, string $table, string $column, string $prefix, int $padLen): string
{
    $stmt = $pdo->query("SELECT `$column` AS code_val FROM `$table` WHERE `$column` LIKE '" . $prefix . "%'");
    $maxNum = 0;
    foreach ($stmt->fetchAll() as $row) {
        $num = (int)substr((string)$row['code_val'], strlen($prefix));
        if ($num > $maxNum) {
            $maxNum = $num;
        }
    }
    return $prefix . str_pad((string)($maxNum + 1), $padLen, '0', STR_PAD_LEFT);
}

$action = $_GET['action'] ?? '';

try {
    $pdo = getDBConnection();

    switch ($action) {
        case 'ping':
            $countBarang = (int)$pdo->query('SELECT COUNT(*) FROM barang')->fetchColumn();
            jsonResponse([
                'ok' => true,
                'database' => DB_NAME,
                'total_barang' => $countBarang,
                'message' => 'Terhubung ke MySQL (phpMyAdmin)',
            ]);
            break;

        case 'bootstrap':
            jsonResponse([
                'ok' => true,
                'tables' => fetchAllTables($pdo),
                'session' => [
                    'logged_in' => !empty($_SESSION['login']),
                    'username' => $_SESSION['username'] ?? null,
                ],
            ]);
            break;

        case 'login':
            $body = getJsonBody();
            $username = trim((string)($body['username'] ?? ''));
            $password = (string)($body['password'] ?? '');
            if ($username === '' || $password === '') {
                jsonResponse(['ok' => false, 'error' => 'Username dan password wajib diisi!'], 400);
            }

            $stmt = $pdo->prepare('SELECT id_user, username, password FROM users WHERE username = ? LIMIT 1');
            $stmt->execute([$username]);
            $user = $stmt->fetch();

            $valid = false;
            if ($user) {
                $stored = (string)$user['password'];
                $valid = password_verify($password, $stored) || hash_equals($stored, $password);
            }

            if (!$valid) {
                jsonResponse(['ok' => false, 'error' => 'Username atau Password salah!'], 401);
            }

            $_SESSION['login'] = true;
            $_SESSION['username'] = $user['username'];
            jsonResponse(['ok' => true, 'username' => $user['username']]);
            break;

        case 'logout':
            $_SESSION = [];
            if (session_status() === PHP_SESSION_ACTIVE) {
                session_destroy();
            }
            jsonResponse(['ok' => true]);
            break;

        case 'reset_password':
            $body = getJsonBody();
            $newPassword = (string)($body['new_password'] ?? 'admin');
            $hash = password_hash($newPassword, PASSWORD_BCRYPT);

            $stmt = $pdo->prepare('SELECT id_user FROM users WHERE username = ? LIMIT 1');
            $stmt->execute(['admin']);
            if ($stmt->fetch()) {
                $upd = $pdo->prepare('UPDATE users SET password = ? WHERE username = ?');
                $upd->execute([$hash, 'admin']);
            } else {
                $ins = $pdo->prepare('INSERT INTO users (username, password) VALUES (?, ?)');
                $ins->execute(['admin', $hash]);
            }
            jsonResponse(['ok' => true]);
            break;

        case 'add_category':
            $body = getJsonBody();
            $name = trim((string)($body['name'] ?? ''));
            if ($name === '') {
                jsonResponse(['ok' => false, 'error' => 'Nama kategori wajib diisi!'], 400);
            }

            $chk = $pdo->prepare('SELECT COUNT(*) FROM kategori WHERE LOWER(nama_kategori) = LOWER(?)');
            $chk->execute([$name]);
            if ((int)$chk->fetchColumn() > 0) {
                jsonResponse(['ok' => false, 'error' => 'Nama kategori sudah ada!'], 400);
            }

            $ins = $pdo->prepare('INSERT INTO kategori (nama_kategori) VALUES (?)');
            $ins->execute([$name]);
            jsonResponse(['ok' => true, 'tables' => fetchAllTables($pdo)]);
            break;

        case 'update_category':
            $body = getJsonBody();
            $id = (int)($body['id'] ?? 0);
            $name = trim((string)($body['name'] ?? ''));
            if ($id <= 0 || $name === '') {
                jsonResponse(['ok' => false, 'error' => 'Data kategori tidak valid!'], 400);
            }

            $pdo->beginTransaction();
            $cur = $pdo->prepare('SELECT nama_kategori FROM kategori WHERE id_kategori = ?');
            $cur->execute([$id]);
            $row = $cur->fetch();
            if (!$row) {
                $pdo->rollBack();
                jsonResponse(['ok' => false, 'error' => 'Kategori tidak ditemukan!'], 404);
            }

            $dup = $pdo->prepare('SELECT COUNT(*) FROM kategori WHERE LOWER(nama_kategori) = LOWER(?) AND id_kategori <> ?');
            $dup->execute([$name, $id]);
            if ((int)$dup->fetchColumn() > 0) {
                $pdo->rollBack();
                jsonResponse(['ok' => false, 'error' => 'Nama kategori sudah digunakan!'], 400);
            }

            $oldName = $row['nama_kategori'];
            $pdo->prepare('UPDATE kategori SET nama_kategori = ? WHERE id_kategori = ?')->execute([$name, $id]);
            $pdo->prepare('UPDATE barang SET kategori = ? WHERE kategori = ?')->execute([$name, $oldName]);
            $pdo->commit();

            jsonResponse(['ok' => true, 'tables' => fetchAllTables($pdo)]);
            break;

        case 'delete_category':
            $body = getJsonBody();
            $id = (int)($body['id'] ?? 0);
            $cur = $pdo->prepare('SELECT nama_kategori FROM kategori WHERE id_kategori = ?');
            $cur->execute([$id]);
            $row = $cur->fetch();
            if (!$row) {
                jsonResponse(['ok' => true, 'tables' => fetchAllTables($pdo)]);
            }

            $used = $pdo->prepare('SELECT COUNT(*) FROM barang WHERE kategori = ?');
            $used->execute([$row['nama_kategori']]);
            $cnt = (int)$used->fetchColumn();
            if ($cnt > 0) {
                jsonResponse([
                    'ok' => false,
                    'error' => "Kategori tidak dapat dihapus karena masih digunakan oleh {$cnt} data barang!",
                ], 400);
            }

            $pdo->prepare('DELETE FROM kategori WHERE id_kategori = ?')->execute([$id]);
            jsonResponse(['ok' => true, 'tables' => fetchAllTables($pdo)]);
            break;

        case 'add_barang':
            $body = getJsonBody();
            $item = $body['item'] ?? $body;
            $nama = trim((string)($item['nama_barang'] ?? ''));
            if ($nama === '') {
                jsonResponse(['ok' => false, 'error' => 'Nama barang wajib diisi!'], 400);
            }

            $catName = trim((string)($item['kategori'] ?? ''));
            if (!empty($item['id_kategori'])) {
                $stmtCat = $pdo->prepare('SELECT nama_kategori FROM kategori WHERE id_kategori = ?');
                $stmtCat->execute([(int)$item['id_kategori']]);
                $catRow = $stmtCat->fetch();
                if ($catRow) {
                    $catName = $catRow['nama_kategori'];
                }
            }

            $kode = nextPrefixedCode($pdo, 'barang', 'kode_barang', 'BRG', 4);
            $stokUtuh = isset($item['stok_utuh']) ? (int)$item['stok_utuh'] : (int)($item['stok'] ?? 0);
            $stokEceran = (int)($item['stok_eceran'] ?? 0);
            $konversi = max(1, (int)($item['nilai_konversi'] ?? 1));
            $satuanEceran = isset($item['satuan_eceran']) && trim((string)$item['satuan_eceran']) !== ''
                ? trim((string)$item['satuan_eceran'])
                : null;
            $stokMin = isset($item['stok_minimum']) && $item['stok_minimum'] !== '' ? (int)$item['stok_minimum'] : 5;
            $leadTime = isset($item['lead_time']) && $item['lead_time'] !== '' ? (int)$item['lead_time'] : 3;
            $safetyStock = isset($item['safety_stock']) && $item['safety_stock'] !== '' ? (int)$item['safety_stock'] : 5;

            $stmt = $pdo->prepare(
                'INSERT INTO barang
                 (kode_barang, nama_barang, kategori, satuan, satuan_eceran, nilai_konversi, harga_beli, harga_jual, stok, stok_utuh, stok_eceran, stok_minimum, lead_time, safety_stock)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([
                $kode,
                $nama,
                $catName,
                trim((string)($item['satuan'] ?? 'Pcs')),
                $satuanEceran,
                $konversi,
                (float)($item['harga_beli'] ?? 0),
                (float)($item['harga_jual'] ?? 0),
                $stokUtuh,
                $stokUtuh,
                $stokEceran,
                $stokMin,
                $leadTime,
                $safetyStock,
            ]);

            jsonResponse(['ok' => true, 'tables' => fetchAllTables($pdo)]);
            break;

        case 'update_barang':
            $body = getJsonBody();
            $id = (int)($body['id'] ?? 0);
            $item = $body['item'] ?? $body;

            $curStmt = $pdo->prepare('SELECT * FROM barang WHERE id_inventori = ?');
            $curStmt->execute([$id]);
            $cur = $curStmt->fetch();
            if (!$cur) {
                jsonResponse(['ok' => false, 'error' => 'Barang tidak ditemukan!'], 404);
            }

            $catName = trim((string)($item['kategori'] ?? $cur['kategori']));
            if (!empty($item['id_kategori'])) {
                $stmtCat = $pdo->prepare('SELECT nama_kategori FROM kategori WHERE id_kategori = ?');
                $stmtCat->execute([(int)$item['id_kategori']]);
                $catRow = $stmtCat->fetch();
                if ($catRow) {
                    $catName = $catRow['nama_kategori'];
                }
            }

            $stokUtuh = isset($item['stok_utuh']) ? (int)$item['stok_utuh'] : (isset($item['stok']) ? (int)$item['stok'] : (int)$cur['stok_utuh']);
            $stokEceran = isset($item['stok_eceran']) ? (int)$item['stok_eceran'] : (int)$cur['stok_eceran'];
            $konversi = isset($item['nilai_konversi']) ? max(1, (int)$item['nilai_konversi']) : (int)$cur['nilai_konversi'];
            $satuanEceran = array_key_exists('satuan_eceran', $item)
                ? (trim((string)$item['satuan_eceran']) !== '' ? trim((string)$item['satuan_eceran']) : null)
                : $cur['satuan_eceran'];
            $stokMin = isset($item['stok_minimum']) && $item['stok_minimum'] !== '' ? (int)$item['stok_minimum'] : (int)$cur['stok_minimum'];
            $leadTime = isset($item['lead_time']) && $item['lead_time'] !== '' ? (int)$item['lead_time'] : (int)$cur['lead_time'];
            $safetyStock = isset($item['safety_stock']) && $item['safety_stock'] !== '' ? (int)$item['safety_stock'] : (int)$cur['safety_stock'];

            $stmt = $pdo->prepare(
                'UPDATE barang SET
                 nama_barang = ?, kategori = ?, satuan = ?, satuan_eceran = ?, nilai_konversi = ?,
                 harga_beli = ?, harga_jual = ?, stok = ?, stok_utuh = ?, stok_eceran = ?,
                 stok_minimum = ?, lead_time = ?, safety_stock = ?
                 WHERE id_inventori = ?'
            );
            $stmt->execute([
                trim((string)($item['nama_barang'] ?? $cur['nama_barang'])),
                $catName,
                trim((string)($item['satuan'] ?? $cur['satuan'])),
                $satuanEceran,
                $konversi,
                isset($item['harga_beli']) ? (float)$item['harga_beli'] : (float)$cur['harga_beli'],
                isset($item['harga_jual']) ? (float)$item['harga_jual'] : (float)$cur['harga_jual'],
                $stokUtuh,
                $stokUtuh,
                $stokEceran,
                $stokMin,
                $leadTime,
                $safetyStock,
                $id,
            ]);

            jsonResponse(['ok' => true, 'tables' => fetchAllTables($pdo)]);
            break;

        case 'delete_barang':
            $body = getJsonBody();
            $id = (int)($body['id'] ?? 0);

            $chk1 = $pdo->prepare('SELECT COUNT(*) FROM detail_pembelian WHERE id_inventori = ?');
            $chk1->execute([$id]);
            $chk2 = $pdo->prepare('SELECT COUNT(*) FROM detail_penjualan WHERE id_inventori = ?');
            $chk2->execute([$id]);
            if ((int)$chk1->fetchColumn() > 0 || (int)$chk2->fetchColumn() > 0) {
                jsonResponse([
                    'ok' => false,
                    'error' => 'Barang tidak dapat dihapus karena sudah memiliki riwayat transaksi pembelian atau penjualan!',
                ], 400);
            }

            $pdo->prepare('DELETE FROM barang WHERE id_inventori = ?')->execute([$id]);
            jsonResponse(['ok' => true, 'tables' => fetchAllTables($pdo)]);
            break;

        case 'apply_min_stock':
            $body = getJsonBody();
            $id = (int)($body['id_inventori'] ?? 0);
            $minStok = (int)($body['min_stok'] ?? 0);
            $stmt = $pdo->prepare('UPDATE barang SET stok_minimum = ? WHERE id_inventori = ?');
            $stmt->execute([$minStok, $id]);
            jsonResponse(['ok' => true, 'tables' => fetchAllTables($pdo)]);
            break;

        case 'add_pemecahan':
            $body = getJsonBody();
            $id = (int)($body['id_inventori'] ?? 0);
            $qtyUtuh = (int)($body['qty_utuh'] ?? 0);
            $keterangan = trim((string)($body['keterangan'] ?? ''));

            if ($id <= 0 || $qtyUtuh <= 0) {
                jsonResponse(['ok' => false, 'error' => 'Jumlah utuh yang dipecah harus bernilai angka positif (> 0)!'], 400);
            }

            $pdo->beginTransaction();
            $stmt = $pdo->prepare('SELECT * FROM barang WHERE id_inventori = ? FOR UPDATE');
            $stmt->execute([$id]);
            $item = $stmt->fetch();
            if (!$item) {
                $pdo->rollBack();
                jsonResponse(['ok' => false, 'error' => 'Barang tidak ditemukan!'], 404);
            }

            $satuanUtuh = (string)($item['satuan'] ?: 'Sak');
            $satuanEceran = $item['satuan_eceran'];
            $konversi = (int)($item['nilai_konversi'] ?? 0);
            $curUtuh = isset($item['stok_utuh']) ? (int)$item['stok_utuh'] : (int)$item['stok'];
            $curEceran = (int)($item['stok_eceran'] ?? 0);

            if (!$satuanEceran || $konversi <= 0) {
                $pdo->rollBack();
                jsonResponse(['ok' => false, 'error' => "Barang '{$item['nama_barang']}' belum memiliki konfigurasi Satuan Eceran dan Nilai Konversi yang valid!"], 400);
            }
            if ($curUtuh < $qtyUtuh) {
                $pdo->rollBack();
                jsonResponse(['ok' => false, 'error' => "Stok utuh ({$curUtuh} {$satuanUtuh}) tidak mencukupi untuk dipecah sebanyak {$qtyUtuh} {$satuanUtuh}!"], 400);
            }

            $qtyEceranHasil = $qtyUtuh * $konversi;
            $newUtuh = $curUtuh - $qtyUtuh;
            $newEceran = $curEceran + $qtyEceranHasil;

            $pdo->prepare('UPDATE barang SET stok = ?, stok_utuh = ?, stok_eceran = ? WHERE id_inventori = ?')
                ->execute([$newUtuh, $newUtuh, $newEceran, $id]);

            $ketFinal = $keterangan !== '' ? $keterangan : "Pemecahan {$qtyUtuh} {$satuanUtuh} menjadi {$qtyEceranHasil} {$satuanEceran}";
            $nowStr = date('Y-m-d H:i:s');
            $pdo->prepare(
                'INSERT INTO pemecahan_barang (tanggal, id_inventori, qty_utuh, satuan_utuh, qty_eceran, satuan_eceran, nilai_konversi, keterangan)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
            )->execute([$nowStr, $id, $qtyUtuh, $satuanUtuh, $qtyEceranHasil, $satuanEceran, $konversi, $ketFinal]);

            $pdo->commit();
            jsonResponse(['ok' => true, 'tables' => fetchAllTables($pdo)]);
            break;

        case 'add_pembelian':
            $body = getJsonBody();
            $tanggal = trim((string)($body['tanggal'] ?? ''));
            $supplierParam = $body['supplier'] ?? '';
            $items = $body['items'] ?? [];
            $extra = $body['extra'] ?? [];

            if ($tanggal === '' || $supplierParam === '' || empty($items)) {
                jsonResponse(['ok' => false, 'error' => 'Informasi data barang masuk tidak lengkap!'], 400);
            }

            $pdo->beginTransaction();

            // Resolve or auto-create supplier
            $supNameOrId = trim((string)$supplierParam);
            $stmtSup = $pdo->prepare('SELECT * FROM supplier WHERE LOWER(nama_supplier) = LOWER(?) OR id_supplier = ? LIMIT 1');
            $stmtSup->execute([$supNameOrId, is_numeric($supNameOrId) ? (int)$supNameOrId : -1]);
            $supplier = $stmtSup->fetch();

            $alamatSup = trim((string)($extra['alamat_supplier'] ?? '-'));
            if (!$supplier) {
                $kodeSup = nextPrefixedCode($pdo, 'supplier', 'kode_supplier', 'SUP', 4);
                $insSup = $pdo->prepare('INSERT INTO supplier (kode_supplier, nama_supplier, alamat, no_telp) VALUES (?, ?, ?, ?)');
                $insSup->execute([$kodeSup, $supNameOrId, $alamatSup !== '' ? $alamatSup : '-', '-']);
                $supplierId = (int)$pdo->lastInsertId();
            } else {
                $supplierId = (int)$supplier['id_supplier'];
                if ($alamatSup !== '' && $alamatSup !== '-' && $supplier['alamat'] !== $alamatSup) {
                    $pdo->prepare('UPDATE supplier SET alamat = ? WHERE id_supplier = ?')->execute([$alamatSup, $supplierId]);
                }
            }

            $noPembelian = nextPrefixedCode($pdo, 'pembelian', 'no_pembelian', 'PBL', 6);
            $metode = trim((string)($extra['metode_pembayaran'] ?? 'Tunai'));
            $status = trim((string)($extra['status_pembayaran'] ?? 'Lunas'));
            $faktur = trim((string)($extra['nomor_faktur_supplier'] ?? '-'));
            $jatuhTempoRaw = trim((string)($extra['jatuh_tempo'] ?? ''));
            $jatuhTempo = ($jatuhTempoRaw !== '' && $jatuhTempoRaw !== '-') ? $jatuhTempoRaw : null;

            // Insert header first with 0 total, update total after details
            $pdo->prepare(
                'INSERT INTO pembelian (no_pembelian, tanggal, id_supplier, total_pembelian, nomor_faktur_supplier, metode_pembayaran, status_pembayaran, jatuh_tempo)
                 VALUES (?, ?, ?, 0, ?, ?, ?, ?)'
            )->execute([$noPembelian, $tanggal, $supplierId, $faktur !== '' ? $faktur : '-', $metode, $status, $jatuhTempo]);

            $totalPembelian = 0.0;
            $insDet = $pdo->prepare(
                'INSERT INTO detail_pembelian (no_pembelian, id_inventori, qty, satuan, harga_beli, subtotal)
                 VALUES (?, ?, ?, ?, ?, ?)'
            );

            foreach ($items as $it) {
                $qty = (int)($it['qty'] ?? 0);
                $buy = (float)($it['harga_beli'] ?? 0);
                $sell = (float)($it['harga_jual'] ?? 0);
                if ($qty <= 0 || $buy < 0 || $sell < 0) {
                    $pdo->rollBack();
                    jsonResponse(['ok' => false, 'error' => 'Jumlah masuk dan harga beli/jual harus bernilai positif!'], 400);
                }

                $idInv = !empty($it['id_inventori']) ? (int)$it['id_inventori'] : 0;
                if ($idInv <= 0) {
                    $namaBrg = trim((string)($it['nama_barang'] ?? ''));
                    $chkB = $pdo->prepare('SELECT id_inventori FROM barang WHERE LOWER(nama_barang) = LOWER(?) LIMIT 1');
                    $chkB->execute([$namaBrg]);
                    $foundB = $chkB->fetch();
                    if ($foundB) {
                        $idInv = (int)$foundB['id_inventori'];
                    } else {
                        $kodeBrg = nextPrefixedCode($pdo, 'barang', 'kode_barang', 'BRG', 4);
                        $satuanBrg = trim((string)($it['satuan'] ?? 'Pcs')) ?: 'Pcs';
                        $pdo->prepare(
                            'INSERT INTO barang (kode_barang, nama_barang, kategori, satuan, satuan_eceran, nilai_konversi, harga_beli, harga_jual, stok, stok_utuh, stok_eceran, stok_minimum, lead_time, safety_stock)
                             VALUES (?, ?, ?, ?, NULL, 1, ?, ?, 0, 0, 0, 5, 3, 5)'
                        )->execute([$kodeBrg, $namaBrg, 'Lainnya', $satuanBrg, $buy, $sell]);
                        $idInv = (int)$pdo->lastInsertId();
                    }
                }

                $stmtB = $pdo->prepare('SELECT * FROM barang WHERE id_inventori = ? FOR UPDATE');
                $stmtB->execute([$idInv]);
                $bRow = $stmtB->fetch();
                if (!$bRow) {
                    $pdo->rollBack();
                    jsonResponse(['ok' => false, 'error' => 'Barang tidak ditemukan!'], 404);
                }

                $satuanItem = trim((string)($it['satuan'] ?? $bRow['satuan']));
                $subtotal = $qty * $buy;
                $totalPembelian += $subtotal;

                $insDet->execute([$noPembelian, $idInv, $qty, $satuanItem, $buy, $subtotal]);

                $isEceran = !empty($bRow['satuan_eceran']) && $satuanItem === $bRow['satuan_eceran'];
                if ($isEceran) {
                    $newEceran = (int)$bRow['stok_eceran'] + $qty;
                    $pdo->prepare('UPDATE barang SET stok_eceran = ? WHERE id_inventori = ?')->execute([$newEceran, $idInv]);
                } else {
                    $curUtuh = isset($bRow['stok_utuh']) ? (int)$bRow['stok_utuh'] : (int)$bRow['stok'];
                    $newUtuh = $curUtuh + $qty;
                    $newSell = $sell > 0 ? $sell : (float)$bRow['harga_jual'];
                    $newSatuan = ($satuanItem !== '' && $satuanItem !== '-') ? $satuanItem : $bRow['satuan'];
                    $pdo->prepare('UPDATE barang SET stok = ?, stok_utuh = ?, harga_beli = ?, harga_jual = ?, satuan = ? WHERE id_inventori = ?')
                        ->execute([$newUtuh, $newUtuh, $buy, $newSell, $newSatuan, $idInv]);
                }
            }

            $pdo->prepare('UPDATE pembelian SET total_pembelian = ? WHERE no_pembelian = ?')
                ->execute([$totalPembelian, $noPembelian]);

            $pdo->commit();
            jsonResponse(['ok' => true, 'no_pembelian' => $noPembelian, 'tables' => fetchAllTables($pdo)]);
            break;

        case 'add_penjualan':
            $body = getJsonBody();
            $tx = $body['transaction'] ?? [];
            $items = $body['items'] ?? [];
            $tanggal = trim((string)($tx['tanggal'] ?? ''));
            $pelParam = $tx['id_pelanggan'] ?? '';

            if ($tanggal === '' || $pelParam === '' || empty($items)) {
                jsonResponse(['ok' => false, 'error' => 'Informasi transaksi penjualan tidak lengkap!'], 400);
            }

            $pdo->beginTransaction();

            // Resolve or auto-create pelanggan
            $pelStr = trim((string)$pelParam);
            $stmtPel = $pdo->prepare('SELECT * FROM pelanggan WHERE LOWER(nama_pelanggan) = LOWER(?) OR id_pelanggan = ? LIMIT 1');
            $stmtPel->execute([$pelStr, is_numeric($pelStr) ? (int)$pelStr : -1]);
            $pelRow = $stmtPel->fetch();

            $alamatPel = trim((string)($tx['alamat_pelanggan'] ?? '-'));
            if (!$pelRow) {
                $isToko = (bool)preg_match('/^tb[\/\s-]?/i', $pelStr);
                $prefix = $isToko ? 'TB' : 'UM';
                $jenis = $isToko ? 'Retail' : 'Umum';
                $kodePel = nextPrefixedCode($pdo, 'pelanggan', 'kode_pelanggan', $prefix, 4);
                $pdo->prepare('INSERT INTO pelanggan (kode_pelanggan, nama_pelanggan, jenis_pelanggan, alamat, no_telp) VALUES (?, ?, ?, ?, ?)')
                    ->execute([$kodePel, $pelStr, $jenis, $alamatPel !== '' ? $alamatPel : '-', '-']);
                $pelangganId = (int)$pdo->lastInsertId();
            } else {
                $pelangganId = (int)$pelRow['id_pelanggan'];
                if ($alamatPel !== '' && $alamatPel !== '-' && $pelRow['alamat'] !== $alamatPel) {
                    $pdo->prepare('UPDATE pelanggan SET alamat = ? WHERE id_pelanggan = ?')->execute([$alamatPel, $pelangganId]);
                }
            }

            // Validate stock first
            $barangRows = [];
            $isAnyDipakai = (($tx['jenis_transaksi'] ?? '') === 'DIPAKAI_SENDIRI');
            foreach ($items as $it) {
                $idInv = (int)($it['id_inventori'] ?? 0);
                $qty = (int)($it['qty'] ?? 0);
                if ($qty <= 0) {
                    $pdo->rollBack();
                    jsonResponse(['ok' => false, 'error' => 'Jumlah barang harus lebih dari 0!'], 400);
                }

                $stmtB = $pdo->prepare('SELECT * FROM barang WHERE id_inventori = ? FOR UPDATE');
                $stmtB->execute([$idInv]);
                $bRow = $stmtB->fetch();
                if (!$bRow) {
                    $pdo->rollBack();
                    jsonResponse(['ok' => false, 'error' => 'Barang tidak ditemukan!'], 404);
                }
                $barangRows[$idInv] = $bRow;

                $isDipakai = !empty($it['is_dipakai_sendiri']) || (($tx['jenis_transaksi'] ?? '') === 'DIPAKAI_SENDIRI');
                if ($isDipakai) {
                    $isAnyDipakai = true;
                    $ketNote = trim((string)($it['keterangan'] ?? ($tx['keterangan'] ?? '')));
                    if ($ketNote === '') {
                        $pdo->rollBack();
                        jsonResponse(['ok' => false, 'error' => 'Keterangan / alasan penggunaan wajib diisi untuk barang yang dipakai sendiri!'], 400);
                    }
                }

                $satuanIt = (string)($it['satuan'] ?? $bRow['satuan']);
                $isEceran = !empty($bRow['satuan_eceran']) && $satuanIt === $bRow['satuan_eceran'];
                if ($isEceran) {
                    $avail = (int)$bRow['stok_eceran'];
                    if ($avail < $qty) {
                        $pdo->rollBack();
                        $labelAct = $isDipakai ? 'pemakaian' : 'penjualan';
                        jsonResponse([
                            'ok' => false,
                            'error' => "Stok eceran '{$bRow['nama_barang']}' ({$avail} {$bRow['satuan_eceran']}) tidak mencukupi untuk {$labelAct} sebanyak {$qty} {$bRow['satuan_eceran']}! Lakukan pemecahan satuan utuh terlebih dahulu jika stok eceran kurang.",
                        ], 400);
                    }
                } else {
                    $avail = isset($bRow['stok_utuh']) ? (int)$bRow['stok_utuh'] : (int)$bRow['stok'];
                    if ($avail < $qty) {
                        $pdo->rollBack();
                        $labelAct = $isDipakai ? 'pemakaian' : 'penjualan';
                        jsonResponse([
                            'ok' => false,
                            'error' => "Stok utuh '{$bRow['nama_barang']}' ({$avail} {$bRow['satuan']}) tidak mencukupi untuk {$labelAct} sebanyak {$qty} {$bRow['satuan']}!",
                        ], 400);
                    }
                }
            }

            $noPenjualan = nextPrefixedCode($pdo, 'penjualan', 'no_penjualan', 'PJL', 6);
            $jenisFinal = $isAnyDipakai ? 'DIPAKAI_SENDIRI' : 'PENJUALAN';
            $metodeFinal = $isAnyDipakai ? 'Tunai' : trim((string)($tx['metode_pembayaran'] ?? 'Tunai'));
            $statusFinal = $isAnyDipakai ? 'Lunas' : trim((string)($tx['status_pembayaran'] ?? 'Lunas'));
            $jtRaw = trim((string)($tx['jatuh_tempo'] ?? ''));
            $jatuhTempoFinal = (!$isAnyDipakai && $jtRaw !== '' && $jtRaw !== '-') ? $jtRaw : null;

            $itemKets = array_filter(array_map(static fn($i) => trim((string)($i['keterangan'] ?? '')), $items));
            $ketHeader = trim((string)($tx['keterangan'] ?? ''));
            if ($ketHeader === '') {
                $ketHeader = !empty($itemKets) ? implode('; ', $itemKets) : '-';
            }

            $pdo->prepare(
                'INSERT INTO penjualan (no_penjualan, tanggal, id_pelanggan, jenis_transaksi, metode_pembayaran, status_pembayaran, jatuh_tempo, total_penjualan, keterangan)
                 VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)'
            )->execute([$noPenjualan, $tanggal, $pelangganId, $jenisFinal, $metodeFinal, $statusFinal, $jatuhTempoFinal, $ketHeader]);

            $totalPenjualan = 0.0;
            $insDet = $pdo->prepare(
                'INSERT INTO detail_penjualan (no_penjualan, id_inventori, qty, satuan, harga_jual, subtotal, is_dipakai_sendiri, diskon_percent, keterangan)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );

            foreach ($items as $it) {
                $idInv = (int)$it['id_inventori'];
                $qty = (int)$it['qty'];
                $sell = (float)($it['harga_jual'] ?? 0);
                $isDipakaiItem = !empty($it['is_dipakai_sendiri']) || (($tx['jenis_transaksi'] ?? '') === 'DIPAKAI_SENDIRI');
                $subtotal = $isDipakaiItem ? 0.0 : ($qty * $sell);
                $totalPenjualan += $subtotal;

                $bRow = $barangRows[$idInv];
                $satuanIt = (string)($it['satuan'] ?? $bRow['satuan']);
                $ketIt = trim((string)($it['keterangan'] ?? ($tx['keterangan'] ?? '-')));
                if ($ketIt === '') {
                    $ketIt = '-';
                }

                $insDet->execute([
                    $noPenjualan,
                    $idInv,
                    $qty,
                    $satuanIt,
                    $sell,
                    $subtotal,
                    $isDipakaiItem ? 1 : 0,
                    $isDipakaiItem ? 100.0 : 0.0,
                    $ketIt,
                ]);

                $isEceran = !empty($bRow['satuan_eceran']) && $satuanIt === $bRow['satuan_eceran'];
                if ($isEceran) {
                    $newEceran = (int)$bRow['stok_eceran'] - $qty;
                    $barangRows[$idInv]['stok_eceran'] = $newEceran;
                    $pdo->prepare('UPDATE barang SET stok_eceran = ? WHERE id_inventori = ?')->execute([$newEceran, $idInv]);
                } else {
                    $curUtuh = isset($bRow['stok_utuh']) ? (int)$bRow['stok_utuh'] : (int)$bRow['stok'];
                    $newUtuh = $curUtuh - $qty;
                    $barangRows[$idInv]['stok_utuh'] = $newUtuh;
                    $barangRows[$idInv]['stok'] = $newUtuh;
                    $pdo->prepare('UPDATE barang SET stok = ?, stok_utuh = ? WHERE id_inventori = ?')->execute([$newUtuh, $newUtuh, $idInv]);
                }
            }

            $pdo->prepare('UPDATE penjualan SET total_penjualan = ? WHERE no_penjualan = ?')
                ->execute([$totalPenjualan, $noPenjualan]);

            $pdo->commit();
            jsonResponse(['ok' => true, 'no_penjualan' => $noPenjualan, 'tables' => fetchAllTables($pdo)]);
            break;

        case 'add_pembayaran_hutang':
            $body = getJsonBody();
            $noPembelian = trim((string)($body['no_pembelian'] ?? ''));
            $nominal = (float)($body['jumlah_pembayaran'] ?? 0);
            $tglBayar = trim((string)($body['tanggal_pembayaran'] ?? date('Y-m-d')));
            $metode = trim((string)($body['metode_pembayaran'] ?? 'Tunai'));
            $ket = trim((string)($body['keterangan'] ?? ''));

            if ($noPembelian === '') {
                jsonResponse(['ok' => false, 'error' => 'Nomor pembelian wajib diisi!'], 400);
            }
            if ($nominal <= 0) {
                jsonResponse(['ok' => false, 'error' => 'Jumlah pembayaran harus lebih dari 0!'], 400);
            }

            $pdo->beginTransaction();
            $stmtP = $pdo->prepare('SELECT total_pembelian FROM pembelian WHERE no_pembelian = ? FOR UPDATE');
            $stmtP->execute([$noPembelian]);
            $pRow = $stmtP->fetch();
            if (!$pRow) {
                $pdo->rollBack();
                jsonResponse(['ok' => false, 'error' => 'Nota pembelian tidak ditemukan!'], 404);
            }

            $stmtPaid = $pdo->prepare('SELECT COALESCE(SUM(jumlah_pembayaran), 0) FROM pembayaran_pembelian WHERE no_pembelian = ?');
            $stmtPaid->execute([$noPembelian]);
            $dibayar = (float)$stmtPaid->fetchColumn();
            $sisa = max(0.0, (float)$pRow['total_pembelian'] - $dibayar);

            if ($sisa <= 0) {
                $pdo->rollBack();
                jsonResponse(['ok' => false, 'error' => 'Hutang untuk nota ini sudah LUNAS!'], 400);
            }
            if ($nominal > $sisa) {
                $pdo->rollBack();
                $sisaFmt = number_format($sisa, 0, ',', '.');
                jsonResponse(['ok' => false, 'error' => "Nominal pembayaran tidak boleh melebihi sisa hutang (Rp {$sisaFmt})!"], 400);
            }

            $insPay = $pdo->prepare(
                'INSERT INTO pembayaran_pembelian (no_pembelian, tanggal_pembayaran, jumlah_pembayaran, metode_pembayaran, keterangan)
                 VALUES (?, ?, ?, ?, ?)'
            );
            $insPay->execute([$noPembelian, $tglBayar, $nominal, $metode, $ket]);
            $payId = (int)$pdo->lastInsertId();

            $sisaAfter = max(0.0, $sisa - $nominal);
            $statusAfter = $sisaAfter <= 0 ? 'Lunas' : 'Belum Lunas';
            $pdo->prepare('UPDATE pembelian SET status_pembayaran = ? WHERE no_pembelian = ?')->execute([$statusAfter, $noPembelian]);

            $pdo->commit();
            jsonResponse([
                'ok' => true,
                'record' => [
                    'id_pembayaran' => $payId,
                    'no_pembelian' => $noPembelian,
                    'tanggal_pembayaran' => $tglBayar,
                    'jumlah_pembayaran' => $nominal,
                    'metode_pembayaran' => $metode,
                    'keterangan' => $ket,
                ],
                'tables' => fetchAllTables($pdo),
            ]);
            break;

        case 'add_pembayaran_piutang':
            $body = getJsonBody();
            $noPenjualan = trim((string)($body['no_penjualan'] ?? ''));
            $nominal = (float)($body['jumlah_pembayaran'] ?? 0);
            $tglBayar = trim((string)($body['tanggal_pembayaran'] ?? date('Y-m-d')));
            $metode = trim((string)($body['metode_pembayaran'] ?? 'Tunai'));
            $ket = trim((string)($body['keterangan'] ?? ''));

            if ($noPenjualan === '') {
                jsonResponse(['ok' => false, 'error' => 'Nomor penjualan wajib diisi!'], 400);
            }
            if ($nominal <= 0) {
                jsonResponse(['ok' => false, 'error' => 'Jumlah pembayaran harus lebih dari 0!'], 400);
            }

            $pdo->beginTransaction();
            $stmtP = $pdo->prepare('SELECT total_penjualan FROM penjualan WHERE no_penjualan = ? FOR UPDATE');
            $stmtP->execute([$noPenjualan]);
            $pRow = $stmtP->fetch();
            if (!$pRow) {
                $pdo->rollBack();
                jsonResponse(['ok' => false, 'error' => 'Nota penjualan tidak ditemukan!'], 404);
            }

            $stmtPaid = $pdo->prepare('SELECT COALESCE(SUM(jumlah_pembayaran), 0) FROM pembayaran_penjualan WHERE no_penjualan = ?');
            $stmtPaid->execute([$noPenjualan]);
            $dibayar = (float)$stmtPaid->fetchColumn();
            $sisa = max(0.0, (float)$pRow['total_penjualan'] - $dibayar);

            if ($sisa <= 0) {
                $pdo->rollBack();
                jsonResponse(['ok' => false, 'error' => 'Piutang untuk nota ini sudah LUNAS!'], 400);
            }
            if ($nominal > $sisa) {
                $pdo->rollBack();
                $sisaFmt = number_format($sisa, 0, ',', '.');
                jsonResponse(['ok' => false, 'error' => "Nominal pembayaran tidak boleh melebihi sisa piutang (Rp {$sisaFmt})!"], 400);
            }

            $insPay = $pdo->prepare(
                'INSERT INTO pembayaran_penjualan (no_penjualan, tanggal_pembayaran, jumlah_pembayaran, metode_pembayaran, keterangan)
                 VALUES (?, ?, ?, ?, ?)'
            );
            $insPay->execute([$noPenjualan, $tglBayar, $nominal, $metode, $ket]);
            $payId = (int)$pdo->lastInsertId();

            $sisaAfter = max(0.0, $sisa - $nominal);
            $statusAfter = $sisaAfter <= 0 ? 'Lunas' : 'Belum Lunas';
            $pdo->prepare('UPDATE penjualan SET status_pembayaran = ? WHERE no_penjualan = ?')->execute([$statusAfter, $noPenjualan]);

            $pdo->commit();
            jsonResponse([
                'ok' => true,
                'record' => [
                    'id_pembayaran' => $payId,
                    'no_penjualan' => $noPenjualan,
                    'tanggal_pembayaran' => $tglBayar,
                    'jumlah_pembayaran' => $nominal,
                    'metode_pembayaran' => $metode,
                    'keterangan' => $ket,
                ],
                'tables' => fetchAllTables($pdo),
            ]);
            break;

        default:
            jsonResponse(['ok' => false, 'error' => 'Action API tidak dikenali: ' . $action], 400);
    }
} catch (PDOException $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    jsonResponse([
        'ok' => false,
        'error' => 'Koneksi atau query MySQL gagal: ' . $e->getMessage(),
    ], 500);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    jsonResponse([
        'ok' => false,
        'error' => $e->getMessage(),
    ], 500);
}

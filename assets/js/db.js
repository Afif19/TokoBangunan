/**
 * LOCAL STORAGE DATABASE ENGINE & HELPER (db.js)
 * 
 * Simulator database (DBMS) di browser menggunakan localStorage untuk SI Toko Bangunan.
 * Menyimpan data dalam skema relasional Header-Detail dan mendukung auto-generate kode.
 * Dilengkapi komentar penjelasan dalam Bahasa Indonesia.
 */

const DB = {
    _useApi: false,
    _cache: null,
    _apiError: null,

    _getApiUrl: function (action) {
        const rootPath = (typeof window !== 'undefined' && window.location && window.location.pathname.includes('/auth/')) ? '../' : '';
        return `${rootPath}API/db.php?action=${encodeURIComponent(action)}`;
    },

    _requestApi: function (action, method = 'GET', payload = null) {
        if (typeof XMLHttpRequest === 'undefined') return null;
        const xhr = new XMLHttpRequest();
        xhr.open(method, this._getApiUrl(action), false);
        if (method !== 'GET') {
            xhr.setRequestHeader('Content-Type', 'application/json');
        }
        try {
            xhr.send(payload !== null ? JSON.stringify(payload) : null);
        } catch (err) {
            return { ok: false, networkError: true, error: err.message };
        }

        const text = (xhr.responseText || '').trim();
        if (!text || text.startsWith('<')) {
            return { ok: false, notPhpRuntime: true, error: 'Server PHP tidak aktif.' };
        }
        try {
            const parsed = JSON.parse(text);
            return parsed;
        } catch (err) {
            return { ok: false, notPhpRuntime: true, error: 'Respon API bukan JSON valid.' };
        }
    },

    _syncFromApiResponse: function (res) {
        if (!res || !res.ok) {
            throw new Error((res && res.error) ? res.error : 'Terjadi kesalahan saat berkomunikasi dengan database MySQL.');
        }
        if (res.tables) {
            this._cache = res.tables;
        }
        return res;
    },
    
    /**
     * FUNGSI: buildDummySeedData()
     * Deskripsi: Membangun dataset dummy realistis (master barang Semen & Pralon berbagai ukuran,
     *            pembelian/barang masuk bulanan Rp 5jt-100jt, serta penjualan/barang keluar >= Rp 1-2jt/hari).
     */
    buildDummySeedData: function () {
        const formatDateYMD = (dateObj) => dateObj.toISOString().split('T')[0];
        const today = new Date();
        const todayStr = formatDateYMD(today);

        const makeMonthDate = (monthOffset, preferredDay) => {
            const target = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + monthOffset, 1));
            const maxDayInMonth = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
            let day = Math.min(preferredDay, maxDayInMonth);
            if (monthOffset === 0) {
                day = Math.min(day, today.getUTCDate());
            }
            target.setUTCDate(Math.max(1, day));
            return formatDateYMD(target);
        };

        const addDaysStr = (baseDate, offsetDays) => {
            const d = new Date(Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth(), baseDate.getUTCDate() + offsetDays));
            return formatDateYMD(d);
        };

        const barang = [
            { id_inventori: 1, kode_barang: 'BRG0001', nama_barang: 'Semen Tiga Roda 50kg', kategori: 'Semen', satuan: 'Sak', satuan_eceran: 'Kg', nilai_konversi: 50, harga_beli: 65000, harga_jual: 72000, stok: 140, stok_utuh: 140, stok_eceran: 100, stok_minimum: 20, lead_time: 3, safety_stock: 15 },
            { id_inventori: 2, kode_barang: 'BRG0002', nama_barang: 'Semen Gresik 50kg', kategori: 'Semen', satuan: 'Sak', satuan_eceran: 'Kg', nilai_konversi: 50, harga_beli: 62000, harga_jual: 68000, stok: 110, stok_utuh: 110, stok_eceran: 50, stok_minimum: 20, lead_time: 3, safety_stock: 15 },
            { id_inventori: 3, kode_barang: 'BRG0003', nama_barang: 'Semen Padang 40kg', kategori: 'Semen', satuan: 'Sak', satuan_eceran: 'Kg', nilai_konversi: 40, harga_beli: 52000, harga_jual: 58000, stok: 85, stok_utuh: 85, stok_eceran: 0, stok_minimum: 15, lead_time: 3, safety_stock: 10 },
            { id_inventori: 4, kode_barang: 'BRG0004', nama_barang: 'Semen Putih Tiga Roda 40kg', kategori: 'Semen', satuan: 'Sak', satuan_eceran: 'Kg', nilai_konversi: 40, harga_beli: 95000, harga_jual: 108000, stok: 45, stok_utuh: 45, stok_eceran: 0, stok_minimum: 10, lead_time: 3, safety_stock: 8 },
            { id_inventori: 5, kode_barang: 'BRG0005', nama_barang: 'Pipa PVC Wavin 1/2"', kategori: 'Pipa & Fitting', satuan: 'Batang', satuan_eceran: 'Meter', nilai_konversi: 4, harga_beli: 18000, harga_jual: 23000, stok: 120, stok_utuh: 120, stok_eceran: 16, stok_minimum: 15, lead_time: 3, safety_stock: 10 },
            { id_inventori: 6, kode_barang: 'BRG0006', nama_barang: 'Pipa PVC Wavin 3/4"', kategori: 'Pipa & Fitting', satuan: 'Batang', satuan_eceran: 'Meter', nilai_konversi: 4, harga_beli: 26000, harga_jual: 32000, stok: 95, stok_utuh: 95, stok_eceran: 0, stok_minimum: 15, lead_time: 3, safety_stock: 10 },
            { id_inventori: 7, kode_barang: 'BRG0007', nama_barang: 'Pipa PVC Wavin 1"', kategori: 'Pipa & Fitting', satuan: 'Batang', satuan_eceran: 'Meter', nilai_konversi: 4, harga_beli: 36000, harga_jual: 44000, stok: 11, stok_utuh: 11, stok_eceran: 0, stok_minimum: 12, lead_time: 3, safety_stock: 10 },
            { id_inventori: 8, kode_barang: 'BRG0008', nama_barang: 'Pipa PVC Rucika 2"', kategori: 'Pipa & Fitting', satuan: 'Batang', satuan_eceran: 'Meter', nilai_konversi: 4, harga_beli: 68000, harga_jual: 80000, stok: 0, stok_utuh: 0, stok_eceran: 0, stok_minimum: 10, lead_time: 3, safety_stock: 6 },
            { id_inventori: 9, kode_barang: 'BRG0009', nama_barang: 'Pipa PVC Rucika 3"', kategori: 'Pipa & Fitting', satuan: 'Batang', satuan_eceran: 'Meter', nilai_konversi: 4, harga_beli: 115000, harga_jual: 135000, stok: 60, stok_utuh: 60, stok_eceran: 0, stok_minimum: 10, lead_time: 3, safety_stock: 8 },
            { id_inventori: 10, kode_barang: 'BRG0010', nama_barang: 'Pipa PVC Rucika 4"', kategori: 'Pipa & Fitting', satuan: 'Batang', satuan_eceran: 'Meter', nilai_konversi: 4, harga_beli: 175000, harga_jual: 205000, stok: 55, stok_utuh: 55, stok_eceran: 0, stok_minimum: 10, lead_time: 3, safety_stock: 8 },
            { id_inventori: 11, kode_barang: 'BRG0011', nama_barang: 'Besi Beton 10mm', kategori: 'Besi & Baja', satuan: 'Batang', satuan_eceran: null, nilai_konversi: 1, harga_beli: 55000, harga_jual: 64000, stok: 90, stok_utuh: 90, stok_eceran: 0, stok_minimum: 15, lead_time: 3, safety_stock: 15 },
            { id_inventori: 12, kode_barang: 'BRG0012', nama_barang: 'Besi Beton 12mm', kategori: 'Besi & Baja', satuan: 'Batang', satuan_eceran: null, nilai_konversi: 1, harga_beli: 82000, harga_jual: 95000, stok: 9, stok_utuh: 9, stok_eceran: 0, stok_minimum: 12, lead_time: 3, safety_stock: 8 },
            { id_inventori: 13, kode_barang: 'BRG0013', nama_barang: 'Cat Tembok Dulux 5kg', kategori: 'Cat & Perlengkapan', satuan: 'Pail', satuan_eceran: null, nilai_konversi: 1, harga_beli: 145000, harga_jual: 165000, stok: 4, stok_utuh: 4, stok_eceran: 0, stok_minimum: 5, lead_time: 2, safety_stock: 5 },
            { id_inventori: 14, kode_barang: 'BRG0014', nama_barang: 'Kayu Kaso 4x6', kategori: 'Kayu', satuan: 'Batang', satuan_eceran: null, nilai_konversi: 1, harga_beli: 12000, harga_jual: 16000, stok: 0, stok_utuh: 0, stok_eceran: 0, stok_minimum: 5, lead_time: 4, safety_stock: 5 },
            { id_inventori: 15, kode_barang: 'BRG0015', nama_barang: 'Kabel NYM 2x1.5mm (50m)', kategori: 'Kelistrikan', satuan: 'Roll', satuan_eceran: 'Meter', nilai_konversi: 50, harga_beli: 285000, harga_jual: 325000, stok: 25, stok_utuh: 25, stok_eceran: 0, stok_minimum: 5, lead_time: 3, safety_stock: 4 },
            { id_inventori: 16, kode_barang: 'BRG0016', nama_barang: 'Paku Kayu 5cm', kategori: 'Paku & Baut', satuan: 'Dus', satuan_eceran: 'Kg', nilai_konversi: 20, harga_beli: 260000, harga_jual: 300000, stok: 18, stok_utuh: 18, stok_eceran: 0, stok_minimum: 4, lead_time: 2, safety_stock: 4 }
        ];

        const barangMap = {};
        barang.forEach(b => { barangMap[b.id_inventori] = b; });

        const suppliers = [
            { id_supplier: 1, kode_supplier: 'SUP0001', nama_supplier: 'PT Semen Indonesia', alamat: 'Gresik, Jawa Timur', no_telp: '081122334455' },
            { id_supplier: 2, kode_supplier: 'SUP0002', nama_supplier: 'PT Indocement Tunggal Prakarsa', alamat: 'Citeureup, Bogor', no_telp: '081298765432' },
            { id_supplier: 3, kode_supplier: 'SUP0003', nama_supplier: 'PT Wahana Duta Jaya Rucika', alamat: 'Bekasi, Jawa Barat', no_telp: '081345678901' },
            { id_supplier: 4, kode_supplier: 'SUP0004', nama_supplier: 'Krakatau Steel', alamat: 'Cilegon, Banten', no_telp: '081234567890' },
            { id_supplier: 5, kode_supplier: 'SUP0005', nama_supplier: 'Dulux Paint Utama', alamat: 'Jakarta Barat', no_telp: '081399887766' }
        ];

        const pelanggan = [
            { id_pelanggan: 1, kode_pelanggan: 'UM0001', nama_pelanggan: 'Umum / Walk-in', jenis_pelanggan: 'Umum', alamat: 'Toko Fisik', no_telp: '-' },
            { id_pelanggan: 2, kode_pelanggan: 'TB0001', nama_pelanggan: 'TB Karya Mandiri', jenis_pelanggan: 'Retail', alamat: 'Jl. Merdeka No. 10', no_telp: '085611223344' },
            { id_pelanggan: 3, kode_pelanggan: 'TB0002', nama_pelanggan: 'TB Budi Hartono', jenis_pelanggan: 'Retail', alamat: 'Perum Sentosa Indah C-5', no_telp: '087812345678' },
            { id_pelanggan: 4, kode_pelanggan: 'TB0003', nama_pelanggan: 'CV Bangun Sejahtera', jenis_pelanggan: 'Retail', alamat: 'Jl. Ahmad Yani No. 45', no_telp: '081567891234' },
            { id_pelanggan: 5, kode_pelanggan: 'TB0004', nama_pelanggan: 'Proyek Griya Asri', jenis_pelanggan: 'Retail', alamat: 'Kawasan Industri Blok B2', no_telp: '081789012345' }
        ];

        // Pembelian (Barang Masuk): per bulan minimal Rp 5 juta dan maksimal Rp 100 juta
        // Khususnya pengadaan besar Semen & Pralon berbagai ukuran
        const purchaseTemplates = [
            // Bulan -3 (~Rp 16.665.000)
            { tanggal: makeMonthDate(-3, 5), id_supplier: 1, faktur: 'INV/SMI/0901', metode: 'Tunai', status: 'Lunas', tempo: '-', items: [{ id: 2, qty: 100 }, { id: 3, qty: 50 }] },
            { tanggal: makeMonthDate(-3, 18), id_supplier: 3, faktur: 'INV/RJK/0902', metode: 'Transfer', status: 'Lunas', tempo: '-', items: [{ id: 5, qty: 80 }, { id: 6, qty: 60 }, { id: 7, qty: 40 }, { id: 8, qty: 25 }, { id: 9, qty: 15 }] },
            // Bulan -2 (~Rp 52.830.000)
            { tanggal: makeMonthDate(-2, 4), id_supplier: 2, faktur: 'INV/IND/1001', metode: 'Transfer', status: 'Lunas', tempo: '-', items: [{ id: 1, qty: 250 }, { id: 4, qty: 60 }] },
            { tanggal: makeMonthDate(-2, 15), id_supplier: 3, faktur: 'INV/RJK/1002', metode: 'Transfer', status: 'Lunas', tempo: '-', items: [{ id: 5, qty: 150 }, { id: 6, qty: 120 }, { id: 7, qty: 80 }, { id: 8, qty: 60 }, { id: 9, qty: 40 }, { id: 10, qty: 30 }] },
            { tanggal: makeMonthDate(-2, 24), id_supplier: 4, faktur: 'INV/KKS/1003', metode: 'Tunai', status: 'Lunas', tempo: '-', items: [{ id: 11, qty: 150 }] },
            // Bulan -1 (~Rp 91.290.000 - pengadaan besar Semen & Pralon semua ukuran <= 100jt)
            { tanggal: makeMonthDate(-1, 3), id_supplier: 2, faktur: 'INV/IND/1101', metode: 'Transfer', status: 'Lunas', tempo: '-', items: [{ id: 1, qty: 400 }, { id: 4, qty: 100 }] },
            { tanggal: makeMonthDate(-1, 12), id_supplier: 1, faktur: 'INV/SMI/1102', metode: 'Transfer', status: 'Lunas', tempo: '-', items: [{ id: 2, qty: 300 }, { id: 3, qty: 150 }] },
            { tanggal: makeMonthDate(-1, 21), id_supplier: 3, faktur: 'INV/RJK/1103', metode: 'Transfer', status: 'Lunas', tempo: '-', items: [{ id: 5, qty: 200 }, { id: 6, qty: 150 }, { id: 7, qty: 100 }, { id: 8, qty: 80 }, { id: 9, qty: 60 }, { id: 10, qty: 34 }] },
            // Bulan berjalan (~Rp 26.200.000)
            { tanggal: makeMonthDate(0, 1), id_supplier: 1, faktur: 'INV/SMI/1201', metode: 'Tunai', status: 'Lunas', tempo: '-', items: [{ id: 2, qty: 150 }, { id: 3, qty: 100 }] },
            { tanggal: todayStr, id_supplier: 3, faktur: 'INV/RJK/1202', metode: 'Tempo', status: 'Belum Lunas', tempo: addDaysStr(today, 30), items: [{ id: 5, qty: 80 }, { id: 6, qty: 60 }, { id: 9, qty: 30 }, { id: 10, qty: 30 }] }
        ];

        const pembelian = [];
        const detail_pembelian = [];
        let pblDetailId = 1;

        purchaseTemplates.forEach((tpl, idx) => {
            const no_pembelian = 'PBL' + String(idx + 1).padStart(6, '0');
            let total_pembelian = 0;
            tpl.items.forEach(it => {
                const b = barangMap[it.id];
                const subtotal = it.qty * b.harga_beli;
                total_pembelian += subtotal;
                detail_pembelian.push({
                    id_detail: pblDetailId++,
                    no_pembelian: no_pembelian,
                    id_inventori: b.id_inventori,
                    qty: it.qty,
                    satuan: b.satuan,
                    harga_beli: b.harga_beli,
                    subtotal: subtotal
                });
            });
            pembelian.push({
                no_pembelian: no_pembelian,
                tanggal: tpl.tanggal,
                id_supplier: tpl.id_supplier,
                total_pembelian: total_pembelian,
                nomor_faktur_supplier: tpl.faktur,
                metode_pembayaran: tpl.metode,
                status_pembayaran: tpl.status,
                jatuh_tempo: tpl.tempo
            });
        });

        // Penjualan (Barang Keluar): minimal Rp 1 juta - Rp 2 juta per hari selama 60 hari terakhir hingga hari ini
        const dailyPatterns = [
            {
                morning: { pelanggan: 1, metode: 'Tunai', items: [{ id: 1, qty: 5 }, { id: 5, qty: 6 }, { id: 14, qty: 5 }] },
                afternoon: { pelanggan: 2, metode: 'Transfer', items: [{ id: 2, qty: 6 }, { id: 9, qty: 3 }, { id: 11, qty: 4 }] }
            },
            {
                morning: { pelanggan: 3, metode: 'Tunai', items: [{ id: 3, qty: 7 }, { id: 6, qty: 6 }, { id: 13, qty: 1 }] },
                afternoon: { pelanggan: 4, metode: 'Transfer', items: [{ id: 1, qty: 6 }, { id: 10, qty: 2 }, { id: 8, qty: 3 }] }
            },
            {
                morning: { pelanggan: 1, metode: 'Tunai', items: [{ id: 4, qty: 3 }, { id: 7, qty: 5 }, { id: 16, qty: 1 }] },
                afternoon: { pelanggan: 5, metode: 'Transfer', items: [{ id: 2, qty: 7 }, { id: 9, qty: 2 }, { id: 12, qty: 3 }] }
            },
            {
                morning: { pelanggan: 2, metode: 'Tunai', items: [{ id: 1, qty: 5 }, { id: 5, qty: 8 }, { id: 15, qty: 1 }] },
                afternoon: { pelanggan: 3, metode: 'Transfer', items: [{ id: 3, qty: 8 }, { id: 10, qty: 2 }, { id: 6, qty: 5 }] }
            },
            {
                morning: { pelanggan: 1, metode: 'Tunai', items: [{ id: 2, qty: 6 }, { id: 8, qty: 3 }, { id: 11, qty: 4 }] },
                afternoon: { pelanggan: 4, metode: 'Transfer', items: [{ id: 1, qty: 7 }, { id: 7, qty: 4 }, { id: 13, qty: 1 }] }
            }
        ];

        const penjualan = [];
        const detail_penjualan = [];
        let pjlId = 1;
        let pjlDetailId = 1;
        const TOTAL_DAYS = 60;

        for (let offset = TOTAL_DAYS - 1; offset >= 0; offset--) {
            const tgl = addDaysStr(today, -offset);
            const pattern = dailyPatterns[(TOTAL_DAYS - 1 - offset) % dailyPatterns.length];

            [pattern.morning, pattern.afternoon].forEach((tx, txIdx) => {
                const no_penjualan = 'PJL' + String(pjlId).padStart(6, '0');
                const isTempoSample = (offset === 2 && txIdx === 1) || (offset === 0 && txIdx === 1);
                let total_penjualan = 0;

                tx.items.forEach(it => {
                    const b = barangMap[it.id];
                    const subtotal = it.qty * b.harga_jual;
                    total_penjualan += subtotal;
                    detail_penjualan.push({
                        id_detail: pjlDetailId++,
                        no_penjualan: no_penjualan,
                        id_inventori: b.id_inventori,
                        qty: it.qty,
                        satuan: b.satuan,
                        harga_jual: b.harga_jual,
                        subtotal: subtotal,
                        is_dipakai_sendiri: 0,
                        diskon_percent: 0,
                        keterangan: '-'
                    });
                });

                penjualan.push({
                    id_penjualan: pjlId,
                    no_penjualan: no_penjualan,
                    tanggal: tgl,
                    id_pelanggan: tx.pelanggan,
                    jenis_transaksi: 'PENJUALAN',
                    metode_pembayaran: isTempoSample ? 'Tempo' : tx.metode,
                    status_pembayaran: isTempoSample ? 'Belum Lunas' : 'Lunas',
                    jatuh_tempo: isTempoSample ? addDaysStr(today, 14) : '-',
                    total_penjualan: total_penjualan,
                    keterangan: '-'
                });
                pjlId++;
            });
        }

        const pemecahan_barang = [
            {
                id_pemecahan: 1,
                tanggal: makeMonthDate(0, 1) + ' 09:15:00',
                id_inventori: 1,
                nama_barang: 'Semen Tiga Roda 50kg',
                qty_utuh: 2,
                satuan_utuh: 'Sak',
                qty_eceran: 100,
                satuan_eceran: 'Kg',
                nilai_konversi: 50,
                keterangan: 'Persiapan penjualan semen eceran'
            },
            {
                id_pemecahan: 2,
                tanggal: makeMonthDate(0, 2) + ' 10:30:00',
                id_inventori: 5,
                nama_barang: 'Pipa PVC Wavin 1/2"',
                qty_utuh: 4,
                satuan_utuh: 'Batang',
                qty_eceran: 16,
                satuan_eceran: 'Meter',
                nilai_konversi: 4,
                keterangan: 'Potong eceran per meter'
            }
        ];

        return {
            barang,
            suppliers,
            pelanggan,
            pembelian,
            detail_pembelian,
            penjualan,
            detail_penjualan,
            pemecahan_barang
        };
    },

    /**
     * FUNGSI: init()
     * Deskripsi: Menghubungkan aplikasi ke backend PHP/MySQL jika berjalan di server HTTP(S),
     *            atau menggunakan localStorage sebagai fallback saat dibuka offline (file://).
     */
    init: function () {
        if (typeof window !== 'undefined' && window.location && /^https?:$/i.test(window.location.protocol)) {
            const res = this._requestApi('bootstrap', 'GET');
            if (res && res.ok && res.tables) {
                this._useApi = true;
                this._cache = res.tables;
                this._apiError = null;
                return;
            }
            if (res && !res.notPhpRuntime) {
                // PHP aktif tetapi MySQL / database gagal (mis. belum import databaru.sql atau MySQL mati)
                this._useApi = true;
                this._cache = {
                    kategori: [],
                    barang: [],
                    supplier: [],
                    pelanggan: [],
                    pembelian: [],
                    detail_pembelian: [],
                    penjualan: [],
                    detail_penjualan: [],
                    pembayaran_pembelian: [],
                    pembayaran_penjualan: [],
                    pemecahan_barang: []
                };
                this._apiError = res.error || 'Gagal terhubung ke MySQL.';
                console.error('[DB MySQL]', this._apiError);
                return;
            }
        }

        const CURRENT_VERSION = 'v1.8';
        if (localStorage.getItem('db_version') !== CURRENT_VERSION) {
            localStorage.removeItem('users');
            localStorage.removeItem('kategori');
            localStorage.removeItem('barang');
            localStorage.removeItem('supplier');
            localStorage.removeItem('pelanggan');
            localStorage.removeItem('pembelian');
            localStorage.removeItem('detail_pembelian');
            localStorage.removeItem('penjualan');
            localStorage.removeItem('detail_penjualan');
            localStorage.removeItem('pembayaran_pembelian');
            localStorage.removeItem('pembayaran_penjualan');
            localStorage.removeItem('pemecahan_barang');
            localStorage.setItem('db_version', CURRENT_VERSION);
        }

        const needsSeed = !localStorage.getItem('barang') ||
            !localStorage.getItem('supplier') ||
            !localStorage.getItem('pelanggan') ||
            !localStorage.getItem('pembelian') ||
            !localStorage.getItem('detail_pembelian') ||
            !localStorage.getItem('penjualan') ||
            !localStorage.getItem('detail_penjualan') ||
            !localStorage.getItem('pemecahan_barang');
        const seed = needsSeed ? this.buildDummySeedData() : null;

        // 1. Inisialisasi Tabel Users
        if (!localStorage.getItem('users')) {
            localStorage.setItem('users', JSON.stringify([
                { id_user: 1, username: 'admin', password: 'admin' }
            ]));
        }

        // 2. Inisialisasi Tabel Kategori
        if (!localStorage.getItem('kategori')) {
            localStorage.setItem('kategori', JSON.stringify([
                { id_kategori: 1, nama_kategori: 'Semen' },
                { id_kategori: 2, nama_kategori: 'Besi & Baja' },
                { id_kategori: 3, nama_kategori: 'Cat & Perlengkapan' },
                { id_kategori: 4, nama_kategori: 'Pipa & Fitting' },
                { id_kategori: 5, nama_kategori: 'Kayu' },
                { id_kategori: 6, nama_kategori: 'Kelistrikan' },
                { id_kategori: 7, nama_kategori: 'Paku & Baut' }
            ]));
        }

        // 3. Inisialisasi Tabel Barang (Master Inventori)
        if (!localStorage.getItem('barang')) {
            localStorage.setItem('barang', JSON.stringify(seed.barang));
        }

        // 4. Inisialisasi Tabel Supplier
        if (!localStorage.getItem('supplier')) {
            localStorage.setItem('supplier', JSON.stringify(seed.suppliers));
        }

        // 5. Inisialisasi Tabel Pelanggan
        if (!localStorage.getItem('pelanggan')) {
            localStorage.setItem('pelanggan', JSON.stringify(seed.pelanggan));
        }

        // 6. Inisialisasi Tabel Pembelian (Header Barang Masuk)
        if (!localStorage.getItem('pembelian')) {
            localStorage.setItem('pembelian', JSON.stringify(seed.pembelian));
        }

        // 7. Inisialisasi Tabel Detail Pembelian
        if (!localStorage.getItem('detail_pembelian')) {
            localStorage.setItem('detail_pembelian', JSON.stringify(seed.detail_pembelian));
        }

        // 8. Inisialisasi Tabel Penjualan (Header Nota)
        if (!localStorage.getItem('penjualan')) {
            localStorage.setItem('penjualan', JSON.stringify(seed.penjualan));
        }

        // 9. Inisialisasi Tabel Detail Penjualan
        if (!localStorage.getItem('detail_penjualan')) {
            localStorage.setItem('detail_penjualan', JSON.stringify(seed.detail_penjualan));
        }

        // 10. Inisialisasi Tabel Pembayaran Pembelian (Hutang)
        if (!localStorage.getItem('pembayaran_pembelian')) {
            localStorage.setItem('pembayaran_pembelian', JSON.stringify([]));
        }

        // 11. Inisialisasi Tabel Pembayaran Penjualan (Piutang)
        if (!localStorage.getItem('pembayaran_penjualan')) {
            localStorage.setItem('pembayaran_penjualan', JSON.stringify([]));
        }

        // 12. Inisialisasi Tabel Pemecahan Barang
        if (!localStorage.getItem('pemecahan_barang')) {
            localStorage.setItem('pemecahan_barang', JSON.stringify(seed.pemecahan_barang));
        }
    },

    // Middleware Autentikasi Client-Side
    checkAuth: function (isLoginPage = false) {
        const isLoggedIn = sessionStorage.getItem('login') === 'true' || localStorage.getItem('login') === 'true';
        const rootPath = window.location.pathname.includes('/auth/') ? '../' : '';

        if (!isLoggedIn && !isLoginPage) {
            window.location.href = rootPath + 'auth/login.html';
        } else if (isLoggedIn && isLoginPage) {
            window.location.href = '../dashboard.html';
        }
    },

    login: function (username, password, rememberMe = false) {
        if (this._useApi) {
            if (this._apiError) {
                alert('Koneksi database MySQL bermasalah: ' + this._apiError);
                return false;
            }
            const res = this._requestApi('login', 'POST', { username, password });
            if (res && res.ok) {
                sessionStorage.setItem('login', 'true');
                sessionStorage.setItem('username', res.username || username);
                if (rememberMe) {
                    localStorage.setItem('login', 'true');
                    localStorage.setItem('username', res.username || username);
                }
                return true;
            }
            return false;
        }

        const users = this.getTable('users');
        const user = users.find(u => u.username === username && u.password === password);
        
        if (user) {
            sessionStorage.setItem('login', 'true');
            sessionStorage.setItem('username', user.username);
            if (rememberMe) {
                localStorage.setItem('login', 'true');
                localStorage.setItem('username', user.username);
            }
            return true;
        }
        return false;
    },

    logout: function () {
        if (this._useApi) {
            this._requestApi('logout', 'POST', {});
        }
        sessionStorage.removeItem('login');
        sessionStorage.removeItem('username');
        localStorage.removeItem('login');
        localStorage.removeItem('username');
        const rootPath = window.location.pathname.includes('/auth/') ? '' : 'auth/';
        window.location.href = rootPath + 'login.html';
    },

    resetPassword: function (newPassword) {
        if (this._useApi) {
            this._syncFromApiResponse(this._requestApi('reset_password', 'POST', { new_password: newPassword }));
            return true;
        }
        const users = this.getTable('users');
        const adminIndex = users.findIndex(u => u.username === 'admin');
        if (adminIndex !== -1) {
            users[adminIndex].password = newPassword;
        } else {
            users.push({ id_user: 1, username: 'admin', password: newPassword });
        }
        this.saveTable('users', users);
        return true;
    },

    getTable: function (tableName) {
        if (this._useApi && this._cache) {
            const rows = this._cache[tableName] || [];
            return JSON.parse(JSON.stringify(rows));
        }
        return JSON.parse(localStorage.getItem(tableName) || '[]');
    },

    saveTable: function (tableName, data) {
        if (this._useApi && this._cache) {
            this._cache[tableName] = data;
            return;
        }
        localStorage.setItem(tableName, JSON.stringify(data));
    },

    getNextId: function (table, idField) {
        const data = this.getTable(table);
        if (data.length === 0) return 1;
        const ids = data.map(item => item[idField]);
        return Math.max(...ids) + 1;
    },

    getCategories: function () {
        return this.getTable('kategori').sort((a, b) => a.nama_kategori.localeCompare(b.nama_kategori));
    },

    addCategory: function (name) {
        if (this._useApi) {
            this._syncFromApiResponse(this._requestApi('add_category', 'POST', { name }));
            return true;
        }
        const categories = this.getTable('kategori');
        if (categories.some(c => c.nama_kategori.toLowerCase() === name.toLowerCase())) {
            throw new Error('Nama kategori sudah ada!');
        }
        const nextId = this.getNextId('kategori', 'id_kategori');
        categories.push({ id_kategori: nextId, nama_kategori: name });
        this.saveTable('kategori', categories);
        return true;
    },

    updateCategory: function (id, name) {
        if (this._useApi) {
            this._syncFromApiResponse(this._requestApi('update_category', 'POST', { id, name }));
            return true;
        }
        const categories = this.getTable('kategori');
        const index = categories.findIndex(c => c.id_kategori === parseInt(id));
        if (index === -1) throw new Error('Kategori tidak ditemukan!');
        
        if (categories.some((c, idx) => idx !== index && c.nama_kategori.toLowerCase() === name.toLowerCase())) {
            throw new Error('Nama kategori sudah digunakan!');
        }

        const oldName = categories[index].nama_kategori;
        categories[index].nama_kategori = name;
        this.saveTable('kategori', categories);

        // Cascading update ke tabel barang
        const barangList = this.getTable('barang');
        barangList.forEach(b => {
            if (b.kategori === oldName) {
                b.kategori = name;
            }
        });
        this.saveTable('barang', barangList);

        return true;
    },

    deleteCategory: function (id) {
        if (this._useApi) {
            this._syncFromApiResponse(this._requestApi('delete_category', 'POST', { id }));
            return true;
        }
        const idInt = parseInt(id);
        const categories = this.getTable('kategori');
        const cat = categories.find(c => c.id_kategori === idInt);
        if (!cat) return false;

        const barangList = this.getTable('barang');
        const count = barangList.filter(b => b.kategori === cat.nama_kategori).length;
        if (count > 0) {
            throw new Error(`Kategori tidak dapat dihapus karena masih digunakan oleh ${count} data barang!`);
        }

        const filtered = categories.filter(c => c.id_kategori !== idInt);
        this.saveTable('kategori', filtered);
        return true;
    },

    // ==========================================
    // REVISI DATA BARANG & MULTI-SATUAN
    // ==========================================
    getBarang: function () {
        const barangList = this.getTable('barang');
        
        // Return data dengan mapping kompatibilitas ke halaman dashboard dan laporan lama
        return barangList.map(b => {
            const stokUtuhVal = b.stok_utuh !== undefined ? parseInt(b.stok_utuh) : parseInt(b.stok || 0);
            const stokEceranVal = parseInt(b.stok_eceran || 0);
            const konversiVal = parseInt(b.nilai_konversi) || 1;
            const leadTimeVal = b.lead_time !== undefined ? parseInt(b.lead_time) : 3;
            const safetyStockVal = b.safety_stock !== undefined ? parseInt(b.safety_stock) : (parseInt(b.stok_minimum) || 5);

            return {
                ...b,
                satuan_utuh: b.satuan,
                satuan_eceran: b.satuan_eceran || null,
                nilai_konversi: konversiVal,
                stok_utuh: stokUtuhVal,
                stok_eceran: stokEceranVal,
                stok: stokUtuhVal, // Alias kompatibilitas
                id_barang: b.id_inventori, // Alias id_barang untuk menghindari error visual dashboard
                nama_kategori: b.kategori, // Alias nama_kategori
                lead_time: leadTimeVal,
                safety_stock: safetyStockVal
            };
        }).sort((a, b) => b.id_inventori - a.id_inventori);
    },

    generateKodeBarang: function () {
        const barangList = this.getTable('barang');
        if (barangList.length === 0) return "BRG0001";
        
        const nums = barangList.map(b => {
            const numPart = b.kode_barang.substring(3);
            return parseInt(numPart) || 0;
        });
        const nextNum = Math.max(...nums) + 1;
        return "BRG" + nextNum.toString().padStart(4, "0");
    },

    addBarang: function (item) {
        if (this._useApi) {
            this._syncFromApiResponse(this._requestApi('add_barang', 'POST', { item }));
            return true;
        }
        const barangList = this.getTable('barang');
        const nextId = this.getNextId('barang', 'id_inventori');
        const autoCode = this.generateKodeBarang();
        const config = this.getConfig();

        // Ambil nama kategori ter-resolve jika id_kategori dikirim
        let catName = item.kategori || "";
        if (item.id_kategori) {
            const categories = this.getTable('kategori');
            const c = categories.find(x => x.id_kategori === parseInt(item.id_kategori));
            if (c) catName = c.nama_kategori;
        }

        const stokUtuhVal = item.stok_utuh !== undefined ? parseInt(item.stok_utuh) : (parseInt(item.stok) || 0);
        const stokEceranVal = parseInt(item.stok_eceran) || 0;
        const konversiVal = parseInt(item.nilai_konversi) || 1;
        const userMinStok = item.stok_minimum !== undefined && item.stok_minimum !== '' ? parseInt(item.stok_minimum) : 5;
        // Gunakan lead time & safety stock dari konfigurasi jika tidak diinput khusus
        const leadTimeVal = item.lead_time !== undefined && item.lead_time !== '' ? parseInt(item.lead_time) : (config.lead_time || 3);
        const safetyStockVal = item.safety_stock !== undefined && item.safety_stock !== '' ? parseInt(item.safety_stock) : (config.safety_stock || userMinStok || 5);

        barangList.push({
            id_inventori: nextId,
            kode_barang: autoCode,
            nama_barang: item.nama_barang,
            kategori: catName,
            satuan: item.satuan, // Satuan Utuh
            satuan_eceran: item.satuan_eceran || null,
            nilai_konversi: konversiVal,
            harga_beli: parseFloat(item.harga_beli) || 0,
            harga_jual: parseFloat(item.harga_jual) || 0,
            stok: stokUtuhVal,
            stok_utuh: stokUtuhVal,
            stok_eceran: stokEceranVal,
            stok_minimum: userMinStok,
            lead_time: leadTimeVal,
            safety_stock: safetyStockVal
        });
        
        this.saveTable('barang', barangList);
        return true;
    },

    updateBarang: function (id, item) {
        if (this._useApi) {
            this._syncFromApiResponse(this._requestApi('update_barang', 'POST', { id, item }));
            return true;
        }
        const barangList = this.getTable('barang');
        const index = barangList.findIndex(b => b.id_inventori === parseInt(id));
        if (index === -1) throw new Error('Barang tidak ditemukan!');
        const config = this.getConfig();

        let catName = item.kategori || barangList[index].kategori;
        if (item.id_kategori) {
            const categories = this.getTable('kategori');
            const c = categories.find(x => x.id_kategori === parseInt(item.id_kategori));
            if (c) catName = c.nama_kategori;
        }

        const currentBarang = barangList[index];
        const stokUtuhVal = item.stok_utuh !== undefined ? parseInt(item.stok_utuh) : (item.stok !== undefined ? parseInt(item.stok) : (currentBarang.stok_utuh !== undefined ? currentBarang.stok_utuh : currentBarang.stok));
        const stokEceranVal = item.stok_eceran !== undefined ? parseInt(item.stok_eceran) : (currentBarang.stok_eceran || 0);
        const konversiVal = item.nilai_konversi !== undefined ? parseInt(item.nilai_konversi) : (currentBarang.nilai_konversi || 1);
        const userMinStok = item.stok_minimum !== undefined && item.stok_minimum !== '' ? parseInt(item.stok_minimum) : currentBarang.stok_minimum;
        const leadTimeVal = item.lead_time !== undefined && item.lead_time !== '' ? parseInt(item.lead_time) : (currentBarang.lead_time !== undefined ? parseInt(currentBarang.lead_time) : (config.lead_time || 3));
        const safetyStockVal = item.safety_stock !== undefined && item.safety_stock !== '' ? parseInt(item.safety_stock) : (currentBarang.safety_stock !== undefined ? parseInt(currentBarang.safety_stock) : (config.safety_stock || 5));

        barangList[index] = {
            ...currentBarang,
            nama_barang: item.nama_barang,
            kategori: catName,
            satuan: item.satuan,
            satuan_eceran: item.satuan_eceran !== undefined ? (item.satuan_eceran || null) : currentBarang.satuan_eceran,
            nilai_konversi: konversiVal,
            harga_beli: parseFloat(item.harga_beli),
            harga_jual: parseFloat(item.harga_jual),
            stok: stokUtuhVal,
            stok_utuh: stokUtuhVal,
            stok_eceran: stokEceranVal,
            stok_minimum: userMinStok,
            lead_time: leadTimeVal,
            safety_stock: safetyStockVal
        };
        
        this.saveTable('barang', barangList);
        return true;
    },

    // ==========================================
    // LOGIKA PEMECAHAN SATUAN BARANG
    // ==========================================
    addPemecahanSatuan: function (data) {
        if (this._useApi) {
            this._syncFromApiResponse(this._requestApi('add_pemecahan', 'POST', data));
            return true;
        }
        const { id_inventori, qty_utuh, keterangan } = data;
        const idInt = parseInt(id_inventori);
        const qtyUtuhInt = parseInt(qty_utuh);

        if (!idInt || !qtyUtuhInt || qtyUtuhInt <= 0) {
            throw new Error('Jumlah utuh yang dipecah harus bernilai angka positif (> 0)!');
        }

        const barangList = this.getTable('barang');
        const index = barangList.findIndex(b => b.id_inventori === idInt);
        if (index === -1) throw new Error('Barang tidak ditemukan!');

        const item = barangList[index];
        const satuanUtuh = item.satuan || 'Sak';
        const satuanEceran = item.satuan_eceran;
        const nilaiKonversi = parseInt(item.nilai_konversi) || 0;
        const currentStokUtuh = item.stok_utuh !== undefined ? parseInt(item.stok_utuh) : parseInt(item.stok || 0);
        const currentStokEceran = parseInt(item.stok_eceran || 0);

        if (!satuanEceran || nilaiKonversi <= 0) {
            throw new Error(`Barang '${item.nama_barang}' belum memiliki konfigurasi Satuan Eceran dan Nilai Konversi yang valid!`);
        }

        if (currentStokUtuh < qtyUtuhInt) {
            throw new Error(`Stok utuh (${currentStokUtuh} ${satuanUtuh}) tidak mencukupi untuk dipecah sebanyak ${qtyUtuhInt} ${satuanUtuh}!`);
        }

        const qtyEceranHasil = qtyUtuhInt * nilaiKonversi;
        const newStokUtuh = currentStokUtuh - qtyUtuhInt;
        const newStokEceran = currentStokEceran + qtyEceranHasil;

        // Update stok pada master barang
        barangList[index].stok_utuh = newStokUtuh;
        barangList[index].stok = newStokUtuh; // alias kompatibilitas
        barangList[index].stok_eceran = newStokEceran;

        this.saveTable('barang', barangList);

        // Simpan record histori pemecahan
        const pemecahanList = this.getTable('pemecahan_barang');
        const nextId = this.getNextId('pemecahan_barang', 'id_pemecahan');
        const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);

        pemecahanList.push({
            id_pemecahan: nextId,
            tanggal: nowStr,
            id_inventori: idInt,
            nama_barang: item.nama_barang,
            qty_utuh: qtyUtuhInt,
            satuan_utuh: satuanUtuh,
            qty_eceran: qtyEceranHasil,
            satuan_eceran: satuanEceran,
            nilai_konversi: nilaiKonversi,
            keterangan: keterangan || `Pemecahan ${qtyUtuhInt} ${satuanUtuh} menjadi ${qtyEceranHasil} ${satuanEceran}`
        });

        this.saveTable('pemecahan_barang', pemecahanList);
        return true;
    },

    getPemecahanHistory: function () {
        const list = this.getTable('pemecahan_barang');
        const barangList = this.getTable('barang');

        return list.map(p => {
            const b = barangList.find(x => x.id_inventori === p.id_inventori) || {};
            return {
                ...p,
                nama_barang: p.nama_barang || b.nama_barang || 'Barang Dihapus',
                kode_barang: b.kode_barang || '-'
            };
        }).sort((a, b) => b.id_pemecahan - a.id_pemecahan);
    },

    deleteBarang: function (id) {
        if (this._useApi) {
            this._syncFromApiResponse(this._requestApi('delete_barang', 'POST', { id }));
            return true;
        }
        const idInt = parseInt(id);
        
        // Periksa riwayat pembelian
        const detailPembelian = this.getTable('detail_pembelian');
        const hasPembelian = detailPembelian.some(dp => dp.id_inventori === idInt);

        // Periksa riwayat penjualan
        const detailPenjualan = this.getTable('detail_penjualan');
        const hasPenjualan = detailPenjualan.some(dp => dp.id_inventori === idInt);

        if (hasPembelian || hasPenjualan) {
            throw new Error('Barang tidak dapat dihapus karena sudah memiliki riwayat transaksi pembelian atau penjualan!');
        }

        const barangList = this.getTable('barang');
        const filtered = barangList.filter(b => b.id_inventori !== idInt);
        this.saveTable('barang', filtered);
        return true;
    },

    // ==========================================
    // REVISI BARANG MASUK
    // ==========================================
    generateKodeSupplier: function () {
        const suppliers = this.getTable('supplier');
        if (suppliers.length === 0) return "SUP0001";
        const nums = suppliers.map(s => {
            const numPart = s.kode_supplier.substring(3);
            return parseInt(numPart) || 0;
        });
        const nextNum = Math.max(...nums) + 1;
        return "SUP" + nextNum.toString().padStart(4, "0");
    },

    generateNoPembelian: function () {
        const pembelian = this.getTable('pembelian');
        if (pembelian.length === 0) return "PBL000001";
        
        const nums = pembelian.map(p => {
            const numPart = p.no_pembelian.substring(3);
            return parseInt(numPart) || 0;
        });
        const nextNum = Math.max(...nums) + 1;
        return "PBL" + nextNum.toString().padStart(6, "0");
    },

    getBarangMasuk: function () {
        const detailPembelian = this.getTable('detail_pembelian');
        const pembelian = this.getTable('pembelian');
        const barangList = this.getTable('barang');
        const suppliers = this.getTable('supplier');

        // Render untuk riwayat barang masuk mendatar (flat row list)
        return detailPembelian.map(dp => {
            const parent = pembelian.find(p => p.no_pembelian === dp.no_pembelian) || {};
            const b = barangList.find(x => x.id_inventori === dp.id_inventori) || {};
            const s = suppliers.find(x => x.id_supplier === parent.id_supplier) || {};

            return {
                id_barang_masuk: dp.id_detail,
                tanggal: parent.tanggal || '',
                no_pembelian: dp.no_pembelian,
                id_barang: dp.id_inventori,
                nama_barang: b.nama_barang || 'Barang Dihapus',
                satuan: dp.satuan || b.satuan || '-',
                jumlah_masuk: dp.qty,
                harga_beli: dp.harga_beli,
                harga_jual: b.harga_jual || 0,
                keterangan: s.nama_supplier || 'Supplier Dihapus',
                nomor_faktur_supplier: parent.nomor_faktur_supplier || '-',
                metode_pembayaran: parent.metode_pembayaran || 'Tunai',
                status_pembayaran: parent.status_pembayaran || 'Lunas',
                jatuh_tempo: parent.jatuh_tempo || '-'
            };
        }).sort((a, b) => b.id_barang_masuk - a.id_barang_masuk);
    },

    addBarangMasukMulti: function (tanggal, supplierParam, items, extraData) {
        if (this._useApi) {
            this._syncFromApiResponse(this._requestApi('add_pembelian', 'POST', {
                tanggal,
                supplier: supplierParam,
                items,
                extra: extraData || {}
            }));
            return true;
        }
        if (!tanggal || !supplierParam || !items || items.length === 0) {
            throw new Error('Informasi data barang masuk tidak lengkap!');
        }

        const pembelian = this.getTable('pembelian');
        const detailPembelian = this.getTable('detail_pembelian');
        const barangList = this.getTable('barang');
        const suppliers = this.getTable('supplier');

        // Cari supplier berdasarkan nama (case-insensitive) atau ID
        let resolvedSupplier = suppliers.find(s => 
            s.nama_supplier.toLowerCase() === supplierParam.toString().trim().toLowerCase() ||
            s.id_supplier === parseInt(supplierParam)
        );

        // Jika tidak ada di database, buat baru otomatis
        if (!resolvedSupplier) {
            const nextId = this.getNextId('supplier', 'id_supplier');
            const kode_supplier = this.generateKodeSupplier();
            resolvedSupplier = {
                id_supplier: nextId,
                kode_supplier: kode_supplier,
                nama_supplier: supplierParam.toString().trim(),
                alamat: extraData?.alamat_supplier || '-',
                no_telp: '-'
            };
            suppliers.push(resolvedSupplier);
            this.saveTable('supplier', suppliers);
        } else if (extraData?.alamat_supplier && extraData.alamat_supplier !== '-' && resolvedSupplier.alamat !== extraData.alamat_supplier) {
            resolvedSupplier.alamat = extraData.alamat_supplier;
            this.saveTable('supplier', suppliers);
        }

        const no_pembelian = this.generateNoPembelian();
        let nextDetailId = this.getNextId('detail_pembelian', 'id_detail');
        let total_pembelian = 0;

        items.forEach(item => {
            let id_inventori = item.id_inventori ? parseInt(item.id_inventori) : null;
            const qty = parseInt(item.qty);
            const buy = parseFloat(item.harga_beli);
            const sell = parseFloat(item.harga_jual);

            if (qty <= 0 || buy < 0 || sell < 0) {
                throw new Error('Jumlah masuk dan harga beli/jual harus bernilai positif!');
            }

            // Jika barang belum terdaftar di database master
            if (!id_inventori) {
                // Cek apakah barang dengan nama yang sama persis sudah ada di database master
                const existingMaster = barangList.find(b => b.nama_barang.toLowerCase() === item.nama_barang.trim().toLowerCase());
                if (existingMaster) {
                    id_inventori = existingMaster.id_inventori;
                } else {
                    // Buat barang baru
                    id_inventori = this.getNextId('barang', 'id_inventori');
                    const nextCodeNum = barangList.length + 1;
                    const kode_barang = "BRG" + nextCodeNum.toString().padStart(4, "0");
                    const newProduct = {
                        id_inventori: id_inventori,
                        kode_barang: kode_barang,
                        nama_barang: item.nama_barang.trim(),
                        kategori: 'Lainnya',
                        harga_beli: buy,
                        harga_jual: sell,
                        satuan: item.satuan || 'Pcs',
                        stok: 0,
                        stok_minimum: 5
                    };
                    barangList.push(newProduct);
                }
            }

            const subtotal = qty * buy;
            total_pembelian += subtotal;

            // Simpan detail
            detailPembelian.push({
                id_detail: nextDetailId++,
                no_pembelian: no_pembelian,
                id_inventori: id_inventori,
                qty: qty,
                harga_beli: buy,
                satuan: item.satuan,
                subtotal: subtotal
            });

            // Update stok dan harga di master barang
            const bIdx = barangList.findIndex(x => x.id_inventori === id_inventori);
            if (bIdx !== -1) {
                const targetBarang = barangList[bIdx];
                const isEceranPurchase = targetBarang.satuan_eceran && item.satuan === targetBarang.satuan_eceran;

                if (isEceranPurchase) {
                    targetBarang.stok_eceran = (parseInt(targetBarang.stok_eceran) || 0) + qty;
                } else {
                    const currentStokUtuh = targetBarang.stok_utuh !== undefined ? parseInt(targetBarang.stok_utuh) : (parseInt(targetBarang.stok) || 0);
                    const newStokUtuh = currentStokUtuh + qty;
                    targetBarang.stok_utuh = newStokUtuh;
                    targetBarang.stok = newStokUtuh; // alias kompatibilitas
                    targetBarang.harga_beli = buy;
                    if (sell > 0) targetBarang.harga_jual = sell;
                    if (item.satuan) targetBarang.satuan = item.satuan;
                }
            }
        });

        // Simpan header
        pembelian.push({
            no_pembelian: no_pembelian,
            tanggal: tanggal,
            id_supplier: resolvedSupplier.id_supplier,
            total_pembelian: total_pembelian,
            nomor_faktur_supplier: extraData?.nomor_faktur_supplier || '-',
            metode_pembayaran: extraData?.metode_pembayaran || 'Tunai',
            status_pembayaran: extraData?.status_pembayaran || 'Lunas',
            jatuh_tempo: extraData?.jatuh_tempo || '-'
        });

        this.saveTable('pembelian', pembelian);
        this.saveTable('detail_pembelian', detailPembelian);
        this.saveTable('barang', barangList);
        return true;
    },

    // ==========================================
    // REVISI PENJUALAN
    // ==========================================
    generateKodePelanggan: function (isToko) {
        const pelangganList = this.getTable('pelanggan');
        const prefix = isToko ? "TB" : "UM";
        const filtered = pelangganList.filter(p => p.kode_pelanggan.startsWith(prefix));
        
        if (filtered.length === 0) {
            return prefix + "0001";
        }
        
        const nums = filtered.map(p => {
            const numPart = p.kode_pelanggan.substring(prefix.length);
            return parseInt(numPart) || 0;
        });
        const nextNum = Math.max(...nums) + 1;
        return prefix + nextNum.toString().padStart(4, "0");
    },

    generateNoPenjualan: function () {
        const penjualan = this.getTable('penjualan');
        if (penjualan.length === 0) return "PJL000001";
        
        const nums = penjualan.map(p => {
            const numPart = p.no_penjualan.substring(3);
            return parseInt(numPart) || 0;
        });
        const nextNum = Math.max(...nums) + 1;
        return "PJL" + nextNum.toString().padStart(6, "0");
    },

    getSalesHistoryCombined: function () {
        const detailPenjualan = this.getTable('detail_penjualan');
        const penjualan = this.getTable('penjualan');
        const barangList = this.getTable('barang');
        const pelangganList = this.getTable('pelanggan');

        return detailPenjualan.map(dp => {
            const parent = penjualan.find(p => p.no_penjualan === dp.no_penjualan) || {};
            const b = barangList.find(x => x.id_inventori === dp.id_inventori) || {};
            const pl = pelangganList.find(x => x.id_pelanggan === parent.id_pelanggan) || {};

            const isDipakai = dp.is_dipakai_sendiri || parent.jenis_transaksi === 'DIPAKAI_SENDIRI';

            return {
                id_penjualan: parent.id_penjualan || 0,
                no_penjualan: dp.no_penjualan,
                tanggal: parent.tanggal || '',
                nama_pembeli: isDipakai ? (pl.nama_pelanggan || 'Penggunaan Internal (Toko)') : (pl.nama_pelanggan || 'Umum'),
                alamat: pl.alamat || '-',
                nama_barang: b.nama_barang || 'Barang Dihapus',
                satuan: dp.satuan || b.satuan || '-',
                jumlah: dp.qty,
                harga_jual: dp.harga_jual,
                subtotal: isDipakai ? 0 : dp.subtotal,
                is_dipakai_sendiri: !!isDipakai,
                jenis_transaksi: isDipakai ? 'DIPAKAI_SENDIRI' : 'PENJUALAN',
                keterangan: dp.keterangan || parent.keterangan || '-',
                metode_pembayaran: parent.metode_pembayaran || 'Tunai',
                status_pembayaran: parent.status_pembayaran || 'Lunas',
                jatuh_tempo: (parent.metode_pembayaran === 'Tempo' && parent.jatuh_tempo && parent.jatuh_tempo !== '-') ? parent.jatuh_tempo : null
            };
        }).sort((a, b) => b.id_penjualan - a.id_penjualan);
    },

    addPenjualanMulti: function (transaction, items) {
        if (this._useApi) {
            this._syncFromApiResponse(this._requestApi('add_penjualan', 'POST', { transaction, items }));
            return true;
        }
        if (!transaction.tanggal || !transaction.id_pelanggan || !items || items.length === 0) {
            throw new Error('Informasi transaksi penjualan tidak lengkap!');
        }

        const penjualan = this.getTable('penjualan');
        const detailPenjualan = this.getTable('detail_penjualan');
        const barangList = this.getTable('barang');
        const pelangganList = this.getTable('pelanggan');

        // Cari pelanggan berdasarkan nama (case-insensitive) atau ID
        const pelangganParam = transaction.id_pelanggan;
        let resolvedPelanggan = pelangganList.find(p => 
            p.nama_pelanggan.toLowerCase() === pelangganParam.toString().trim().toLowerCase() ||
            p.id_pelanggan === parseInt(pelangganParam)
        );

        // Jika tidak ditemukan di database, buat baru otomatis
        if (!resolvedPelanggan) {
            const nameTrimmed = pelangganParam.toString().trim();
            // Cek apakah diawali dengan kode TB/tb (misal: "TB Mandiri" atau "tb/Sejahtera" atau "tb-karya")
            const isToko = /^tb[\/\s-]?/i.test(nameTrimmed);
            const jenis = isToko ? 'Retail' : 'Umum';

            const nextId = this.getNextId('pelanggan', 'id_pelanggan');
            const kode_pelanggan = this.generateKodePelanggan(isToko);
            resolvedPelanggan = {
                id_pelanggan: nextId,
                kode_pelanggan: kode_pelanggan,
                nama_pelanggan: nameTrimmed,
                jenis_pelanggan: jenis,
                alamat: transaction.alamat_pelanggan || '-',
                no_telp: '-'
            };
            pelangganList.push(resolvedPelanggan);
            this.saveTable('pelanggan', pelangganList);
        } else if (transaction.alamat_pelanggan && transaction.alamat_pelanggan !== '-' && resolvedPelanggan.alamat !== transaction.alamat_pelanggan) {
            resolvedPelanggan.alamat = transaction.alamat_pelanggan;
            this.saveTable('pelanggan', pelangganList);
        }

        const no_penjualan = this.generateNoPenjualan();
        const nextSaleId = this.getNextId('penjualan', 'id_penjualan');
        let nextDetailId = this.getNextId('detail_penjualan', 'id_detail');
        let total_penjualan = 0;

        // Validasi stok & Keterangan Dipakai Sendiri dahulu sebelum memodifikasi
        items.forEach(item => {
            const id_inventori = parseInt(item.id_inventori);
            const qty = parseInt(item.qty);

            const b = barangList.find(x => x.id_inventori === id_inventori);
            if (!b) throw new Error('Barang tidak ditemukan!');

            const isDipakai = item.is_dipakai_sendiri || transaction.jenis_transaksi === 'DIPAKAI_SENDIRI';
            if (isDipakai) {
                const ketNote = (item.keterangan || transaction.keterangan || '').trim();
                if (!ketNote) {
                    throw new Error('Keterangan / alasan penggunaan wajib diisi untuk barang yang dipakai sendiri!');
                }
            }

            const isEceranSale = b.satuan_eceran && item.satuan === b.satuan_eceran;
            if (isEceranSale) {
                const stokEceranAvail = parseInt(b.stok_eceran || 0);
                if (stokEceranAvail < qty) {
                    throw new Error(`Stok eceran '${b.nama_barang}' (${stokEceranAvail} ${b.satuan_eceran}) tidak mencukupi untuk ${isDipakai ? 'pemakaian' : 'penjualan'} sebanyak ${qty} ${b.satuan_eceran}! Lakukan pemecahan satuan utuh terlebih dahulu jika stok eceran kurang.`);
                }
            } else {
                const stokUtuhAvail = b.stok_utuh !== undefined ? parseInt(b.stok_utuh) : (parseInt(b.stok) || 0);
                if (stokUtuhAvail < qty) {
                    throw new Error(`Stok utuh '${b.nama_barang}' (${stokUtuhAvail} ${b.satuan}) tidak mencukupi untuk ${isDipakai ? 'pemakaian' : 'penjualan'} sebanyak ${qty} ${b.satuan}!`);
                }
            }
        });

        const isAnyDipakai = items.some(item => item.is_dipakai_sendiri) || transaction.jenis_transaksi === 'DIPAKAI_SENDIRI';

        items.forEach(item => {
            const id_inventori = parseInt(item.id_inventori);
            const qty = parseInt(item.qty);
            const sell = parseFloat(item.harga_jual);
            const isDipakaiItem = item.is_dipakai_sendiri || transaction.jenis_transaksi === 'DIPAKAI_SENDIRI';

            const subtotal = isDipakaiItem ? 0 : (qty * sell);
            total_penjualan += subtotal;

            // Simpan detail
            detailPenjualan.push({
                id_detail: nextDetailId++,
                no_penjualan: no_penjualan,
                id_inventori: id_inventori,
                qty: qty,
                harga_jual: sell,
                satuan: item.satuan,
                subtotal: subtotal,
                is_dipakai_sendiri: isDipakaiItem ? 1 : 0,
                diskon_percent: isDipakaiItem ? 100 : 0,
                keterangan: (item.keterangan || transaction.keterangan || '-').trim()
            });

            // Potong stok
            const bIdx = barangList.findIndex(x => x.id_inventori === id_inventori);
            if (bIdx !== -1) {
                const targetBarang = barangList[bIdx];
                const isEceranSale = targetBarang.satuan_eceran && item.satuan === targetBarang.satuan_eceran;

                if (isEceranSale) {
                    targetBarang.stok_eceran = (parseInt(targetBarang.stok_eceran) || 0) - qty;
                } else {
                    const currentStokUtuh = targetBarang.stok_utuh !== undefined ? parseInt(targetBarang.stok_utuh) : (parseInt(targetBarang.stok) || 0);
                    const newStokUtuh = currentStokUtuh - qty;
                    targetBarang.stok_utuh = newStokUtuh;
                    targetBarang.stok = newStokUtuh; // alias kompatibilitas
                }
            }
        });

        // Simpan header
        penjualan.push({
            id_penjualan: nextSaleId,
            no_penjualan: no_penjualan,
            tanggal: transaction.tanggal,
            id_pelanggan: resolvedPelanggan.id_pelanggan,
            jenis_transaksi: isAnyDipakai ? 'DIPAKAI_SENDIRI' : 'PENJUALAN',
            metode_pembayaran: isAnyDipakai ? 'Tunai' : (transaction.metode_pembayaran || 'Tunai'),
            status_pembayaran: isAnyDipakai ? 'Lunas' : (transaction.status_pembayaran || 'Lunas'),
            jatuh_tempo: isAnyDipakai ? '-' : (transaction.jatuh_tempo || '-'),
            total_penjualan: total_penjualan,
            keterangan: (transaction.keterangan || items.map(i => i.keterangan).filter(Boolean).join('; ') || '-').trim()
        });

        this.saveTable('penjualan', penjualan);
        this.saveTable('detail_penjualan', detailPenjualan);
        this.saveTable('barang', barangList);
        return true;
    },

    // ==========================================
    // METRIK DASHBOARD & CHART & MIN-MAX ROP ENGINE
    // ==========================================

    /**
     * Konfigurasi Parameter Default Min-Max & ROP
     */
    getConfig: function () {
        const defaultConfig = {
            lead_time: 3,
            safety_stock: 5,
            analysis_period_days: 30
        };
        try {
            const saved = localStorage.getItem('minmax_config');
            return saved ? { ...defaultConfig, ...JSON.parse(saved) } : defaultConfig;
        } catch (e) {
            return defaultConfig;
        }
    },

    saveConfig: function (cfg) {
        localStorage.setItem('minmax_config', JSON.stringify(cfg));
    },

    /**
     * Menghitung kuantitas barang yang sedang dipesan (On Order) dari transaksi pembelian yang belum diterima
     */
    getOnOrderQty: function (id_inventori) {
        const detailPembelian = this.getTable('detail_pembelian');
        const pembelian = this.getTable('pembelian');
        const idInt = parseInt(id_inventori);
        let totalOnOrder = 0;
        detailPembelian.forEach(dp => {
            if (parseInt(dp.id_inventori) === idInt) {
                const p = pembelian.find(x => x.no_pembelian === dp.no_pembelian);
                if (p && (p.status_pesanan === 'Dipesan' || p.status_pengiriman === 'Dalam Pengiriman' || p.status === 'Pending')) {
                    totalOnOrder += (parseInt(dp.qty) || 0);
                }
            }
        });
        return totalOnOrder;
    },

    /**
     * Menerapkan hasil rumus Min Stok ke data master barang atas konfirmasi eksplisit user
     */
    applyCalculatedMinStock: function (id_inventori) {
        const calc = this.calculateMinMaxROP(id_inventori);
        if (!calc) return false;
        if (this._useApi) {
            this._syncFromApiResponse(this._requestApi('apply_min_stock', 'POST', {
                id_inventori: parseInt(id_inventori),
                min_stok: calc.min_stok
            }));
            return true;
        }
        const barangList = this.getTable('barang');
        const index = barangList.findIndex(b => b.id_inventori === parseInt(id_inventori));
        if (index === -1) return false;
        barangList[index].stok_minimum = calc.min_stok;
        this.saveTable('barang', barangList);
        return true;
    },

    /**
     * FUNGSI: calculateMinMaxROP(id_inventori)
     * Deskripsi: Menghitung Min Stok, Max Stok, Q (Jumlah Pemesanan), dan ROP (Reorder Point)
     *            berdasarkan data histori transaksi aktual (outgoing sales) dan parameter Lead Time & Safety Stock.
     * Rumus Sesuai Ketentuan:
     *   1. Min Stok = (Lead Time * Rata-rata Pemakaian) + Safety Stock
     *   2. Max Stok = 2 * (Lead Time * Rata-rata Pemakaian) + Safety Stock
     *   3. Q = Max Stok - Min Stok
     *   4. ROP = (Lead Time * Average Usage) + Safety Stock
     * Rekomendasi Restok:
     *   Ketika stok <= ROP, dihitung kebutuhan hingga Max Stok: Max(0, Max Stok - Stok Saat Ini - On Order)
     */
    calculateMinMaxROP: function (id_inventori) {
        const barangList = this.getBarang();
        const item = barangList.find(b => b.id_inventori === parseInt(id_inventori));
        if (!item) return null;

        const config = this.getConfig();
        const leadTime = parseInt(item.lead_time) >= 0 ? parseInt(item.lead_time) : (config.lead_time || 3);
        const safetyStock = parseInt(item.safety_stock) >= 0 ? parseInt(item.safety_stock) : (config.safety_stock || 5);
        const userMinStok = parseInt(item.stok_minimum) >= 0 ? parseInt(item.stok_minimum) : 0;

        // Ambil data transaksi penjualan fisik barang (outgoing items aktual)
        const detailPenjualan = this.getTable('detail_penjualan');
        const penjualan = this.getTable('penjualan');
        const itemSales = detailPenjualan.filter(dp => dp.id_inventori === item.id_inventori);

        let totalQtySoldUtuh = 0;
        const saleDates = [];

        itemSales.forEach(dp => {
            const parent = penjualan.find(p => p.no_penjualan === dp.no_penjualan);
            if (parent && parent.tanggal) {
                saleDates.push(new Date(parent.tanggal));
                const isEceranSale = item.satuan_eceran && dp.satuan === item.satuan_eceran;
                const konversi = parseInt(item.nilai_konversi) || 1;
                if (isEceranSale && konversi > 0) {
                    totalQtySoldUtuh += (parseFloat(dp.qty) / konversi);
                } else {
                    totalQtySoldUtuh += parseFloat(dp.qty);
                }
            }
        });

        // Tentukan periode analisis pemakaian riil (dalam hari)
        let daysPeriod = config.analysis_period_days || 30; // Default analisis bulanan (30 hari)
        if (saleDates.length > 1) {
            const minDate = new Date(Math.min(...saleDates));
            const maxDate = new Date(Math.max(...saleDates));
            const diffDays = Math.ceil((maxDate - minDate) / (1000 * 60 * 60 * 24)) + 1;
            if (diffDays > daysPeriod) daysPeriod = diffDays;
        }

        // 1. Rata-rata Pemakaian (Average Usage / AU)
        const averageUsage = daysPeriod > 0 ? (totalQtySoldUtuh / daysPeriod) : 0;
        const auDisplay = Math.round(averageUsage * 100) / 100;

        // 2. Min Stok = (Lead Time * Rata-rata Pemakaian) + Safety Stock
        const ltUsage = leadTime * averageUsage;
        const minStokRaw = ltUsage + safetyStock;
        const minStok = Math.round(minStokRaw);

        // 3. Max Stok = 2 * (Lead Time * Rata-rata Pemakaian) + Safety Stock
        const maxStokRaw = (2 * ltUsage) + safetyStock;
        let maxStok = Math.round(maxStokRaw);
        if (averageUsage > 0 && maxStok <= minStok) {
            maxStok = minStok + Math.max(1, Math.round(ltUsage));
        }

        // 4. Q (Jumlah Pemesanan) = Max Stok - Min Stok
        const Q = Math.max(0, maxStok - minStok);

        // 5. ROP (Reorder Point) = (Lead Time * Average Usage) + Safety Stock
        const ROP = minStok;

        // Evaluasi Konsistensi dengan Min Stok yang ditentukan User (tidak menimpa diam-diam)
        const isConsistent = (userMinStok === minStok);
        let konsistensiStatus = 'Sesuai Rumus';
        let konsistensiPesan = `Min Stok yang ditentukan user (${userMinStok} ${item.satuan}) telah konsisten dengan hasil perhitungan rumus otomatis.`;
        if (userMinStok < minStok) {
            konsistensiStatus = 'Di Bawah Rumus';
            konsistensiPesan = `Min Stok input user (${userMinStok} ${item.satuan}) lebih rendah dari hasil perhitungan rumus dinamis (${minStok} ${item.satuan}) akibat ada peningkatan pemakaian riil. Rekomendasi restok mengamankan hingga Max Stok (${maxStok} ${item.satuan}).`;
        } else if (userMinStok > minStok) {
            konsistensiStatus = 'Di Atas Rumus';
            konsistensiPesan = `Min Stok input user (${userMinStok} ${item.satuan}) lebih tinggi dari hasil perhitungan rumus dinamis (${minStok} ${item.satuan}). Toko menerapkan batas pengaman lebih konservatif.`;
        }

        // Barang yang sedang dipesan (On Order)
        const onOrder = this.getOnOrderQty(item.id_inventori);

        // Evaluasi kondisi stok saat ini
        const currentStok = item.stok_utuh !== undefined ? parseInt(item.stok_utuh) : parseInt(item.stok || 0);

        // Pemicu Pengadaan: Ketika stok mencapai atau berada di bawah ROP (atau mencapai batas Min Stok user)
        const butuhPengadaan = (currentStok <= ROP) || (currentStok <= userMinStok);

        // Rekomendasi Restok: Kebutuhan pengadaan hingga Max Stok (memperhitungkan stok saat ini dan barang yang sudah dipesan)
        let rekomendasiRestok = 0;
        if (butuhPengadaan) {
            rekomendasiRestok = Math.max(0, maxStok - currentStok - onOrder);
            if (rekomendasiRestok === 0 && currentStok <= ROP && Q > 0) {
                rekomendasiRestok = Q;
            }
        }

        let statusStok = 'Aman';
        let statusBadgeClass = 'bg-success';
        let statusCategory = 'AMAN';

        if (currentStok === 0) {
            statusStok = 'Stok Habis';
            statusBadgeClass = 'bg-danger';
            statusCategory = 'HABIS';
        } else if (currentStok <= ROP) {
            statusStok = 'Perlu Reorder';
            statusBadgeClass = 'bg-warning text-dark';
            statusCategory = 'REORDER';
        } else if (currentStok <= userMinStok) {
            statusStok = 'Mencapai Min User';
            statusBadgeClass = 'bg-warning text-dark';
            statusCategory = 'REORDER';
        } else if (maxStok > 0 && currentStok > maxStok) {
            statusStok = 'Overstock (> Max)';
            statusBadgeClass = 'bg-info text-dark';
            statusCategory = 'OVERSTOCK';
        } else {
            statusStok = 'Aman';
            statusBadgeClass = 'bg-success';
            statusCategory = 'AMAN';
        }

        return {
            id_inventori: item.id_inventori,
            kode_barang: item.kode_barang,
            nama_barang: item.nama_barang,
            kategori: item.kategori,
            satuan: item.satuan,
            stok: currentStok,
            stok_minimum: userMinStok, // Nilai yang ditentukan user tetap terjaga
            stok_minimum_user: userMinStok,
            min_stok_rumus: minStok,
            lead_time: leadTime,
            safety_stock: safetyStock,
            total_terjual: Math.round(totalQtySoldUtuh * 100) / 100,
            periode_hari: daysPeriod,
            average_usage: auDisplay,
            min_stok: minStok,
            max_stok: maxStok,
            Q: Q,
            ROP: ROP,
            on_order: onOrder,
            rekomendasi_restok: rekomendasiRestok,
            status_stok: statusStok,
            status_badge_class: statusBadgeClass,
            status_category: statusCategory,
            butuh_pengadaan: butuhPengadaan,
            is_consistent: isConsistent,
            konsistensi_status: konsistensiStatus,
            konsistensi_pesan: konsistensiPesan
        };
    },

    getAllMinMaxROP: function () {
        const barangList = this.getBarang();
        return barangList.map(b => this.calculateMinMaxROP(b.id_inventori)).filter(Boolean);
    },

    getMinMaxAlertList: function () {
        const allCalculated = this.getAllMinMaxROP();
        const alertList = allCalculated.filter(item => item.butuh_pengadaan || item.stok <= item.ROP);
        return alertList.sort((a, b) => a.stok - b.stok);
    },

    getMetrics: function () {
        const barangList = this.getTable('barang');
        const penjualan = this.getTable('penjualan');
        const todayStr = new Date().toISOString().split('T')[0];

        const totalBarang = barangList.length;
        const salesToday = penjualan
            .filter(s => s.tanggal === todayStr)
            .reduce((sum, s) => sum + parseFloat(s.total_penjualan), 0);
        const totalTx = penjualan.length;

        // Metrik Min-Max & ROP
        const allMinMax = this.getAllMinMaxROP();
        const perluReorderCount = allMinMax.filter(m => m.butuh_pengadaan || m.stok <= m.ROP).length;

        return {
            total_barang: totalBarang,
            penjualan_hari_ini: salesToday,
            total_transaksi: totalTx,
            barang_hampir_habis: perluReorderCount,
            barang_perlu_reorder: perluReorderCount
        };
    },

    getTopSellingProducts: function () {
        const details = this.getTable('detail_penjualan');
        const barangList = this.getTable('barang');

        const productSales = {};
        details.forEach(d => {
            productSales[d.id_inventori] = (productSales[d.id_inventori] || 0) + d.qty;
        });

        const topProducts = [];
        for (const [id_inventori, qty] of Object.entries(productSales)) {
            const b = barangList.find(x => x.id_inventori === parseInt(id_inventori));
            if (b) {
                topProducts.push({
                    nama_barang: b.nama_barang,
                    total_terjual: qty,
                    satuan: b.satuan
                });
            }
        }
        
        return topProducts.sort((a, b) => b.total_terjual - a.total_terjual).slice(0, 5);
    },

    getRecentTransactions: function () {
        const penjualan = this.getTable('penjualan');
        const detailPenjualan = this.getTable('detail_penjualan');
        const pelangganList = this.getTable('pelanggan');
        
        return penjualan.map(s => {
            const pl = pelangganList.find(x => x.id_pelanggan === s.id_pelanggan) || {};
            const itemCount = detailPenjualan
                .filter(d => d.no_penjualan === s.no_penjualan)
                .reduce((sum, d) => sum + d.qty, 0);

            return {
                id_penjualan: s.id_penjualan,
                tanggal: s.tanggal,
                nama_pembeli: pl.nama_pelanggan || 'Umum',
                total_transaksi: s.total_penjualan,
                jumlah_item: itemCount
            };
        }).sort((a, b) => b.id_penjualan - a.id_penjualan).slice(0, 5);
    },

    getAlertStockList: function () {
        const barangList = this.getTable('barang');
        
        return barangList.filter(b => b.stok <= b.stok_minimum).map(b => {
            let status = 'Aman';
            if (b.stok === 0) status = 'Habis';
            else if (b.stok <= b.stok_minimum) status = 'Menipis';
            return {
                nama_barang: b.nama_barang,
                stok: b.stok,
                satuan: b.satuan,
                status: status
            };
        }).sort((a, b) => a.stok - b.stok).slice(0, 5);
    },

    getChartData: function (type) {
        const penjualan = this.getTable('penjualan');
        const today = new Date();

        if (type === 'harian') {
            const year = today.getFullYear();
            const month = today.getMonth();
            const daysInMonth = new Date(year, month + 1, 0).getDate();

            const labels = Array.from({ length: daysInMonth }, (_, i) => i + 1);
            const values = Array(daysInMonth).fill(0);

            penjualan.forEach(s => {
                const sDate = new Date(s.tanggal);
                if (sDate.getFullYear() === year && sDate.getMonth() === month) {
                    const day = sDate.getDate();
                    values[day - 1] += parseFloat(s.total_penjualan);
                }
            });

            return {
                labels: labels,
                values: values,
                label: 'Penjualan Harian Bulan Ini'
            };
            
        } else if (type === 'bulanan') {
            const year = today.getFullYear();
            const bulanNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
            const values = Array(12).fill(0);

            penjualan.forEach(s => {
                const sDate = new Date(s.tanggal);
                if (sDate.getFullYear() === year) {
                    const month = sDate.getMonth();
                    values[month] += parseFloat(s.total_penjualan);
                }
            });

            return {
                labels: bulanNames,
                values: values,
                label: 'Penjualan Bulanan Tahun Ini'
            };
            
        } else if (type === 'tahunan') {
            const yearlySales = {};
            penjualan.forEach(s => {
                const year = new Date(s.tanggal).getFullYear();
                yearlySales[year] = (yearlySales[year] || 0) + parseFloat(s.total_penjualan);
            });

            const years = Object.keys(yearlySales).map(Number).sort((a, b) => a - b);
            if (years.length === 0) {
                years.push(today.getFullYear());
            }

            const values = years.map(yr => yearlySales[yr] || 0);

            return {
                labels: years,
                values: values,
                label: 'Penjualan Tahunan'
            };
        }
    },

    getPembelianHeaders: function () {
        const pembelian = this.getTable('pembelian');
        const suppliers = this.getTable('supplier');

        return pembelian.map(p => {
            const s = suppliers.find(x => x.id_supplier === p.id_supplier) || {};
            const totalDibayar = this.getTotalDibayarHutang(p.no_pembelian);
            const totalPembelian = parseFloat(p.total_pembelian) || 0;
            const sisaHutang = Math.max(0, totalPembelian - totalDibayar);
            const isLunas = (p.metode_pembayaran !== 'Tempo' && p.status_pembayaran === 'Lunas') || (sisaHutang <= 0);
            return {
                no_pembelian: p.no_pembelian,
                tanggal: p.tanggal,
                id_supplier: p.id_supplier,
                supplier: s.nama_supplier || 'Supplier Dihapus',
                nomor_faktur_supplier: p.nomor_faktur_supplier || '-',
                total_pembelian: totalPembelian,
                total_dibayar: totalDibayar,
                sisa_hutang: sisaHutang,
                metode_pembayaran: p.metode_pembayaran || 'Tunai',
                status_pembayaran: isLunas ? 'Lunas' : (p.status_pembayaran || 'Belum Lunas'),
                jatuh_tempo: p.jatuh_tempo || '-'
            };
        }).sort((a, b) => b.no_pembelian.localeCompare(a.no_pembelian));
    },

    getPenjualanHeaders: function () {
        const penjualan = this.getTable('penjualan');
        const pelangganList = this.getTable('pelanggan');

        return penjualan.map(p => {
            const pl = pelangganList.find(x => x.id_pelanggan === p.id_pelanggan) || {};
            const isDipakai = p.jenis_transaksi === 'DIPAKAI_SENDIRI';
            const totalDibayar = this.getTotalDibayarPiutang(p.no_penjualan);
            const totalPenjualan = parseFloat(p.total_penjualan) || 0;
            const sisaPiutang = Math.max(0, totalPenjualan - totalDibayar);
            const isLunas = (p.metode_pembayaran !== 'Tempo' && p.status_pembayaran === 'Lunas') || (sisaPiutang <= 0);
            return {
                id_penjualan: p.id_penjualan,
                no_penjualan: p.no_penjualan,
                tanggal: p.tanggal,
                id_pelanggan: p.id_pelanggan,
                pelanggan: isDipakai ? (pl.nama_pelanggan || 'Penggunaan Internal (Toko)') : (pl.nama_pelanggan || 'Umum'),
                alamat: pl.alamat || '-',
                total_penjualan: totalPenjualan,
                total_dibayar: totalDibayar,
                sisa_piutang: sisaPiutang,
                jenis_transaksi: p.jenis_transaksi || 'PENJUALAN',
                keterangan: p.keterangan || '-',
                metode_pembayaran: p.metode_pembayaran || 'Tunai',
                status_pembayaran: isLunas ? 'Lunas' : (p.status_pembayaran || 'Belum Lunas'),
                jatuh_tempo: p.jatuh_tempo || '-'
            };
        }).sort((a, b) => b.no_penjualan.localeCompare(a.no_penjualan));
    },

    // ==========================================
    // TAHAP 4: PEMBAYARAN HUTANG & PIUTANG ENGINE
    // ==========================================

    getTotalDibayarHutang: function (no_pembelian) {
        const payments = this.getTable('pembayaran_pembelian');
        return payments
            .filter(p => p.no_pembelian === no_pembelian)
            .reduce((sum, p) => sum + (parseFloat(p.jumlah_pembayaran) || 0), 0);
    },

    getTotalDibayarPiutang: function (no_penjualan) {
        const payments = this.getTable('pembayaran_penjualan');
        return payments
            .filter(p => p.no_penjualan === no_penjualan)
            .reduce((sum, p) => sum + (parseFloat(p.jumlah_pembayaran) || 0), 0);
    },

    getSisaHutang: function (no_pembelian) {
        const pembelian = this.getTable('pembelian');
        const p = pembelian.find(x => x.no_pembelian === no_pembelian);
        if (!p) return 0;
        const dibayar = this.getTotalDibayarHutang(no_pembelian);
        return Math.max(0, (parseFloat(p.total_pembelian) || 0) - dibayar);
    },

    getSisaPiutang: function (no_penjualan) {
        const penjualan = this.getTable('penjualan');
        const p = penjualan.find(x => x.no_penjualan === no_penjualan);
        if (!p) return 0;
        const dibayar = this.getTotalDibayarPiutang(no_penjualan);
        return Math.max(0, (parseFloat(p.total_penjualan) || 0) - dibayar);
    },

    calculateJatuhTempoStatus: function (jatuhTempoDateStr) {
        if (!jatuhTempoDateStr || jatuhTempoDateStr === '-') {
            return { status: 'Tanpa Jatuh Tempo', sisa_hari: null };
        }
        const todayStr = new Date().toISOString().split('T')[0];
        const dueStr = jatuhTempoDateStr.split('T')[0];
        const due = new Date(dueStr + 'T00:00:00');
        const tdy = new Date(todayStr + 'T00:00:00');
        const diffTime = due.getTime() - tdy.getTime();
        const sisaHari = Math.round(diffTime / (1000 * 60 * 60 * 24));

        let status = 'Belum Jatuh Tempo';
        if (sisaHari < 0) status = 'Sudah Lewat Jatuh Tempo';
        else if (sisaHari === 0) status = 'Jatuh Tempo Hari Ini';

        return { status: status, sisa_hari: sisaHari };
    },

    getHistoriPembayaranHutang: function (no_pembelian) {
        const list = this.getTable('pembayaran_pembelian');
        return list
            .filter(p => p.no_pembelian === no_pembelian)
            .sort((a, b) => a.id_pembayaran - b.id_pembayaran);
    },

    getHistoriPembayaranPiutang: function (no_penjualan) {
        const list = this.getTable('pembayaran_penjualan');
        return list
            .filter(p => p.no_penjualan === no_penjualan)
            .sort((a, b) => a.id_pembayaran - b.id_pembayaran);
    },

    addPembayaranHutang: function (data) {
        if (this._useApi) {
            const res = this._syncFromApiResponse(this._requestApi('add_pembayaran_hutang', 'POST', data));
            return res.record;
        }
        if (!data || !data.no_pembelian) throw new Error('Nomor pembelian wajib diisi!');
        const nominal = parseFloat(data.jumlah_pembayaran);
        if (isNaN(nominal) || nominal <= 0) throw new Error('Jumlah pembayaran harus lebih dari 0!');

        const sisa = this.getSisaHutang(data.no_pembelian);
        if (sisa <= 0) throw new Error('Hutang untuk nota ini sudah LUNAS!');
        if (nominal > sisa) {
            throw new Error(`Nominal pembayaran tidak boleh melebihi sisa hutang (Rp ${sisa.toLocaleString('id-ID')})!`);
        }

        const list = this.getTable('pembayaran_pembelian');
        const nextId = this.getNextId('pembayaran_pembelian', 'id_pembayaran');
        const record = {
            id_pembayaran: nextId,
            no_pembelian: data.no_pembelian,
            tanggal_pembayaran: data.tanggal_pembayaran || new Date().toISOString().split('T')[0],
            jumlah_pembayaran: nominal,
            metode_pembayaran: data.metode_pembayaran || 'Tunai',
            keterangan: data.keterangan || ''
        };
        list.push(record);
        this.saveTable('pembayaran_pembelian', list);

        const sisaAfter = this.getSisaHutang(data.no_pembelian);
        const pembelian = this.getTable('pembelian');
        const idx = pembelian.findIndex(p => p.no_pembelian === data.no_pembelian);
        if (idx !== -1) {
            if (sisaAfter <= 0) {
                pembelian[idx].status_pembayaran = 'Lunas';
            } else {
                pembelian[idx].status_pembayaran = 'Belum Lunas';
            }
            this.saveTable('pembelian', pembelian);
        }

        return record;
    },

    addPembayaranPiutang: function (data) {
        if (this._useApi) {
            const res = this._syncFromApiResponse(this._requestApi('add_pembayaran_piutang', 'POST', data));
            return res.record;
        }
        if (!data || !data.no_penjualan) throw new Error('Nomor penjualan wajib diisi!');
        const nominal = parseFloat(data.jumlah_pembayaran);
        if (isNaN(nominal) || nominal <= 0) throw new Error('Jumlah pembayaran harus lebih dari 0!');

        const sisa = this.getSisaPiutang(data.no_penjualan);
        if (sisa <= 0) throw new Error('Piutang untuk nota ini sudah LUNAS!');
        if (nominal > sisa) {
            throw new Error(`Nominal pembayaran tidak boleh melebihi sisa piutang (Rp ${sisa.toLocaleString('id-ID')})!`);
        }

        const list = this.getTable('pembayaran_penjualan');
        const nextId = this.getNextId('pembayaran_penjualan', 'id_pembayaran');
        const record = {
            id_pembayaran: nextId,
            no_penjualan: data.no_penjualan,
            tanggal_pembayaran: data.tanggal_pembayaran || new Date().toISOString().split('T')[0],
            jumlah_pembayaran: nominal,
            metode_pembayaran: data.metode_pembayaran || 'Tunai',
            keterangan: data.keterangan || ''
        };
        list.push(record);
        this.saveTable('pembayaran_penjualan', list);

        const sisaAfter = this.getSisaPiutang(data.no_penjualan);
        const penjualan = this.getTable('penjualan');
        const idx = penjualan.findIndex(p => p.no_penjualan === data.no_penjualan);
        if (idx !== -1) {
            if (sisaAfter <= 0) {
                penjualan[idx].status_pembayaran = 'Lunas';
            } else {
                penjualan[idx].status_pembayaran = 'Belum Lunas';
            }
            this.saveTable('penjualan', penjualan);
        }

        return record;
    },

    getHutangSupplier: function (statusFilter = 'all') {
        const pembelian = this.getTable('pembelian');
        const suppliers = this.getTable('supplier');
        const payments = this.getTable('pembayaran_pembelian');
        const result = [];

        pembelian.forEach(p => {
            const totalDibayar = this.getTotalDibayarHutang(p.no_pembelian);
            const totalNota = parseFloat(p.total_pembelian) || 0;
            const sisaHutang = Math.max(0, totalNota - totalDibayar);

            // Transaksi masuk kategori hutang jika:
            // 1. Metode pembayarannya Tempo, ATAU
            // 2. Status pembayarannya Belum Lunas, ATAU
            // 3. Memiliki riwayat pembayaran hutang (cicilan/pelunasan), ATAU
            // 4. Ada tanggal jatuh tempo aktif
            const hasPaymentHistory = payments.some(pay => pay.no_pembelian === p.no_pembelian);
            const isHutangTransaction = (p.metode_pembayaran === 'Tempo') || 
                                       (p.status_pembayaran === 'Belum Lunas') || 
                                       hasPaymentHistory || 
                                       (p.jatuh_tempo && p.jatuh_tempo !== '-');

            if (isHutangTransaction) {
                const s = suppliers.find(x => x.id_supplier === p.id_supplier) || {};
                const tempoInfo = this.calculateJatuhTempoStatus(p.jatuh_tempo);
                const isLunas = sisaHutang <= 0;
                const statusPembayaran = isLunas ? 'Lunas' : 'Belum Lunas';

                // Sinkronkan status di data tabel pembelian bila berbeda
                if (p.status_pembayaran !== statusPembayaran) {
                    p.status_pembayaran = statusPembayaran;
                }

                // Filter status
                if (statusFilter === 'belum_lunas' && isLunas) return;
                if (statusFilter === 'lunas' && !isLunas) return;

                result.push({
                    no_pembelian: p.no_pembelian,
                    tanggal: p.tanggal,
                    id_supplier: p.id_supplier,
                    supplier: s.nama_supplier || 'Supplier Dihapus',
                    nama_supplier: s.nama_supplier || 'Supplier Dihapus',
                    kode_supplier: s.kode_supplier || '-',
                    alamat: s.alamat || '-',
                    no_telp: s.no_telp || '-',
                    nomor_faktur_supplier: p.nomor_faktur_supplier || '-',
                    total_pembelian: totalNota,
                    total_hutang: totalNota,
                    total_dibayar: totalDibayar,
                    sisa_hutang: sisaHutang,
                    status_pembayaran: statusPembayaran,
                    is_lunas: isLunas,
                    metode_pembayaran: p.metode_pembayaran || 'Tempo',
                    jatuh_tempo: p.jatuh_tempo || '-',
                    status_jatuh_tempo: isLunas ? 'Lunas' : tempoInfo.status,
                    sisa_hari: isLunas ? null : tempoInfo.sisa_hari
                });
            }
        });

        return result.sort((a, b) => b.no_pembelian.localeCompare(a.no_pembelian));
    },

    getPiutangPelanggan: function (statusFilter = 'all') {
        const penjualan = this.getTable('penjualan');
        const pelangganList = this.getTable('pelanggan');
        const payments = this.getTable('pembayaran_penjualan');
        const result = [];

        penjualan.forEach(p => {
            const totalDibayar = this.getTotalDibayarPiutang(p.no_penjualan);
            const totalNota = parseFloat(p.total_penjualan) || 0;
            const sisaPiutang = Math.max(0, totalNota - totalDibayar);

            const hasPaymentHistory = payments.some(pay => pay.no_penjualan === p.no_penjualan);
            const isPiutangTransaction = (p.metode_pembayaran === 'Tempo') || 
                                         (p.status_pembayaran === 'Belum Lunas') || 
                                         hasPaymentHistory || 
                                         (p.jatuh_tempo && p.jatuh_tempo !== '-');

            if (isPiutangTransaction) {
                const pl = pelangganList.find(x => x.id_pelanggan === p.id_pelanggan) || {};
                const tempoInfo = this.calculateJatuhTempoStatus(p.jatuh_tempo);
                const isLunas = sisaPiutang <= 0;
                const statusPembayaran = isLunas ? 'Lunas' : 'Belum Lunas';

                if (p.status_pembayaran !== statusPembayaran) {
                    p.status_pembayaran = statusPembayaran;
                }

                if (statusFilter === 'belum_lunas' && isLunas) return;
                if (statusFilter === 'lunas' && !isLunas) return;

                result.push({
                    no_penjualan: p.no_penjualan,
                    id_penjualan: p.id_penjualan,
                    tanggal: p.tanggal,
                    id_pelanggan: p.id_pelanggan,
                    pelanggan: pl.nama_pelanggan || 'Umum',
                    nama_pelanggan: pl.nama_pelanggan || 'Umum',
                    kode_pelanggan: pl.kode_pelanggan || '-',
                    alamat: pl.alamat || '-',
                    no_telp: pl.no_telp || '-',
                    total_penjualan: totalNota,
                    total_piutang: totalNota,
                    total_dibayar: totalDibayar,
                    sisa_piutang: sisaPiutang,
                    status_pembayaran: statusPembayaran,
                    is_lunas: isLunas,
                    metode_pembayaran: p.metode_pembayaran || 'Tempo',
                    jatuh_tempo: p.jatuh_tempo || '-',
                    status_jatuh_tempo: isLunas ? 'Lunas' : tempoInfo.status,
                    sisa_hari: isLunas ? null : tempoInfo.sisa_hari
                });
            }
        });

        return result.sort((a, b) => b.no_penjualan.localeCompare(a.no_penjualan));
    },

    getPembelianDetail: function (no_pembelian) {
        const pembelian = this.getTable('pembelian');
        const detailPembelian = this.getTable('detail_pembelian');
        const barangList = this.getTable('barang');
        const suppliers = this.getTable('supplier');

        const parent = pembelian.find(p => p.no_pembelian === no_pembelian);
        if (!parent) return null;

        const s = suppliers.find(x => x.id_supplier === parent.id_supplier) || {};
        const totalDibayar = this.getTotalDibayarHutang(no_pembelian);
        const totalNota = parseFloat(parent.total_pembelian) || 0;
        const sisaHutang = Math.max(0, totalNota - totalDibayar);
        const payments = this.getHistoriPembayaranHutang(no_pembelian);

        const items = detailPembelian
            .filter(dp => dp.no_pembelian === no_pembelian)
            .map(dp => {
                const b = barangList.find(x => x.id_inventori === dp.id_inventori) || {};
                return {
                    id_detail: dp.id_detail,
                    id_inventori: dp.id_inventori,
                    nama_barang: b.nama_barang || 'Barang Dihapus',
                    kode_barang: b.kode_barang || '-',
                    qty: dp.qty,
                    satuan: dp.satuan || b.satuan || '-',
                    harga_beli: dp.harga_beli,
                    subtotal: dp.subtotal
                };
            });

        return {
            no_pembelian: parent.no_pembelian,
            tanggal: parent.tanggal,
            supplier: s.nama_supplier || 'Supplier Dihapus',
            alamat_supplier: s.alamat || '-',
            no_telp_supplier: s.no_telp || '-',
            nomor_faktur_supplier: parent.nomor_faktur_supplier || '-',
            metode_pembayaran: parent.metode_pembayaran || 'Tunai',
            status_pembayaran: sisaHutang <= 0 ? 'Lunas' : (parent.status_pembayaran || 'Belum Lunas'),
            jatuh_tempo: parent.jatuh_tempo || '-',
            total_pembelian: totalNota,
            total_dibayar: totalDibayar,
            sisa_hutang: sisaHutang,
            items: items,
            payments: payments
        };
    },

    getPenjualanDetail: function (no_penjualan) {
        const penjualan = this.getTable('penjualan');
        const detailPenjualan = this.getTable('detail_penjualan');
        const barangList = this.getTable('barang');
        const pelangganList = this.getTable('pelanggan');

        const parent = penjualan.find(p => p.no_penjualan === no_penjualan);
        if (!parent) return null;

        const pl = pelangganList.find(x => x.id_pelanggan === parent.id_pelanggan) || {};
        const totalDibayar = this.getTotalDibayarPiutang(no_penjualan);
        const totalNota = parseFloat(parent.total_penjualan) || 0;
        const sisaPiutang = Math.max(0, totalNota - totalDibayar);
        const payments = this.getHistoriPembayaranPiutang(no_penjualan);

        const items = detailPenjualan
            .filter(dp => dp.no_penjualan === no_penjualan)
            .map(dp => {
                const b = barangList.find(x => x.id_inventori === dp.id_inventori) || {};
                return {
                    id_detail: dp.id_detail,
                    id_inventori: dp.id_inventori,
                    nama_barang: b.nama_barang || 'Barang Dihapus',
                    kode_barang: b.kode_barang || '-',
                    qty: dp.qty,
                    satuan: dp.satuan || b.satuan || '-',
                    harga_jual: dp.harga_jual,
                    subtotal: dp.subtotal
                };
            });

        return {
            no_penjualan: parent.no_penjualan,
            tanggal: parent.tanggal,
            pelanggan: pl.nama_pelanggan || 'Umum',
            alamat_pelanggan: pl.alamat || '-',
            no_telp_pelanggan: pl.no_telp || '-',
            metode_pembayaran: parent.metode_pembayaran || 'Tunai',
            status_pembayaran: sisaPiutang <= 0 ? 'Lunas' : (parent.status_pembayaran || 'Belum Lunas'),
            jatuh_tempo: parent.jatuh_tempo || '-',
            total_penjualan: totalNota,
            total_dibayar: totalDibayar,
            sisa_piutang: sisaPiutang,
            items: items,
            payments: payments
        };
    },

    exportToExcel: function (htmlTableContent, filename) {
        const blob = new Blob([htmlTableContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};

DB.init();

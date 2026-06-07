-- ============================================================
-- NURANI AaaS — Seed Data (demo pesantren Banyumas pilot)
-- ============================================================

-- Demo pesantren
INSERT OR IGNORE INTO pesantren (id, slug, name, region, tier, alamat, sharia_rekening_optin, status, created_at) VALUES
  ('psn_demo01', 'al-hidayah-purwokerto', 'Pesantren Al-Hidayah', 'banyumas', 'growth', 'Jl. Pesantren No. 12, Purwokerto, Banyumas', 1, 'active', 1749200000);

-- Ustadz
INSERT OR IGNORE INTO ustadz (id, pesantren_id, name, email, role, created_at) VALUES
  ('ust_01', 'psn_demo01', 'KH. Ahmad Dahlan', 'pengasuh@alhidayah.id', 'pengasuh', 1749200000),
  ('ust_02', 'psn_demo01', 'Ustadz Hamzah', 'hamzah@alhidayah.id', 'admin', 1749200000),
  ('ust_03', 'psn_demo01', 'Ustadz Fauzan', 'fauzan@alhidayah.id', 'ustadz', 1749200000);

-- Santri
INSERT OR IGNORE INTO santri (id, pesantren_id, nama, gender, kelas, wali_nama, wali_hp, enrolled_at, last_activity_at, status, created_at) VALUES
  ('snt_01', 'psn_demo01', 'Muhammad Rizki', 'L', 'Wustha 1', 'Bpk. Sutrisno', '628123456701', 1749000000, 1749200000, 'active', 1749000000),
  ('snt_02', 'psn_demo01', 'Abdullah Yusuf', 'L', 'Wustha 1', 'Bpk. Haryanto', '628123456702', 1749000000, 1749200000, 'active', 1749000000),
  ('snt_03', 'psn_demo01', 'Aisyah Nur', 'P', 'Ula 2', 'Bpk. Wahyudi', '628123456703', 1749000000, 1749100000, 'active', 1749000000),
  ('snt_04', 'psn_demo01', 'Fatimah Zahra', 'P', 'Ula 2', 'Bpk. Suryadi', '628123456704', 1749000000, 1749000000, 'active', 1749000000),
  ('snt_05', 'psn_demo01', 'Umar Faruq', 'L', 'Ulya 1', 'Bpk. Bambang', '628123456705', 1749000000, 1749200000, 'active', 1749000000);

-- Attendance
INSERT OR IGNORE INTO attendance (id, pesantren_id, santri_id, tanggal, status, halaqah, created_at) VALUES
  ('att_01', 'psn_demo01', 'snt_01', '2026-06-06', 'hadir', 'Tahfidz Pagi', 1749200000),
  ('att_02', 'psn_demo01', 'snt_02', '2026-06-06', 'hadir', 'Tahfidz Pagi', 1749200000),
  ('att_03', 'psn_demo01', 'snt_03', '2026-06-06', 'izin', 'Tahfidz Pagi', 1749200000),
  ('att_04', 'psn_demo01', 'snt_04', '2026-06-06', 'alpa', 'Tahfidz Pagi', 1749200000),
  ('att_05', 'psn_demo01', 'snt_05', '2026-06-06', 'hadir', 'Tahfidz Pagi', 1749200000);

-- Kurikulum
INSERT OR IGNORE INTO kurikulum (id, pesantren_id, kitab, bab, pengampu, jadwal_hari, jam, status, created_at) VALUES
  ('kur_01', 'psn_demo01', 'Safinatun Najah', 'Bab Thaharah', 'Ustadz Fauzan', 'senin', '07.30', 'aktif', 1749200000),
  ('kur_02', 'psn_demo01', 'Tafsir Jalalain', 'Juz 1', 'KH. Ahmad Dahlan', 'rabu', '16.00', 'aktif', 1749200000),
  ('kur_03', 'psn_demo01', 'Hadits Arbain', 'Hadits 1-10', 'Ustadz Hamzah', 'jumat', '08.00', 'aktif', 1749200000);

-- Keuangan
INSERT OR IGNORE INTO keuangan (id, pesantren_id, jenis, arah, santri_id, keterangan, jumlah, tanggal, status, created_at) VALUES
  ('keu_01', 'psn_demo01', 'spp', 'masuk', 'snt_01', 'SPP Juni 2026', 350000, '2026-06-01', 'lunas', 1749200000),
  ('keu_02', 'psn_demo01', 'spp', 'masuk', 'snt_02', 'SPP Juni 2026', 350000, '2026-06-02', 'lunas', 1749200000),
  ('keu_03', 'psn_demo01', 'spp', 'masuk', 'snt_03', 'SPP Juni 2026', 350000, '2026-06-03', 'pending', 1749200000),
  ('keu_04', 'psn_demo01', 'infaq', 'masuk', NULL, 'Infaq Jumat', 1250000, '2026-06-05', 'lunas', 1749200000),
  ('keu_05', 'psn_demo01', 'pengeluaran', 'keluar', NULL, 'Beli kitab santri', 800000, '2026-06-04', 'lunas', 1749200000);

-- Donasi
INSERT OR IGNORE INTO donasi_campaign (id, pesantren_id, judul, deskripsi, target, terkumpul, status, created_at) VALUES
  ('dnc_01', 'psn_demo01', 'Pembangunan Asrama Putri', 'Bantu pembangunan asrama putri Pesantren Al-Hidayah', 150000000, 47500000, 'aktif', 1749200000),
  ('dnc_02', 'psn_demo01', 'Beasiswa Santri Yatim', 'Beasiswa untuk 20 santri yatim & dhuafa', 50000000, 31200000, 'aktif', 1749200000);

INSERT OR IGNORE INTO donasi_transaksi (id, pesantren_id, campaign_id, donatur, jumlah, metode, tanggal, created_at) VALUES
  ('dnt_01', 'psn_demo01', 'dnc_01', 'Hamba Allah', 5000000, 'duitku', '2026-06-05', 1749200000),
  ('dnt_02', 'psn_demo01', 'dnc_01', 'Bpk. Sulaiman', 2500000, 'duitku', '2026-06-04', 1749200000),
  ('dnt_03', 'psn_demo01', 'dnc_02', 'Ibu Khadijah', 1000000, 'duitku', '2026-06-03', 1749200000);

-- Jadwal
INSERT OR IGNORE INTO jadwal (id, pesantren_id, judul, jenis, tanggal, jam, lokasi, catatan, created_at) VALUES
  ('jdw_01', 'psn_demo01', 'Kajian Kitab Safinah', 'kajian', '2026-06-09', '07.30', 'Aula Utama', 'Bab Thaharah lanjutan', 1749200000),
  ('jdw_02', 'psn_demo01', 'Tadarus One Week One Juz', 'tadarus', '2026-06-08', '20.00', 'Masjid Pondok', 'Juz 5', 1749200000),
  ('jdw_03', 'psn_demo01', 'Haul & Khataman Akbar', 'event', '2026-06-15', '08.00', 'Lapangan Pondok', 'Undang wali santri', 1749200000);

-- Komunikasi
INSERT OR IGNORE INTO komunikasi (id, pesantren_id, channel, judul, pesan, penerima, jumlah_target, status, created_at) VALUES
  ('kom_01', 'psn_demo01', 'whatsapp', 'Reminder SPP Juni', 'Yth. Wali santri, mohon segera menyelesaikan SPP Juni 2026. Jazakumullah khairan.', 'semua_wali', 5, 'terkirim', 1749200000),
  ('kom_02', 'psn_demo01', 'whatsapp', 'Undangan Haul Akbar', 'Hadirilah Haul & Khataman Akbar pada 15 Juni 2026 pukul 08.00 di Lapangan Pondok.', 'semua_wali', 5, 'terkirim', 1749200000);

-- Agent runs (demo billing meter)
INSERT OR IGNORE INTO agent_run (id, pesantren_id, agent_id, prompt, output, tokens_used, cost_rupiah, status, created_at) VALUES
  ('agr_01', 'psn_demo01', 'A1', 'Ringkas absensi minggu ini', 'Tingkat kehadiran 80%, 1 santri alpa (Fatimah).', 180, 50, 'ok', 1749200000),
  ('agr_02', 'psn_demo01', 'A3', 'Rekap keuangan Juni', 'Total masuk Rp1.950.000, keluar Rp800.000.', 210, 50, 'ok', 1749200000);

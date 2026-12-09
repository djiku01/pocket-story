/* ============================================================
   REGISTRATION FORM - questions, chapters and flow
   Edit this file to add / change questions. No other code needs touching.

   Chapter fields
     id        unique name
     title     shown to the user
     showIf    (optional) { key:'rental_destination', equals:'domestic' }
               -> chapter only appears when that answer matches (this is the branching)
     meta      (optional) extra values saved with the answers (e.g. T&C version)
     questions list (a chapter with an empty list is skipped automatically)

   Question fields
     key       unique id. If "col" is set, saved in that database column,
               otherwise saved inside the "answers" JSON (no database change needed!)
     label, type, required, placeholder, hint, maxLength, minLength
     type      text | tel | email | instagram | textarea | number | date |
               select | choice (cards, pick one) | multi (checkboxes) |
               info (display-only html) | terms (must scroll to bottom) | confirm (one checkbox)
     showIf    (per question, optional) { key:'other_key', equals:'value' }
     min:'today' / minFrom:'other_date_key'   limits for date questions
     daterange  calendar with availability (start = key, end = endKey, duration auto-saved to durationKey, durationNote shown under it; unavailable dates come from the admin calendar)
     requires:'tnc_read'  confirm stays locked until that terms box was read
     agree:true / hideInTable:true   admin groups these in one 'Persetujuan T&C' column
     options   [{value,label,desc,icon}]  for select / choice / multi

   Example to add tomorrow (copy into the "domestic" chapter):
     {key:'pickup_date', label:'Tanggal ambil', type:'date', required:true},
   ============================================================ */
window.FORM_CONFIG = {
  chapters: [
    { id:'personal', title:'Informasi Pribadi', subtitle:'Data diri untuk keperluan penyewaan.',
      questions:[
        {key:'full_name', col:'full_name', label:'Nama Lengkap', type:'text', required:true, placeholder:'Sesuai KTP/identitas', maxLength:120, minLength:2, autocomplete:'name'},
        {key:'whatsapp', col:'whatsapp', label:'Nomor Kontak (WhatsApp)', type:'tel', required:true, placeholder:'08123456789', hint:'Kami menghubungi kamu lewat nomor ini.', autocomplete:'tel'},
        {key:'instagram', col:'instagram', label:'Username Instagram', type:'instagram', required:true, placeholder:'username', hint:'Tanpa tanda @.'},
        {key:'email', col:'email', label:'Alamat Email', type:'email', required:true, placeholder:'nama@email.com', maxLength:160, autocomplete:'email'},
        {key:'domicile', col:'domicile', label:'Domisili', type:'text', required:true, placeholder:'Kota / kabupaten tempat tinggal', maxLength:120, autocomplete:'address-level2'}
      ]},
    { id:'rental', title:'Jenis Sewa', subtitle:'Pilih tujuan pemakaian kamera. Pertanyaan selanjutnya menyesuaikan pilihanmu.',
      questions:[
        {key:'rental_destination', col:'rental_destination', label:'Tujuan Sewa', type:'choice', required:true, options:[
          {value:'domestic', label:'Dalam Negeri', desc:'Dipakai di dalam Indonesia. Mulai Rp115.000/hari.', icon:'🏝️'},
          {value:'international', label:'Luar Negeri', desc:'Dibawa ke luar negeri. Mulai Rp150.000/hari + deposit Rp1.000.000.', icon:'✈️'}]}
      ]},
    /* ---------- DOMESTIC FLOW (Chapter 3 - 6) ---------- */
    { id:'dom_details', title:'Detail Sewa', subtitle:'Kapan dan untuk apa kamu menyewa kamera?',
      showIf:{key:'rental_destination', equals:'domestic'},
      questions:[
        {key:'rental_start_date', endKey:'rental_end_date', startLabel:'Tanggal Mulai Sewa', endLabel:'Tanggal Selesai Sewa', label:'Pilih Tanggal Sewa', durationKey:'rental_duration', durationLabel:'Durasi Sewa', durationNote:'Durasi sudah termasuk hari pengambilan unit dan hari pengembalian. Pengembalian paling lambat pukul 23.00 (11:00 PM) pada tanggal selesai sewa.', type:'daterange', required:true, hint:'Untuk pemesanan H-2 sebelum tanggal yang mau dipilih. Tanggal bergaris merah sudah tidak tersedia. Sewa lebih dari 7 hari? Komunikasikan langsung dengan owner. Durasi dihitung otomatis dari tanggal yang kamu pilih.'},
        {key:'rental_purpose', label:'Keperluan Sewa', type:'select', required:true, options:[{value:'liburan', label:'Liburan'},{value:'konser', label:'Konser'},{value:'acara', label:'Acara Spesial'},{value:'vlog', label:'Vlog Harian'},{value:'konten', label:'Konten / Content Creation'},{value:'other', label:'Lainnya'}]},
        {key:'rental_purpose_other', label:'Sebutkan keperluan lainnya', type:'text', required:true, maxLength:120, showIf:{key:'rental_purpose', equals:'other'}}
      ]},
    { id:'dom_pickup', title:'Metode Ambil & Kembali', subtitle:'Bagaimana kamu mengambil dan mengembalikan kamera?',
      showIf:{key:'rental_destination', equals:'domestic'},
      questions:[
        {key:'pickup_method', label:'Metode Pengambilan (Pickup)', type:'choice', required:true, options:[{value:'self', label:'Self Pickup', desc:'Kamu mengambil unit sendiri.', icon:'🚶'},{value:'cod', label:'Meet Up / COD', desc:'Bertemu di titik yang disepakati.', icon:'🤝'}]},
        {key:'return_method', label:'Metode Pengembalian (Return)', type:'choice', required:true, options:[{value:'self', label:'Self Return', desc:'Kamu mengembalikan unit sendiri.', icon:'🚶'},{value:'cod', label:'Meet Up / COD', desc:'Bertemu di titik yang disepakati.', icon:'🤝'}]}
      ]},
    { id:'dom_payment', title:'Detail Pembayaran', subtitle:'Pilih metode pembayaran yang kamu inginkan.',
      showIf:{key:'rental_destination', equals:'domestic'},
      questions:[
        {key:'payment_method', label:'Metode Pembayaran', type:'choice', required:true, options:[{value:'bank', label:'Bank Transfer', icon:'🏦'},{value:'qris', label:'QRIS', icon:'📱'},{value:'dana', label:'DANA', icon:'💙'},{value:'gopay', label:'GoPay', icon:'💚'}]}
      ]},
    { id:'dom_agree', title:'Konfirmasi & Persetujuan', subtitle:'Baca harga serta syarat dan ketentuan, lalu konfirmasi persetujuanmu.',
      showIf:{key:'rental_destination', equals:'domestic'},
      meta:{tnc_version:'domestic-v1'},
      questions:[
        {key:'price_info', type:'info', html:"<h3>💸 DOMESTIC RENTAL PRICE CONFIRMATION</h3><p>Sebelum melanjutkan proses booking, mohon pastikan kamu sudah membaca dan memahami daftar harga serta syarat dan ketentuan penyewaan DJI Osmo Pocket 3 di Pocket Story.</p><h4>PRICE LIST — DOMESTIC RENTAL</h4><table class=\"pricetbl\"><tr><td>1 Day</td><td>Rp115.000</td></tr><tr><td>2 Days</td><td>Rp220.000</td></tr><tr><td>3 Days</td><td>Rp325.000</td></tr><tr><td>4 Days</td><td>Rp425.000</td></tr><tr><td>5 Days</td><td>Rp525.000</td></tr><tr><td>6 Days</td><td>Rp640.000</td></tr><tr><td>7 Days</td><td>Rp750.000</td></tr></table><p class=\"pnote\">Lebih dari 7 hari bisa komunikasi langsung dengan owner.</p><p><b>Security Deposit:</b> Tidak diperlukan.</p>"},
        {key:'tnc_read', label:'Syarat & Ketentuan Domestic Rental', type:'terms', required:true, hideInTable:true, hint:'Scroll sampai paling bawah untuk membuka kotak persetujuan.', html:"<h4>SYARAT &amp; KETENTUAN DOMESTIC RENTAL</h4><ol><li>Penyewa bertanggung jawab penuh atas unit kamera beserta seluruh kelengkapannya sejak unit diterima hingga dikembalikan dan selesai diperiksa oleh pihak Pocket Story.</li><li>Penyewa wajib memberikan data diri yang benar dan lengkap berupa nama, nomor HP aktif, alamat, serta instansi.</li><li>Penyewa wajib menyerahkan 2 (dua) identitas diri asli fisik yang masih berlaku (KTP/KTM/SIM) sebagai jaminan selama masa penyewaan. Pocket Story berhak menolak transaksi apabila data atau identitas yang diberikan tidak valid atau mencurigakan.</li><li>Penyewa wajib memeriksa kondisi fisik, fungsi, dan kelengkapan unit sebelum meninggalkan lokasi. Dengan membawa unit, penyewa dianggap telah menerima unit dalam kondisi baik dan lengkap berdasarkan hasil pemeriksaan bersama.</li><li>Pocket Story berhak mendokumentasikan kondisi fisik dan kelengkapan unit dalam bentuk foto maupun video sebelum dan sesudah masa penyewaan sebagai bukti apabila terjadi perselisihan.</li><li>Penyewa dilarang menyewakan kembali, meminjamkan, menggadaikan, mengalihkan, atau memindahtangankan unit kepada pihak lain tanpa persetujuan Pocket Story.</li><li>Penyewa wajib menjaga unit dari benturan, air, pasir, debu berlebihan, api, cairan, serta kondisi lainnya yang dapat menyebabkan kerusakan. Penyewa juga dilarang membongkar, memperbaiki, atau memodifikasi unit tanpa persetujuan Pocket Story.</li><li>Segala kerusakan maupun kehilangan unit dan aksesoris yang menjadi tanggung jawab penyewa wajib diganti sesuai nilai kerugian yang dapat dibuktikan oleh Pocket Story.</li><li>Apabila penyewa dengan sengaja membawa kabur unit, menggunakan identitas palsu, atau melakukan tindakan yang mengarah pada tindak pidana, penyewa wajib mengganti seluruh kerugian yang ditimbulkan dan Pocket Story berhak melaporkan kejadian tersebut kepada pihak yang berwenang.</li><li>Penyewa wajib membayar DP minimal 50% dari total biaya sewa sebagai tanda jadi pemesanan. Pelunasan wajib dilakukan sebelum atau pada saat unit diterima. Unit tidak dapat dibawa sebelum pembayaran dinyatakan lunas.</li><li>Pembatalan penyewaan (Cancel Booking) oleh penyewa mengakibatkan DP hangus dan tidak dapat dikembalikan, sepanjang sesuai dengan ketentuan hukum yang berlaku.</li><li>Penyewa wajib mengembalikan unit tepat waktu. Keterlambatan maupun perpanjangan durasi penyewaan wajib dikonfirmasi kepada Pocket Story dan dapat dikenakan biaya tambahan sesuai ketentuan yang telah disepakati.</li><li>Apabila pengambilan atau pengembalian unit dilakukan oleh pihak lain yang ditunjuk penyewa, seluruh risiko, tanggung jawab, dan kewajiban tetap berada pada penyewa yang terdaftar hingga unit selesai diperiksa oleh Pocket Story.</li><li>Domestic Rental hanya berlaku untuk penggunaan unit di wilayah Indonesia dan tidak memerlukan security deposit berupa uang. Identitas fisik yang dijadikan jaminan akan dikembalikan setelah pemeriksaan unit selesai. Data pribadi penyewa hanya digunakan untuk administrasi dan keamanan penyewaan serta tidak disebarluaskan, kecuali diwajibkan oleh hukum.</li><li>Dengan menyetujui perjanjian ini dan melakukan pembayaran DP maupun pelunasan, penyewa dianggap telah membaca, memahami, dan menyetujui seluruh syarat dan ketentuan Domestic Rental Pocket Story.</li></ol><div class=\"warn\"><b>⚠️ PENTING</b><br>Segala kerusakan maupun kehilangan akibat kelalaian penyewa menjadi tanggung jawab penyewa dan wajib diganti sesuai nilai kerugian yang dapat dibuktikan oleh Pocket Story.<br><br><b>MENYEWA = DIANGGAP TELAH MEMBACA, MEMAHAMI, DAN MENYETUJUI SELURUH SYARAT &amp; KETENTUAN YANG BERLAKU.</b></div>"},
        {key:'confirm_1', label:"Saya sudah membaca dan memahami daftar harga Domestic Rental, dan paham bahwa sewa lebih dari 7 hari harus dikomunikasikan langsung dengan owner.", type:'confirm', required:true, requires:'tnc_read', agree:true, hideInTable:true},
        {key:'confirm_2', label:"Saya bersedia menyerahkan 2 (dua) identitas asli fisik yang masih berlaku (KTP/KTM/SIM) sebagai jaminan, dan data diri yang saya isi adalah benar dan lengkap.", type:'confirm', required:true, requires:'tnc_read', agree:true, hideInTable:true},
        {key:'confirm_3', label:"Saya bertanggung jawab penuh atas unit beserta seluruh kelengkapannya, dan bersedia mengganti kerusakan atau kehilangan akibat kelalaian saya sesuai nilai kerugian yang dibuktikan oleh Pocket Story.", type:'confirm', required:true, requires:'tnc_read', agree:true, hideInTable:true},
        {key:'confirm_4', label:"Saya paham wajib membayar DP minimal 50% sebagai tanda jadi, pelunasan dilakukan sebelum atau saat unit diterima, dan jika saya membatalkan maka DP hangus dan tidak dapat dikembalikan.", type:'confirm', required:true, requires:'tnc_read', agree:true, hideInTable:true},
        {key:'confirm_5', label:"Saya akan mengembalikan unit tepat waktu, tidak akan menyewakan, meminjamkan, atau memindahtangankan unit, dan paham keterlambatan atau perpanjangan dapat dikenakan biaya tambahan.", type:'confirm', required:true, requires:'tnc_read', agree:true, hideInTable:true}
      ]},
    { id:'international', title:'Luar Negeri', subtitle:'Detail sewa luar negeri.',
      showIf:{key:'rental_destination', equals:'international'},
      questions:[ /* international questions go here (coming soon) */ ]}
  ]
};

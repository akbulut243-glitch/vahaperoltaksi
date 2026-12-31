/* ==========================================================================
   SarıYol Taksi — Tek Araçlı Kişisel Taksi Sitesi Başlangıç Verileri
   ========================================================================== */

(function (global) {
  function hoursAgo(h) {
    return new Date(Date.now() - h * 3600 * 1000).toISOString();
  }

  function daysAgo(d) {
    return new Date(Date.now() - d * 24 * 3600 * 1000).toISOString();
  }

  const FORUM_CATEGORIES = [
    { id: "tumu", name: "Tüm Konular", icon: "📋", desc: "Topluluktaki tüm güncel tartışmalar" },
    { id: "trafik", name: "Trafik & Güzergah", icon: "🛣️", desc: "Köprü, tünel ve alternatif yol tüyoları" },
    { id: "havalimani", name: "Havalimanı & Durak", icon: "✈️", desc: "İGA, Sabiha Gökçen ve durak bilgileri" },
    { id: "bakim", name: "Araç Bakım & Yakıt", icon: "🔧", desc: "Bakım, lastik ve yakıt tasarrufu sohbetleri" },
    { id: "anilar", name: "Yolcu Anıları & Tavsiye", icon: "💬", desc: "Güzel yolculuk hikayeleri ve öneriler" },
    { id: "kayip", name: "Kayıp Eşya İlanları", icon: "🎒", desc: "Araçta unutulan eşyalar için duyurular" },
    { id: "genel", name: "Genel Sohbet", icon: "🚖", desc: "Taksi kültürü ve serbest sohbet" }
  ];

  const PRESET_ROUTES = [
    { label: "Taksim → İstanbul Havalimanı", from: "Taksim Meydanı", to: "İstanbul Havalimanı (İGA)", km: 41, waitMin: 12, tolls: ["yss"] },
    { label: "Kadıköy → Sabiha Gökçen", from: "Kadıköy Rıhtım", to: "Sabiha Gökçen Havalimanı (SAW)", km: 35, waitMin: 10, tolls: [] },
    { label: "Beşiktaş → Kadıköy (Avrasya)", from: "Beşiktaş Meydan", to: "Kadıköy", km: 16, waitMin: 14, tolls: ["avrasya"] },
    { label: "Beşiktaş → Sultanahmet", from: "Beşiktaş", to: "Sultanahmet Meydanı", km: 9, waitMin: 8, tolls: [] },
    { label: "Üsküdar → Maslak", from: "Üsküdar İskele", to: "Maslak Plazalar", km: 17, waitMin: 15, tolls: ["kopru"] },
    { label: "Esenler Otogar → Bakırköy", from: "Büyük İstanbul Otogarı", to: "Bakırköy Özgürlük Meydanı", km: 12, waitMin: 6, tolls: [] }
  ];

  const TOLL_OPTIONS = [
    { id: "kopru", label: "15 Temmuz / FSM Köprüsü", price: 47 },
    { id: "avrasya", label: "Avrasya Tüneli", price: 225 },
    { id: "yss", label: "Kuzey Marmara / YSS Geçişi", price: 95 },
    { id: "osmangazi", label: "Osmangazi Köprüsü", price: 795 }
  ];

  const QUICK_REPLY_TEMPLATES = [
    "Nazik değerlendirmeniz ve beni tercih ettiğiniz için çok teşekkür ederim. Her zaman güvenli ve keyifli yolculuklar dilerim!",
    "Güzel sözleriniz beni çok mutlu etti. Bir sonraki yolculuğunuzda tekrar görüşmek dileğiyle!",
    "Geri bildiriminiz için teşekkürler. İlettiğiniz noktayı mutlaka dikkate alacağım, tekrar beklerim.",
    "Havalimanına sizi zamanında ve rahatça ulaştırabildiğim için mutluyum. İyi uçuşlar dilerim!"
  ];

  function createDefaultState() {
    return {
      theme: "light",
      currentUserId: "u_driver",
      siteSettings: {
        brandName: "Vahap Erol Taksi",
        brandSubtitle: "7/24 Güvenilir Tek Araç Özel Taksi",
        phone: "0532 555 34 34",
        whatsapp: "905325553434",
        email: "iletisim@vahaperoltaksi.com",
        plate: "34 TKS 1923",
        station: "Beşiktaş Merkez Taksi Durağı",
        address: "Beşiktaş Merkez Taksi Durağı, Barbaros Bulvarı No: 42, Beşiktaş / İstanbul",
        experienceYears: 14,
        bio: "14 yıldır kendi aracımla 7/24 güvenli, temiz ve güler yüzlü taksi hizmeti sunuyorum. Taksimetre şeffaflığı, temassız POS cihazı ve dakiklik her zaman önceliğimdir.",
        tariffs: {
          opening: 42,
          perKm: 28,
          minFare: 135,
          waitPerMin: 6.5
        }
      },
      // TEK ARAÇ BİLGİSİ
      vehicle: {
        name: "2024 Toyota Corolla Hybrid — Sarı Taksi",
        plate: "34 TKS 1923",
        year: "2024",
        fuel: "Hibrit (Sessiz & Ekonomik)",
        color: "Sarı Taksi",
        passengers: 4,
        luggage: 3,
        status: "Müsait", // Müsait | Yolcuda | Mola / Kapalı
        mainImage: "assets/images/fleet-yellow.jpg",
        photos: [
          "assets/images/fleet-yellow.jpg",
          "assets/images/taxi-interior.jpg",
          "assets/images/hero-taxi.jpg"
        ],
        features: [
          "Temassız POS Cihazı",
          "Çift Bölgeli Klima",
          "USB-C & Lightning Şarj",
          "Çocuk Koltuğu (Talebe Özel)",
          "Evcil Hayvan Dostu",
          "Günlük Ozon Hijyen",
          "Sigara İçilmeyen Kabin",
          "Geniş Bagaj"
        ],
        description: "Tek araç, tek şoför güvencesiyle her gün ozon temizliği yapılan, sigara kokusuz, sessiz hibrit motorlu ve %100 güncel taksimetreli şahsi sarı taksim. Şehir içi kısa mesafeden havalimanı ve şehirler arası özel yolculuklara kadar her zaman hazır."
      },
      users: [
        {
          id: "u_driver",
          name: "Vahap Erol",
          email: "vahap@vahaperoltaksi.com",
          phone: "0532 555 34 34",
          role: "admin",
          roleLabel: "Taksici / Site Sahibi",
          plate: "34 TKS 1923",
          vehicle: "2024 Toyota Corolla Hybrid Sarı Taksi",
          avatar: "assets/images/driver-avatar.jpg",
          bio: "Beşiktaş Merkez Durağı şoförü. 14 yıllık güvenli ve kesintisiz sürüş tecrübesi.",
          joinedAt: daysAgo(420)
        },
        {
          id: "u_passenger",
          name: "Selin Kaya",
          email: "selin.kaya@ornek.com",
          phone: "0533 412 88 90",
          role: "member",
          roleLabel: "Onaylı Yolcu",
          plate: "",
          vehicle: "",
          avatar: "",
          bio: "Sık seyahat eden, havalimanı transferlerini düzenli kullanan yolcu.",
          joinedAt: daysAgo(95)
        }
      ],
      reviews: [
        {
          id: "rev_1",
          authorId: "u_passenger",
          authorName: "Selin Kaya",
          rating: 5,
          subRatings: { cleanliness: 5, safety: 5, punctuality: 5, courtesy: 5 },
          route: "Beşiktaş → İstanbul Havalimanı",
          tripType: "Havalimanı Transfer",
          title: "Sabah 04:30 uçuşum için tam dakikasında kapıdaydı!",
          comment: "Bir gece önceden rezervasyon yapmıştım. Vahap Bey tam 04:25'te apartmanın önünde bekliyordu. Valizlerime yardım etti, araç pırıl pırıl ve mis gibi kokuyordu. Trafiksiz en kısa rotadan gidip tam saatinde terminale yetiştirdi. Kesinlikle gönül rahatlığıyla tavsiye ederim.",
          photos: ["assets/images/fleet-yellow.jpg"],
          helpfulCount: 14,
          createdAt: hoursAgo(5),
          replies: [
            {
              id: "rep_1",
              authorId: "u_driver",
              authorName: "Vahap Erol",
              authorRole: "Taksici / Site Sahibi",
              isOfficial: true,
              text: "Çok teşekkür ederim Selin Hanım, uçuşunuza rahatça yetişebilmenize çok sevindim. Her zaman beklerim, iyi yolculuklar!",
              createdAt: hoursAgo(3)
            }
          ]
        },
        {
          id: "rev_2",
          authorId: "guest_1",
          authorName: "Emre Arslan",
          rating: 5,
          subRatings: { cleanliness: 5, safety: 5, punctuality: 5, courtesy: 5 },
          route: "Kadıköy → Sabiha Gökçen",
          tripType: "Havalimanı Transfer",
          title: "Ailecek 3 bavul ve çocuk koltuğuyla sıfır stres",
          comment: "Corolla'nın bagajı 3 büyük valizimizi rahatça aldı. Önceden rica ettiğimiz çocuk koltuğu hazır takılıydı. Son derece kibar ve sakin sürüş oldu. Kredi kartı ile anında ödeme yapıp fişimizi aldık.",
          photos: ["assets/images/taxi-interior.jpg"],
          helpfulCount: 9,
          createdAt: hoursAgo(11),
          replies: []
        },
        {
          id: "rev_3",
          authorId: "guest_2",
          authorName: "Zeynep Aksoy",
          rating: 4,
          subRatings: { cleanliness: 5, safety: 5, punctuality: 4, courtesy: 5 },
          route: "Nişantaşı → Üsküdar",
          tripType: "Şehir İçi",
          title: "Araç tertemizdi, akşam trafiğine rağmen çok sabırlıydı",
          comment: "Köprü girişinde yoğun trafik vardı ama Vahap Bey alternatif ara yoldan 15 dakika kazandırdı. Aracın iç temizliği ve klima ayarı çok iyiydi. Sadece yoğun saatte 4 dakika geç ulaştı ama bilgilendirme mesajı attığı için hiç sorun olmadı.",
          photos: [],
          helpfulCount: 6,
          createdAt: daysAgo(1),
          replies: []
        },
        {
          id: "rev_4",
          authorId: "guest_3",
          authorName: "Caner Yıldız",
          rating: 5,
          subRatings: { cleanliness: 5, safety: 5, punctuality: 5, courtesy: 5 },
          route: "Taksim → Bakırköy",
          tripType: "Şehir İçi",
          title: "Kedimle veterinere giderken harika ilgilendi",
          comment: "Taşıma kutusunda kedimle binmem gerekiyordu, birçok taksi almak istememişti. Vahap Bey hiç tereddüt etmeden aldı, klimayı kedim üşümesin diye özenle ayarladı. Gerçekten örnek bir esnaf anlayışı.",
          photos: [],
          helpfulCount: 19,
          createdAt: daysAgo(2),
          replies: [
            {
              id: "rep_2",
              authorId: "u_driver",
              authorName: "Vahap Erol",
              authorRole: "Taksici / Site Sahibi",
              isOfficial: true,
              text: "Can dostlarımız aracımda her zaman baş tacıdır Caner Bey. Minik dostunuza acil şifalar dilerim!",
              createdAt: daysAgo(2)
            }
          ]
        },
        {
          id: "rev_5",
          authorId: "guest_4",
          authorName: "Merve Çelik",
          rating: 5,
          subRatings: { cleanliness: 5, safety: 5, punctuality: 5, courtesy: 5 },
          route: "Beşiktaş → Maslak",
          tripType: "Şehir İçi",
          title: "Unuttuğum telefonumu 20 dakikada geri getirdi!",
          comment: "Toplantıya telaşla inerken telefonum arka koltukta kalmış. Numarasını aradım, 20 dakika geçmeden bizzat plazanın kapısına kadar getirip teslim etti. Güvenilirlik kelimesinin karşılığı!",
          photos: [],
          helpfulCount: 27,
          createdAt: daysAgo(4),
          replies: [
            {
              id: "rep_3",
              authorId: "u_driver",
              authorName: "Vahap Erol",
              authorRole: "Taksici / Site Sahibi",
              isOfficial: true,
              text: "Emanetiniz emanetimdir Merve Hanım, her yolculuk sonrası arka koltuğu mutlaka kontrol ediyorum. Geçmiş olsun!",
              createdAt: daysAgo(4)
            }
          ]
        },
        {
          id: "rev_6",
          authorId: "guest_5",
          authorName: "Burak Şahin",
          rating: 5,
          subRatings: { cleanliness: 5, safety: 4, punctuality: 5, courtesy: 5 },
          route: "Levent → Avrasya → Kadıköy",
          tripType: "Gece Yolculuğu",
          title: "Ücret hesaplayıcıdaki tutarla kuruşu kuruşuna aynı çıktı",
          comment: "Yola çıkmadan sitedeki ücret hesaplayıcıyı kullandım, taksimetre açılışından bitişine kadar şeffaf bir yolculuk oldu. Fişimi de kurumsal gider için aldım.",
          photos: [],
          helpfulCount: 8,
          createdAt: daysAgo(6),
          replies: [
            {
              id: "rep_4",
              authorId: "u_driver",
              authorName: "Vahap Erol",
              authorRole: "Taksici / Site Sahibi",
              isOfficial: true,
              text: "Şeffaf fiyatlandırma en büyük önceliğim Burak Bey. Bizi tercih ettiğiniz için teşekkür ederim!",
              createdAt: daysAgo(5)
            }
          ]
        }
      ],
      forumTopics: [
        {
          id: "top_1",
          category: "havalimani",
          title: "İstanbul Havalimanı (İGA) ve Sabiha Gökçen Karşılama & Çıkış Kapısı Rehberi (2026 Güncel)",
          content: "Merhaba değerli yolcularım ve meslektaşlarım,\n\nHavalimanından taksiyle çıkış yaparken zaman kaybetmemek için küçük ama çok faydalı bir rehber hazırladım:\n\n1. İGA Gelen Yolcu katında 9. ve 13. kapılar taksi buluşması için en hızlı noktalardır.\n2. Uçuş numaranızı rezervasyon sırasında paylaşırsanız rötar durumunda iniş saatinizi canlı takip ediyorum.\n3. Valizleriniz fazlaysa önceden belirtmeniz yeterli, bagaj düzenini önceden ayarlıyorum.\n\nSizin de havalimanı yolculuklarında eklemek istediğiniz tüyolar varsa aşağıya yazabilirsiniz!",
          authorId: "u_driver",
          authorName: "Vahap Erol",
          authorRole: "Taksici / Site Sahibi",
          pinned: true,
          tags: ["İGA", "Sabiha Gökçen", "Rehber", "Havalimanı"],
          photos: ["assets/images/hero-taxi.jpg"],
          likes: 34,
          views: 412,
          createdAt: daysAgo(5),
          replies: [
            {
              id: "frep_1",
              authorId: "u_passenger",
              authorName: "Selin Kaya",
              authorRole: "Onaylı Yolcu",
              isOfficial: false,
              text: "Özellikle 13. kapı tavsiyesi hayat kurtarıyor, geçen hafta 2 dakikada araca bindim. Teşekkürler Vahap Bey!",
              photos: [],
              createdAt: daysAgo(4)
            }
          ]
        },
        {
          id: "top_2",
          category: "trafik",
          title: "Akşam 17:30 – 19:30 arası Beşiktaş'tan Anadolu Yakası'na en hızlı geçiş hangisi?",
          content: "Her gün karşıya geçen yolcularım ve şoför dostlarım, son 2 haftadır 15 Temmuz Köprüsü girişi Zincirlikuyu'dan itibaren kilitleniyor. Sizce bu saatlerde Dolmabahçe üzerinden Avrasya Tüneli mi yoksa sahilden Bebek-FSM bağlantısı mı daha mantıklı? Tecrübelerinizi paylaşır mısınız?",
          authorId: "u_driver",
          authorName: "Vahap Erol",
          authorRole: "Taksici / Site Sahibi",
          pinned: false,
          tags: ["Trafik", "Avrasya Tüneli", "Köprü", "Beşiktaş"],
          photos: ["assets/images/hero-taxi.jpg"],
          likes: 18,
          views: 229,
          createdAt: daysAgo(2),
          replies: [
            {
              id: "frep_3",
              authorId: "u_passenger",
              authorName: "Selin Kaya",
              authorRole: "Onaylı Yolcu",
              isOfficial: false,
              text: "18:00'den sonra tünel ücretiyle bile Avrasya Tüneli net 25-30 dakika kazandırıyor. Yağmurlu günlerde FSM daha akıcı oluyor.",
              photos: [],
              createdAt: daysAgo(2)
            }
          ]
        },
        {
          id: "top_3",
          category: "bakim",
          title: "2024 Corolla Hybrid taksimle 6 aylık yakıt tüketimi ve bakım deneyimlerim",
          content: "6 aydır Toyota Corolla Hybrid aracımla günlük ortalama 240 km şehir içi yapıyorum. Ortalama tüketimim klima açıkken bile 4.6 litre civarında sabitlendi. Fren balataları rejeneratif frenleme sayesinde neredeyse hiç aşınmıyor. Merak eden arkadaşların sorularını yanıtlayabilirim.",
          authorId: "u_driver",
          authorName: "Vahap Erol",
          authorRole: "Taksici / Site Sahibi",
          pinned: false,
          tags: ["Hibrit", "Yakıt Tasarrufu", "Araç Bakımı"],
          photos: ["assets/images/fleet-yellow.jpg"],
          likes: 26,
          views: 318,
          createdAt: daysAgo(3),
          replies: [
            {
              id: "frep_4",
              authorId: "guest_drv",
              authorName: "Hakan Öztürk",
              authorRole: "Taksi Şoförü",
              isOfficial: false,
              text: "Periyodik 15 bin bakımında yetkili servis ne kadar tuttu Vahap abi? Batarya soğutma filtresini kaç binde temizletiyorsun?",
              photos: [],
              createdAt: daysAgo(2)
            }
          ]
        },
        {
          id: "top_4",
          category: "anilar",
          title: "Yağmurlu gecede acil hastaneye yetiştirdiğim anne adayından gelen güzel haber",
          content: "Geçen salı gece 02:15'te sağanak yağmurda arayan genç bir çifti 11 dakikada hastaneye yetiştirdim. Bu sabah bebek çikolatasıyla ziyaretime geldiler. Bu mesleğin en güzel yanı işte böyle anlarda insanların hayatına dokunabilmek!",
          authorId: "u_driver",
          authorName: "Vahap Erol",
          authorRole: "Taksici / Site Sahibi",
          pinned: false,
          tags: ["Yolcu Anısı", "İstanbul", "İyilik"],
          photos: [],
          likes: 47,
          views: 510,
          createdAt: daysAgo(4),
          replies: [
            {
              id: "frep_5",
              authorId: "u_passenger",
              authorName: "Selin Kaya",
              authorRole: "Onaylı Yolcu",
              isOfficial: false,
              text: "Okurken yüzümde kocaman bir gülümseme oluştu, iyi ki sizin gibi işini severek yapan taksiciler var!",
              photos: [],
              createdAt: daysAgo(3)
            }
          ]
        },
        {
          id: "top_5",
          category: "kayip",
          title: "[BULUNDU] 34 TKS 1923 plakalı aracımda unutulan lacivert şemsiye ve kulaklık kutusu",
          content: "Dün akşam 20:30 civarı Beşiktaş - Etiler güzergahında aracımda unutulan lacivert katlanabilir şemsiye ve beyaz kablosuz kulaklık kutusunu güvenle muhafaza ediyorum. Sahibi telefonumdan ya da buradan ulaşabilir.",
          authorId: "u_driver",
          authorName: "Vahap Erol",
          authorRole: "Taksici / Site Sahibi",
          pinned: false,
          tags: ["Kayıp Eşya", "Beşiktaş", "Etiler"],
          photos: [],
          likes: 15,
          views: 164,
          createdAt: hoursAgo(18),
          replies: []
        },
        {
          id: "top_6",
          category: "genel",
          title: "Araç içi müşteri memnuniyetini artıran küçük dokunuşlar neler?",
          content: "Sizce bir taksiye bindiğinizde en çok neye dikkat ediyorsunuz? Temiz koku, telefon şarj kablosu, düşük sesli müzik, temassız POS cihazı... Fikirlerinizi merak ediyorum!",
          authorId: "u_passenger",
          authorName: "Selin Kaya",
          authorRole: "Onaylı Yolcu",
          pinned: false,
          tags: ["Kalite", "Öneri", "Anket"],
          photos: ["assets/images/taxi-interior.jpg"],
          likes: 21,
          views: 245,
          createdAt: daysAgo(1),
          replies: [
            {
              id: "frep_6",
              authorId: "u_driver",
              authorName: "Vahap Erol",
              authorRole: "Taksici / Site Sahibi",
              isOfficial: true,
              text: "Geri bildirimlere göre ilk 3 sırada: 1) Sigara kokmayan temiz araç, 2) Emniyet kemeri ve sakin sürüş, 3) Temassız kart ödemesi yer alıyor.",
              photos: [],
              createdAt: hoursAgo(20)
            }
          ]
        }
      ],
      gallery: [
        {
          id: "gal_1",
          title: "Boğaz Hattında Gün Batımı Nöbeti",
          category: "Şehir & İstanbul",
          description: "İstanbul sahil yolunda akşam vardiyasına hazırlanan 34 TKS 1923 aracım.",
          image: "assets/images/hero-taxi.jpg",
          uploaderName: "Vahap Erol",
          likes: 42,
          createdAt: daysAgo(6)
        },
        {
          id: "gal_2",
          title: "2024 Hybrid Sarı Taksim",
          category: "Aracım",
          description: "Günlük temizliği tamamlanmış, pırıl pırıl şehir içi hibrit aracım.",
          image: "assets/images/fleet-yellow.jpg",
          uploaderName: "Vahap Erol",
          likes: 31,
          createdAt: daysAgo(5)
        },
        {
          id: "gal_3",
          title: "Ozon Temizliği Sonrası İç Kabin",
          category: "İç Mekan",
          description: "Her vardiya öncesi dezenfekte edilen deri koltuklar ve dijital taksimetre.",
          image: "assets/images/taxi-interior.jpg",
          uploaderName: "Vahap Erol",
          likes: 29,
          createdAt: daysAgo(3)
        },
        {
          id: "gal_4",
          title: "Güler Yüzle Direksiyon Başında",
          category: "Şoför & Durak",
          description: "14 yıldır aynı özen ve saygıyla hizmetinizdeyim.",
          image: "assets/images/driver-avatar.jpg",
          uploaderName: "Vahap Erol",
          likes: 51,
          createdAt: daysAgo(1)
        }
      ],
      mediaLibrary: [
        { id: "med_1", title: "Boğaz Gün Batımı Taksi", category: "Şehir & İstanbul", target: "Galeri", dataUrl: "assets/images/hero-taxi.jpg", sizeKB: 210, uploadedBy: "Vahap Erol", createdAt: daysAgo(6) },
        { id: "med_2", title: "2024 Sarı Hybrid Taksim", category: "Aracım", target: "Araç Fotoğrafı", dataUrl: "assets/images/fleet-yellow.jpg", sizeKB: 185, uploadedBy: "Vahap Erol", createdAt: daysAgo(5) },
        { id: "med_3", title: "Temiz Kabin İç Görünüm", category: "İç Mekan", target: "Araç Fotoğrafı", dataUrl: "assets/images/taxi-interior.jpg", sizeKB: 172, uploadedBy: "Vahap Erol", createdAt: daysAgo(3) },
        { id: "med_4", title: "Vahap Erol Profil", category: "Şoför & Durak", target: "Profil", dataUrl: "assets/images/driver-avatar.jpg", sizeKB: 140, uploadedBy: "Vahap Erol", createdAt: daysAgo(1) }
      ],
      bookings: [
        {
          id: "bk_1",
          customerName: "Deniz Karahan",
          phone: "0536 811 22 44",
          from: "Nişantaşı Valikonağı Cd.",
          to: "İstanbul Havalimanı (İGA)",
          tripType: "Havalimanı Transfer",
          dateTime: "2027-01-02 06:30",
          passengers: 2,
          notes: "2 büyük valiz var, temassız kart ile ödenecek.",
          estimatedPrice: 1360,
          status: "Beklemede",
          createdAt: hoursAgo(2)
        },
        {
          id: "bk_2",
          customerName: "Okan Tunç",
          phone: "0542 309 17 65",
          from: "Kadıköy Bağdat Caddesi",
          to: "Sabiha Gökçen Havalimanı",
          tripType: "Havalimanı Transfer",
          dateTime: "2027-01-01 14:00",
          passengers: 3,
          notes: "Çocuk koltuğu rica ediyorum.",
          estimatedPrice: 1087,
          status: "Onaylandı",
          createdAt: hoursAgo(9)
        },
        {
          id: "bk_3",
          customerName: "Selin Kaya",
          phone: "0533 412 88 90",
          from: "Beşiktaş Barbaros Bulvarı",
          to: "Levent Metrocity",
          tripType: "Şehir İçi",
          dateTime: "2026-12-30 09:15",
          passengers: 1,
          notes: "",
          estimatedPrice: 215,
          status: "Tamamlandı",
          createdAt: daysAgo(1)
        }
      ],
      lostItems: [
        {
          id: "lst_1",
          reporterName: "Kerem Polat",
          phone: "0534 220 91 12",
          route: "Taksim → Mecidiyeköy",
          date: "2026-12-30",
          itemDesc: "Siyah deri kartlık (içinde İstanbulkart ve kimlik var)",
          status: "İnceleniyor",
          createdAt: hoursAgo(14)
        },
        {
          id: "lst_2",
          reporterName: "Elif Demirci",
          phone: "0537 998 43 21",
          route: "Beşiktaş → Etiler",
          date: "2026-12-30",
          itemDesc: "Lacivert katlanabilir şemsiye",
          status: "Bulundu & Teslim Bekliyor",
          createdAt: hoursAgo(20)
        }
      ]
    };
  }

  global.SariYolData = {
    FORUM_CATEGORIES,
    PRESET_ROUTES,
    TOLL_OPTIONS,
    QUICK_REPLY_TEMPLATES,
    createDefaultState
  };
})(window);

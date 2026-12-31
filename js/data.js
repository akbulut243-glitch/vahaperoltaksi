/* ==========================================================================
   Vahap Erol Taksi — Doğal Türkçe İçerik & Tek Araç Veri Modeli
   ========================================================================== */

(function (global) {
  function hoursAgo(h) {
    return new Date(Date.now() - h * 3600 * 1000).toISOString();
  }

  function daysAgo(d) {
    return new Date(Date.now() - d * 24 * 3600 * 1000).toISOString();
  }

  const FORUM_CATEGORIES = [
    { id: "tumu", name: "Tüm Başlıklar", icon: "messages", desc: "Topluluktaki tüm güncel konular" },
    { id: "trafik", name: "Trafik & Güzergah", icon: "route", desc: "Köprü, tünel ve saatlik yol durumu notları" },
    { id: "havalimani", name: "Havalimanı & Durak", icon: "plane", desc: "İGA, Sabiha Gökçen çıkış kapıları ve durak bilgisi" },
    { id: "bakim", name: "Araç Bakımı & Yakıt", icon: "wrench", desc: "Hibrit tüketim, lastik ve periyodik bakım deneyimleri" },
    { id: "anilar", name: "Yolculuk Notları", icon: "message", desc: "Şehir içi yolculuklardan kısa paylaşımlar" },
    { id: "kayip", name: "Kayıp Eşya", icon: "briefcase", desc: "Araçta unutulan eşyalar için duyuru panosu" },
    { id: "genel", name: "Serbest Sohbet", icon: "users", desc: "İstanbul ulaşımı ve genel sohbet" }
  ];

  const PRESET_ROUTES = [
    { label: "Taksim – İstanbul Havalimanı", from: "Taksim Meydanı", to: "İstanbul Havalimanı (İGA)", km: 41, waitMin: 12, tolls: ["yss"] },
    { label: "Kadıköy – Sabiha Gökçen", from: "Kadıköy Rıhtım", to: "Sabiha Gökçen (SAW)", km: 35, waitMin: 10, tolls: [] },
    { label: "Beşiktaş – Kadıköy (Avrasya)", from: "Beşiktaş Meydan", to: "Kadıköy", km: 16, waitMin: 14, tolls: ["avrasya"] },
    { label: "Beşiktaş – Sultanahmet", from: "Beşiktaş", to: "Sultanahmet", km: 9, waitMin: 8, tolls: [] },
    { label: "Üsküdar – Maslak", from: "Üsküdar İskele", to: "Maslak", km: 17, waitMin: 15, tolls: ["kopru"] },
    { label: "Esenler Otogar – Bakırköy", from: "Esenler Otogar", to: "Bakırköy Meydan", km: 12, waitMin: 6, tolls: [] }
  ];

  const TOLL_OPTIONS = [
    { id: "kopru", label: "15 Temmuz / FSM Köprüsü", price: 47 },
    { id: "avrasya", label: "Avrasya Tüneli", price: 225 },
    { id: "yss", label: "Kuzey Marmara / YSS", price: 95 },
    { id: "osmangazi", label: "Osmangazi Köprüsü", price: 795 }
  ];

  const QUICK_REPLY_TEMPLATES = [
    "Değerlendirmeniz için teşekkür ederim. Tekrar görüşmek dileğiyle, iyi günler.",
    "Güzel yorumunuz için sağ olun, bir sonraki yolculuğunuzda da beklerim.",
    "Geri bildiriminizi dikkate alıyorum, paylaştığınız için teşekkürler.",
    "Uçuşunuza rahatça yetişebilmenize sevindim, hayırlı yolculuklar dilerim."
  ];

  function createDefaultState() {
    return {
      theme: "light",
      auth: {
        // Salted SHA-256 digest of panel credentials (plaintext is never stored)
        credentialHash: "bff00d239376a8087d9451ea1515bbf3bdc346a3adc63bb0386d94ec26f83ed8"
      },
      currentUserId: "u_guest",
      siteSettings: {
        brandName: "Vahap Erol Taksi",
        brandSubtitle: "Beşiktaş • Tek Araç Özel Taksi",
        phone: "0532 555 34 34",
        whatsapp: "905325553434",
        email: "iletisim@vahaperoltaksi.com",
        plate: "34 TKS 1923",
        station: "Beşiktaş Merkez Taksi Durağı",
        address: "Barbaros Bulvarı No: 42, Beşiktaş / İstanbul",
        experienceYears: 14,
        bio: "14 yıldır aynı özenle kendi aracımla Beşiktaş ve İstanbul genelinde çalışıyorum. Şehir içi, erken saat havalimanı ve planlı şehirler arası yolculuklar için doğrudan bana ulaşabilirsiniz.",
        tariffs: {
          opening: 42,
          perKm: 28,
          minFare: 135,
          waitPerMin: 6.5
        }
      },
      vehicle: {
        name: "2024 Toyota Corolla Hybrid",
        plate: "34 TKS 1923",
        year: "2024",
        fuel: "Benzin / Hibrit",
        color: "Sarı Taksi",
        passengers: 4,
        luggage: 3,
        status: "Müsait",
        mainImage: "assets/images/fleet-yellow.jpg",
        photos: [
          "assets/images/fleet-yellow.jpg",
          "assets/images/taxi-interior.jpg",
          "assets/images/hero-taxi.jpg"
        ],
        features: [
          "Temassız POS Cihazı",
          "Çift Bölgeli Klima",
          "USB-C / Lightning Şarj",
          "Talebe Özel Çocuk Koltuğu",
          "Evcil Hayvan Kabulü",
          "Sigara İçilmeyen Kabin",
          "Günlük İç Temizlik",
          "Geniş Bagaj"
        ],
        description: "Araç içi sigara içilmez, her sabah vardiya öncesi temizlik ve havalandırma yapılır. Hibrit motor sayesinde şehir içinde sessiz bir yolculuk sunar; arka koltukta USB şarj ve araçta temassız POS cihazı hazırdır."
      },
      users: [
        {
          id: "u_driver",
          name: "Vahap Erol",
          email: "vahap@vahaperoltaksi.com",
          phone: "0532 555 34 34",
          role: "admin",
          roleLabel: "Şoför / Site Sahibi",
          plate: "34 TKS 1923",
          vehicle: "2024 Toyota Corolla Hybrid",
          avatar: "assets/images/driver-avatar.jpg",
          bio: "Beşiktaş merkezli, 14 yıllık ticari sürücü. Erken saat havalimanı ve şehir içi düzenli ulaşım.",
          joinedAt: daysAgo(420)
        },
        {
          id: "u_passenger",
          name: "Pınar Özkan",
          email: "pinar.ozkan@ornek.com",
          phone: "0533 412 88 90",
          role: "member",
          roleLabel: "Kayıtlı Yolcu",
          plate: "",
          vehicle: "",
          avatar: "",
          bio: "İş seyahatleri için sık sık havalimanı ulaşımı kullanan yolcu.",
          joinedAt: daysAgo(95)
        }
      ],
      reviews: [
        {
          id: "rev_1",
          authorId: "u_passenger",
          authorName: "Pınar Özkan",
          rating: 5,
          subRatings: { cleanliness: 5, safety: 5, punctuality: 5, courtesy: 5 },
          route: "Beşiktaş – İstanbul Havalimanı",
          tripType: "Havalimanı Transfer",
          title: "Sabah 04:30 uçuşuna tam vaktinde gelindi",
          comment: "Bir akşam önce arayıp saat 04:30 için sözleşmiştik. Vahap Bey 04:25'te kapıdaydı, valizleri bagaja yerleştirmeme yardımcı oldu. Araç temiz ve sessizdi, trafiğe takılmadan zamanında terminale bıraktı.",
          photos: ["assets/images/fleet-yellow.jpg"],
          helpfulCount: 11,
          createdAt: hoursAgo(6),
          replies: [
            {
              id: "rep_1",
              authorId: "u_driver",
              authorName: "Vahap Erol",
              authorRole: "Şoför / Site Sahibi",
              isOfficial: true,
              text: "Teşekkür ederim Pınar Hanım, uçuşunuza rahat yetişmenize sevindim. İyi yolculuklar dilerim.",
              createdAt: hoursAgo(4)
            }
          ]
        },
        {
          id: "rev_2",
          authorId: "guest_1",
          authorName: "Serkan Doğan",
          rating: 5,
          subRatings: { cleanliness: 5, safety: 5, punctuality: 5, courtesy: 5 },
          route: "Kadıköy – Sabiha Gökçen",
          tripType: "Havalimanı Transfer",
          title: "Üç bavul ve çocuk koltuğuyla rahat geçtik",
          comment: "Önceden çocuk koltuğu rica etmiştik, takılı halde geldi. Bagaja üç büyük valiz sığdı. Sakin sürüşü ve kartla ödeme kolaylığı için teşekkürler.",
          photos: ["assets/images/taxi-interior.jpg"],
          helpfulCount: 7,
          createdAt: hoursAgo(14),
          replies: []
        },
        {
          id: "rev_3",
          authorId: "guest_2",
          authorName: "Nilüfer Karaca",
          rating: 4,
          subRatings: { cleanliness: 5, safety: 5, punctuality: 4, courtesy: 5 },
          route: "Nişantaşı – Üsküdar",
          tripType: "Şehir İçi",
          title: "Akşam trafiğinde sakin sürüş, temiz kabin",
          comment: "Köprü girişinde yoğunluk vardı ama ara yollardan iyi idare etti. Aracın içi sigara kokmuyordu, klima ayarı yerindeydi. Yoğunluktan dolayı gelişi 4-5 dakika uzadı ama önceden haber verdi.",
          photos: [],
          helpfulCount: 5,
          createdAt: daysAgo(1),
          replies: []
        },
        {
          id: "rev_4",
          authorId: "guest_3",
          authorName: "Tolga Eren",
          rating: 5,
          subRatings: { cleanliness: 5, safety: 5, punctuality: 5, courtesy: 5 },
          route: "Taksim – Bakırköy",
          tripType: "Şehir İçi",
          title: "Kedimle veterinere giderken sorun çıkarmadı",
          comment: "Taşıma kutusuyla iki taksi durmadı, Vahap Bey'i aradım beş dakikada geldi. Hiç sorun etmeden aldı, dönüş için de telefonunu kaydettim.",
          photos: [],
          helpfulCount: 16,
          createdAt: daysAgo(2),
          replies: [
            {
              id: "rep_2",
              authorId: "u_driver",
              authorName: "Vahap Erol",
              authorRole: "Şoför / Site Sahibi",
              isOfficial: true,
              text: "Rica ederim Tolga Bey, taşıma kutusu olduğu sürece hiç problem değil. Geçmiş olsun.",
              createdAt: daysAgo(2)
            }
          ]
        },
        {
          id: "rev_5",
          authorId: "guest_4",
          authorName: "Gülşah Bilgin",
          rating: 5,
          subRatings: { cleanliness: 5, safety: 5, punctuality: 5, courtesy: 5 },
          route: "Beşiktaş – Maslak",
          tripType: "Şehir İçi",
          title: "Arka koltukta unuttuğum telefonu geri getirdi",
          comment: "Toplantıya geç kalınca inerken telefonum koltukta kalmış. Durağı aradım, yirmi dakika sonra iş yerinin önüne kadar getirip teslim etti. Çok teşekkür ediyorum.",
          photos: [],
          helpfulCount: 23,
          createdAt: daysAgo(4),
          replies: [
            {
              id: "rep_3",
              authorId: "u_driver",
              authorName: "Vahap Erol",
              authorRole: "Şoför / Site Sahibi",
              isOfficial: true,
              text: "Ne demek Gülşah Hanım, yolcu indikten sonra arkaya bakmayı alışkanlık edindik. Tekrar geçmiş olsun.",
              createdAt: daysAgo(4)
            }
          ]
        },
        {
          id: "rev_6",
          authorId: "guest_5",
          authorName: "Oğuzhan Çetin",
          rating: 5,
          subRatings: { cleanliness: 5, safety: 4, punctuality: 5, courtesy: 5 },
          route: "Levent – Avrasya – Kadıköy",
          tripType: "Gece Yolculuğu",
          title: "Hesaplayıcıdaki tutarla taksimetre neredeyse birebir",
          comment: "Çıkmadan sitedeki taksimetre hesaplayıcıya bakmıştım, geçiş ücretiyle birlikte aşağı yukarı aynı tutar çıktı. Fişi de temassız ödemeden hemen sonra verdi.",
          photos: [],
          helpfulCount: 6,
          createdAt: daysAgo(6),
          replies: [
            {
              id: "rep_4",
              authorId: "u_driver",
              authorName: "Vahap Erol",
              authorRole: "Şoför / Site Sahibi",
              isOfficial: true,
              text: "Sağ olun Oğuzhan Bey, tarifeyi güncel tutmaya özen gösteriyorum. İyi çalışmalar.",
              createdAt: daysAgo(5)
            }
          ]
        }
      ],
      forumTopics: [
        {
          id: "top_1",
          category: "havalimani",
          title: "İstanbul Havalimanı (İGA) çıkışında taksiyle en hızlı buluşma kapıları",
          content: "Havalimanından şehre dönerken zaman kaybetmemek için birkaç kısa not:\n\n1. Gelen yolcu katında 9. ve 13. kapılar araç yanaşması açısından genelde daha rahat oluyor.\n2. Uçuş numarasını önceden yazarsanız olası rötarları iniş saatine göre takip ediyorum.\n3. İkiden fazla büyük valiz varsa rezervasyon notuna eklemeniz yeterli.\n\nSizin de havalimanı çıkışlarında işinize yarayan notlar varsa altına ekleyebilirsiniz.",
          authorId: "u_driver",
          authorName: "Vahap Erol",
          authorRole: "Şoför / Site Sahibi",
          pinned: true,
          tags: ["İGA", "Havalimanı", "Rehber"],
          photos: ["assets/images/hero-taxi.jpg"],
          likes: 28,
          views: 342,
          createdAt: daysAgo(5),
          replies: [
            {
              id: "frep_1",
              authorId: "u_passenger",
              authorName: "Pınar Özkan",
              authorRole: "Kayıtlı Yolcu",
              isOfficial: false,
              text: "13. kapı gerçekten çok fark ediyor, geçen hafta bagajdan çıktıktan üç dakika sonra yola çıktık.",
              photos: [],
              createdAt: daysAgo(4)
            }
          ]
        },
        {
          id: "top_2",
          category: "trafik",
          title: "Akşam 18:00 civarı Beşiktaş'tan Anadolu Yakası'na Avrasya mı FSM mi?",
          content: "Son iki haftadır Zincirlikuyu bağlantısı 17:30'dan itibaren oldukça ağırlaşıyor. Bu saat diliminde sahilden Avrasya Tüneli'ne inmek mi yoksa Bebek üzerinden FSM'ye çıkmak mı daha kısa sürüyor? Düzenli geçenlerin tecrübelerini merak ediyorum.",
          authorId: "u_driver",
          authorName: "Vahap Erol",
          authorRole: "Şoför / Site Sahibi",
          pinned: false,
          tags: ["Trafik", "Avrasya", "Beşiktaş"],
          photos: [],
          likes: 15,
          views: 198,
          createdAt: daysAgo(2),
          replies: [
            {
              id: "frep_3",
              authorId: "u_passenger",
              authorName: "Pınar Özkan",
              authorRole: "Kayıtlı Yolcu",
              isOfficial: false,
              text: "Yağmur yoksa Avrasya açık ara daha hızlı oluyor, geçen gün 25 dakika fark etti.",
              photos: [],
              createdAt: daysAgo(2)
            }
          ]
        },
        {
          id: "top_3",
          category: "bakim",
          title: "Corolla Hybrid ile 6 aylık şehir içi yakıt ortalamam ve bakım giderleri",
          content: "Yaklaşık altı aydır günlük 220–250 km şehir içi kullanıyorum. Klima açıkken bile ortalama 4.6 – 4.8 lt bandında gidiyor. Balata aşınması hibrit frenlemeden dolayı klasik araçlara göre oldukça düşük. Merak eden meslektaşlar sorabilir.",
          authorId: "u_driver",
          authorName: "Vahap Erol",
          authorRole: "Şoför / Site Sahibi",
          pinned: false,
          tags: ["Hibrit", "Bakım", "Yakıt"],
          photos: ["assets/images/fleet-yellow.jpg"],
          likes: 22,
          views: 276,
          createdAt: daysAgo(3),
          replies: [
            {
              id: "frep_4",
              authorId: "guest_drv",
              authorName: "Metin Yavuz",
              authorRole: "Taksi Şoförü",
              isOfficial: false,
              text: "15 bin periyodik bakımında batarya hava filtresini temizlettin mi Vahap usta, ne kadar tuttu?",
              photos: [],
              createdAt: daysAgo(2)
            }
          ]
        },
        {
          id: "top_4",
          category: "kayip",
          title: "Bulundu: 34 TKS 1923 araçta unutulan lacivert şemsiye ve kulaklık kutusu",
          content: "Dün akşam 20:30 sularında Beşiktaş – Etiler hattında arka koltukta kalan lacivert katlanabilir şemsiye ve beyaz kulaklık kutusu bende duruyor. Sahibi telefonumdan ya da buradan yazarak teslim alabilir.",
          authorId: "u_driver",
          authorName: "Vahap Erol",
          authorRole: "Şoför / Site Sahibi",
          pinned: false,
          tags: ["Kayıp Eşya", "Beşiktaş"],
          photos: [],
          likes: 12,
          views: 141,
          createdAt: hoursAgo(18),
          replies: []
        },
        {
          id: "top_5",
          category: "genel",
          title: "Taksi yolculuğunda en çok neye dikkat ediyorsunuz?",
          content: "Kısa bir görüş alışverişi açmak istedim: temiz koku, sessiz ortam, telefon şarj kablosu, temassız POS... Yolcuların en çok önemsediği detaylar hangileri?",
          authorId: "u_passenger",
          authorName: "Pınar Özkan",
          authorRole: "Kayıtlı Yolcu",
          pinned: false,
          tags: ["Öneri", "Yolculuk"],
          photos: ["assets/images/taxi-interior.jpg"],
          likes: 19,
          views: 215,
          createdAt: daysAgo(1),
          replies: [
            {
              id: "frep_6",
              authorId: "u_driver",
              authorName: "Vahap Erol",
              authorRole: "Şoför / Site Sahibi",
              isOfficial: true,
              text: "Bana en sık söylenen üç şey: sigara kokusu olmaması, telefonla konuşulmaması ve temassız kartın sorunsuz çekmesi.",
              photos: [],
              createdAt: hoursAgo(20)
            }
          ]
        }
      ],
      gallery: [
        {
          id: "gal_1",
          title: "Boğaz sahilinde akşam vardiyası",
          category: "Şehir",
          description: "Gün batımında sahil hattından 34 TKS 1923.",
          image: "assets/images/hero-taxi.jpg",
          uploaderName: "Vahap Erol",
          likes: 34,
          createdAt: daysAgo(6)
        },
        {
          id: "gal_2",
          title: "2024 Corolla Hybrid — Dış görünüm",
          category: "Aracım",
          description: "Sabah temizliği sonrası durak önünden.",
          image: "assets/images/fleet-yellow.jpg",
          uploaderName: "Vahap Erol",
          likes: 27,
          createdAt: daysAgo(5)
        },
        {
          id: "gal_3",
          title: "İç mekan ve dijital taksimetre",
          category: "İç Mekan",
          description: "Vardiya öncesi havalandırılmış ve temizlenmiş kabin.",
          image: "assets/images/taxi-interior.jpg",
          uploaderName: "Vahap Erol",
          likes: 24,
          createdAt: daysAgo(3)
        },
        {
          id: "gal_4",
          title: "Beşiktaş Merkez Durağı",
          category: "Durak",
          description: "14 yıldır aynı bölgede, doğrudan iletişimle.",
          image: "assets/images/driver-avatar.jpg",
          uploaderName: "Vahap Erol",
          likes: 41,
          createdAt: daysAgo(1)
        }
      ],
      mediaLibrary: [
        { id: "med_1", title: "Boğaz sahili gün batımı", category: "Şehir", target: "Galeri", dataUrl: "assets/images/hero-taxi.jpg", sizeKB: 210, uploadedBy: "Vahap Erol", createdAt: daysAgo(6) },
        { id: "med_2", title: "Corolla Hybrid dış görünüm", category: "Aracım", target: "Araç Fotoğrafı", dataUrl: "assets/images/fleet-yellow.jpg", sizeKB: 185, uploadedBy: "Vahap Erol", createdAt: daysAgo(5) },
        { id: "med_3", title: "Kabin ve taksimetre", category: "İç Mekan", target: "Araç Fotoğrafı", dataUrl: "assets/images/taxi-interior.jpg", sizeKB: 172, uploadedBy: "Vahap Erol", createdAt: daysAgo(3) },
        { id: "med_4", title: "Vahap Erol profil", category: "Durak", target: "Profil", dataUrl: "assets/images/driver-avatar.jpg", sizeKB: 140, uploadedBy: "Vahap Erol", createdAt: daysAgo(1) }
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
          notes: "2 büyük valiz, temassız kart ile ödenecek.",
          estimatedPrice: 1360,
          status: "Beklemede",
          createdAt: hoursAgo(2)
        },
        {
          id: "bk_2",
          customerName: "Okan Tunç",
          phone: "0542 309 17 65",
          from: "Kadıköy Bağdat Caddesi",
          to: "Sabiha Gökçen (SAW)",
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
          customerName: "Pınar Özkan",
          phone: "0533 412 88 90",
          from: "Beşiktaş Barbaros Bulvarı",
          to: "Levent",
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
          route: "Taksim – Mecidiyeköy",
          date: "2026-12-30",
          itemDesc: "Siyah deri kartlık (İstanbulkart ve kimlik)",
          status: "İnceleniyor",
          createdAt: hoursAgo(14)
        },
        {
          id: "lst_2",
          reporterName: "Elif Demirci",
          phone: "0537 998 43 21",
          route: "Beşiktaş – Etiler",
          date: "2026-12-30",
          itemDesc: "Lacivert katlanabilir şemsiye",
          status: "Bulundu",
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

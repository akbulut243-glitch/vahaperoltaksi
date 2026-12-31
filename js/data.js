/* ==========================================================================
   Vahap Erol Taksi — Elazığ Merkez Tek Araç Veri Modeli
   ========================================================================== */

(function (global) {
  function hoursAgo(h) {
    return new Date(Date.now() - h * 3600 * 1000).toISOString();
  }

  function daysAgo(d) {
    return new Date(Date.now() - d * 24 * 3600 * 1000).toISOString();
  }

  const FORUM_CATEGORIES = [
    { id: "tumu", name: "Tüm Başlıklar", icon: "messages", desc: "Elazığ topluluğundaki tüm güncel konular" },
    { id: "trafik", name: "Yol & Güzergah", icon: "route", desc: "Malatya Yolu, Çaydaçıra, Doğukent ve şehir içi yol notları" },
    { id: "havalimani", name: "Elazığ Havalimanı & Durak", icon: "plane", desc: "EZS iniş saatleri, otogar ve merkez durak bilgileri" },
    { id: "bakim", name: "Araç Bakımı & Kış", icon: "wrench", desc: "Hibrit tüketim, kış lastiği ve bakım deneyimleri" },
    { id: "anilar", name: "Harput & Gezi Notları", icon: "message", desc: "Harput, Hazar Gölü ve Keban yolculuk önerileri" },
    { id: "kayip", name: "Kayıp Eşya", icon: "briefcase", desc: "Araçta unutulan eşyalar için duyuru panosu" },
    { id: "genel", name: "Serbest Sohbet", icon: "users", desc: "Elazığ ulaşımı ve genel sohbet" }
  ];

  const PRESET_ROUTES = [
    { label: "Gazi Cd. – Elazığ Havalimanı (EZS)", from: "Gazi Caddesi / İzzetpaşa", to: "Elazığ Havalimanı (EZS)", km: 12, waitMin: 4, tolls: [] },
    { label: "Çaydaçıra – Fethi Sekin Şehir Hast.", from: "Çaydaçıra Mahallesi", to: "Fethi Sekin Şehir Hastanesi", km: 11, waitMin: 5, tolls: [] },
    { label: "Elazığ Otogar – Fırat Üniversitesi", from: "Elazığ Şehirlerarası Otogar", to: "Fırat Üniversitesi", km: 8, waitMin: 4, tolls: [] },
    { label: "İzzetpaşa – Tarihi Harput", from: "İzzetpaşa Meydanı", to: "Harput Kalesi", km: 7, waitMin: 3, tolls: [] },
    { label: "Elazığ Merkez – Hazar Gölü (Sivrice)", from: "Elazığ Merkez", to: "Hazar Gölü / Sivrice", km: 28, waitMin: 5, tolls: [] },
    { label: "Elazığ Merkez – Keban Barajı", from: "Elazığ Merkez", to: "Keban / Çırçır Şelalesi", km: 48, waitMin: 5, tolls: [] }
  ];

  const TOLL_OPTIONS = [
    { id: "pertek", label: "Pertek Feribot Geçişi (Araç)", price: 180 },
    { id: "harput_wait", label: "Harput Gezi Beklemesi (+30 dk)", price: 180 },
    { id: "hazar_wait", label: "Hazar Gölü / Keban Bekleme (+1 Saat)", price: 350 }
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
        brandSubtitle: "Elazığ Merkez • Tek Araç Özel Taksi",
        phone: "0532 555 23 23",
        whatsapp: "905325552323",
        email: "iletisim@vahaperoltaksi.com",
        plate: "23 T 0423",
        station: "Gazi Caddesi Merkez Taksi Durağı",
        address: "Gazi Caddesi, İzzetpaşa Meydanı No: 18, Merkez / Elazığ",
        experienceYears: 14,
        bio: "14 yıldır Elazığ Merkez'de kendi aracımla çalışıyorum. Gazi Caddesi, Çaydaçıra, Fethi Sekin Şehir Hastanesi, Fırat Üniversitesi, Elazığ Havalimanı (EZS) ve çevre iller için doğrudan bana ulaşabilirsiniz.",
        tariffs: {
          opening: 40,
          perKm: 30,
          minFare: 130,
          waitPerMin: 6
        }
      },
      vehicle: {
        name: "2024 Toyota Corolla Hybrid",
        plate: "23 T 0423",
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
          "assets/images/hero-elazig.jpg"
        ],
        features: [
          "Temassız POS Cihazı",
          "Çift Bölgeli Klima",
          "Kış Lastiği & Zincir Hazır",
          "USB-C / Lightning Şarj",
          "Talebe Özel Çocuk Koltuğu",
          "Evcil Hayvan Kabulü",
          "Sigara İçilmeyen Kabin",
          "Geniş Bagaj"
        ],
        description: "Araç içi sigara içilmez, her sabah vardiya öncesi temizlik yapılır. Elazığ'ın kış şartlarına uygun kış lastikleri ve güçlü kalorifer/klima donanımıyla şehir içi, havalimanı ve Harput rampalarında konforlu sürüş sunar."
      },
      users: [
        {
          id: "u_driver",
          name: "Vahap Erol",
          email: "vahap@vahaperoltaksi.com",
          phone: "0532 555 23 23",
          role: "admin",
          roleLabel: "Şoför / Site Sahibi",
          plate: "23 T 0423",
          vehicle: "2024 Toyota Corolla Hybrid",
          avatar: "assets/images/driver-avatar.jpg",
          bio: "Elazığ Merkez Gazi Caddesi şoförü. 14 yıllık ticari sürüş, erken saat Elazığ Havalimanı ve hastane ulaşımı.",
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
          bio: "Elazığ Havalimanı ve şehir içi ulaşımında düzenli yolcu.",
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
          route: "Çaydaçıra – Elazığ Havalimanı (EZS)",
          tripType: "Havalimanı Transfer",
          title: "Sabah 05:30 Ankara uçuşuna tam vaktinde geldi",
          comment: "Bir akşam önce arayıp sabah 05:15 için sözleşmiştik. Vahap Bey tam saatinde Çaydaçıra'daki sitenin önünde bekliyordu. Valizlerime yardım etti, soğuk havada araç sıcacıktı. 15 dakikada rahatça terminale ulaştık.",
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
              text: "Teşekkür ederim Pınar Hanım, uçuşunuza rahat yetişmenize sevindim. Hayırlı yolculuklar dilerim.",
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
          route: "Abdullahpaşa – Fethi Sekin Şehir Hastanesi",
          tripType: "Şehir İçi",
          title: "Annemin hastane randevusu için çok yardımcı oldu",
          comment: "Sabah muayene saati için aradık, hem gidişte hem dönüşte kapıya kadar yanaşıp bekledi. Araç tertemiz ve genişti, kartla temassız ödeme yapıp hemen indik.",
          photos: ["assets/images/taxi-interior.jpg"],
          helpfulCount: 8,
          createdAt: hoursAgo(14),
          replies: []
        },
        {
          id: "rev_3",
          authorId: "guest_2",
          authorName: "Nilüfer Karaca",
          rating: 4,
          subRatings: { cleanliness: 5, safety: 5, punctuality: 4, courtesy: 5 },
          route: "İzzetpaşa – Tarihi Harput",
          tripType: "Harput / Gezi",
          title: "Harput gezisinde hem beklemesi hem sürüşü çok rahattı",
          comment: "Şehir dışından gelen misafirlerimizi Harput Kalesi ve Ulu Cami'ye çıkardık. Araç içi sigara kokmuyordu, dönüşte de bizi çay bahçesi önünden alıp Gazi Caddesi'ne bıraktı.",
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
          route: "Ataşehir – Fırat Üniversitesi",
          tripType: "Şehir İçi",
          title: "Kedimle veterinere giderken sorun çıkarmadı",
          comment: "Taşıma kutusuyla Fırat Üniversitesi Veteriner Fakültesi'ne gitmem gerekiyordu. Vahap Bey'i aradım beş dakikada geldi, hiç tereddüt etmeden aldı.",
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
          route: "Elazığ Otogar – Sürsürü",
          tripType: "Şehir İçi",
          title: "Arka koltukta unuttuğum cüzdanı eve kadar getirdi",
          comment: "Gece otobüsten inip yorgunlukla Sürsürü'ye geçerken cüzdanım koltukta kalmış. Sabah aradım, on dakika içinde kapımıza kadar getirip teslim etti. Allah razı olsun.",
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
              text: "Ne demek Gülşah Hanım, emanetiniz emanetimdir. Tekrar geçmiş olsun.",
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
          route: "Elazığ Merkez – Malatya",
          tripType: "Şehirler Arası",
          title: "Malatya iş toplantısı için gidiş-dönüş çok konforluydu",
          comment: "Hesaplayıcıdan baktığımız tutarla birebir uyumlu anlaştık. Yol boyunca sakin ve güvenli sürüşü için teşekkür ederim, fişimi de iş yeri gideri için aldım.",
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
              text: "Sağ olun Oğuzhan Bey, şeffaf tarife her zaman önceliğim. İyi çalışmalar dilerim.",
              createdAt: daysAgo(5)
            }
          ]
        }
      ],
      forumTopics: [
        {
          id: "top_1",
          category: "havalimani",
          title: "Elazığ Havalimanı (EZS) iniş saatleri ve hızlı karşılama notları",
          content: "Elazığ Havalimanı'ndan şehre geçerken beklememek için birkaç kısa bilgi:\n\n1. İstanbul ve Ankara akşam uçuşları genelde peş peşe indiği için önceden uçuş kodunuzu yazarsanız kapıda hazır bekliyorum.\n2. Havalimanından Gazi Caddesi yaklaşık 12–15 dakika, Çaydaçıra ve Abdullahpaşa yaklaşık 20 dakika sürer.\n3. Valiz sayısı fazla olan aileler önceden not bırakırsa bagajı tamamen boş hazırlıyorum.\n\nSizin de havalimanı ulaşımıyla ilgili sorularınız varsa aşağıya yazabilirsiniz.",
          authorId: "u_driver",
          authorName: "Vahap Erol",
          authorRole: "Şoför / Site Sahibi",
          pinned: true,
          tags: ["Elazığ Havalimanı", "EZS", "Transfer"],
          photos: ["assets/images/hero-elazig.jpg"],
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
              text: "Özellikle 23:00 sonrası İstanbul inişlerinde önceden haber vermek çok rahat oluyor, indiğim gibi yola çıktık.",
              photos: [],
              createdAt: daysAgo(4)
            }
          ]
        },
        {
          id: "top_2",
          category: "trafik",
          title: "Sabah 08:00 – 09:00 arası Fethi Sekin Şehir Hastanesi ve Doğukent hattı",
          content: "Sabah mesai ve poliklinik başlangıcında Malatya Yolu ve Doğukent kavşağı biraz yoğunlaşıyor. Çaydaçıra veya Ataşehir'den Şehir Hastanesi'ne geçecek yolcularımız için kuzey çevre yolu bağlantısı genelde 10 dakika daha seri oluyor. Sizin tercih ettiğiniz güzergah hangisi?",
          authorId: "u_driver",
          authorName: "Vahap Erol",
          authorRole: "Şoför / Site Sahibi",
          pinned: false,
          tags: ["Şehir Hastanesi", "Çaydaçıra", "Güzergah"],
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
              text: "Kuzey çevre yolu sabah 08:15'te çok fark ettiriyor, ışıklara takılmadan gidiliyor.",
              photos: [],
              createdAt: daysAgo(2)
            }
          ]
        },
        {
          id: "top_3",
          category: "bakim",
          title: "Elazığ kış şartlarında Corolla Hybrid yakıt ortalaması ve kış lastiği",
          content: "Kış aylarında sabah ayazında bile hibrit araç ısınması ve çekişi gayet dengeli. Kasım başında kış lastiklerine geçtim, Harput rampasında karlı havalarda bile kayma yaşamadım. Şehir içi kış ortalamam 5.1 lt civarında gidiyor.",
          authorId: "u_driver",
          authorName: "Vahap Erol",
          authorRole: "Şoför / Site Sahibi",
          pinned: false,
          tags: ["Elazığ Kışı", "Hibrit", "Bakım"],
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
              text: "Kış lastiğinde hangi markayı taktın Vahap usta, Harput yolunda performansından memnun musun?",
              photos: [],
              createdAt: daysAgo(2)
            }
          ]
        },
        {
          id: "top_4",
          category: "kayip",
          title: "Bulundu: 23 T 0423 araçta unutulan lacivert şemsiye ve kulaklık kutusu",
          content: "Dün akşam 20:30 sularında Gazi Caddesi – Çaydaçıra hattında arka koltukta kalan lacivert katlanabilir şemsiye ve beyaz kulaklık kutusu bende duruyor. Sahibi telefonumdan ya da buradan yazarak teslim alabilir.",
          authorId: "u_driver",
          authorName: "Vahap Erol",
          authorRole: "Şoför / Site Sahibi",
          pinned: false,
          tags: ["Kayıp Eşya", "Gazi Caddesi"],
          photos: [],
          likes: 12,
          views: 141,
          createdAt: hoursAgo(18),
          replies: []
        },
        {
          id: "top_5",
          category: "anilar",
          title: "Hafta sonu Harput ve Hazar Gölü'ne çıkacak misafirler için küçük tavsiyeler",
          content: "Elazığ'a ilk kez gelen misafirlerimiz genelde Harput Kalesi, Balakgazi Parkı ve akşamüstü Hazar Gölü kıyısını merak ediyor. Gidiş-dönüş planlayanlar için bekleme dahil uygun rota çıkarabiliyorum. Sizin de misafirlerinize mutlaka önerdiğiniz yerler nereler?",
          authorId: "u_passenger",
          authorName: "Pınar Özkan",
          authorRole: "Kayıtlı Yolcu",
          pinned: false,
          tags: ["Harput", "Hazar Gölü", "Elazığ"],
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
              text: "Gün batımında Harput seyir terası ve ardından Hazar Gölü kıyısı en çok beğenilen rota oluyor.",
              photos: [],
              createdAt: hoursAgo(20)
            }
          ]
        }
      ],
      gallery: [
        {
          id: "gal_1",
          title: "Elazığ akşam vardiyası",
          category: "Elazığ",
          description: "Gün batımında Elazığ bulvarında 23 T 0423.",
          image: "assets/images/hero-elazig.jpg",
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
          title: "Gazi Caddesi Merkez Durağı",
          category: "Durak",
          description: "14 yıldır Elazığ'da doğrudan iletişimle.",
          image: "assets/images/driver-avatar.jpg",
          uploaderName: "Vahap Erol",
          likes: 41,
          createdAt: daysAgo(1)
        }
      ],
      mediaLibrary: [
        { id: "med_1", title: "Elazığ akşam vardiyası", category: "Elazığ", target: "Galeri", dataUrl: "assets/images/hero-elazig.jpg", sizeKB: 210, uploadedBy: "Vahap Erol", createdAt: daysAgo(6) },
        { id: "med_2", title: "Corolla Hybrid dış görünüm", category: "Aracım", target: "Araç Fotoğrafı", dataUrl: "assets/images/fleet-yellow.jpg", sizeKB: 185, uploadedBy: "Vahap Erol", createdAt: daysAgo(5) },
        { id: "med_3", title: "Kabin ve taksimetre", category: "İç Mekan", target: "Araç Fotoğrafı", dataUrl: "assets/images/taxi-interior.jpg", sizeKB: 172, uploadedBy: "Vahap Erol", createdAt: daysAgo(3) },
        { id: "med_4", title: "Vahap Erol profil", category: "Durak", target: "Profil", dataUrl: "assets/images/driver-avatar.jpg", sizeKB: 140, uploadedBy: "Vahap Erol", createdAt: daysAgo(1) }
      ],
      bookings: [
        {
          id: "bk_1",
          customerName: "Deniz Karahan",
          phone: "0536 811 22 44",
          from: "Çaydaçıra Mahallesi, Elysium Yakını",
          to: "Elazığ Havalimanı (EZS)",
          tripType: "Havalimanı Transfer",
          dateTime: "2027-01-02 06:15",
          passengers: 2,
          notes: "2 büyük valiz, temassız kart ile ödenecek.",
          estimatedPrice: 425,
          status: "Beklemede",
          createdAt: hoursAgo(2)
        },
        {
          id: "bk_2",
          customerName: "Okan Tunç",
          phone: "0542 309 17 65",
          from: "Abdullahpaşa Mahallesi",
          to: "Fethi Sekin Şehir Hastanesi",
          tripType: "Şehir İçi",
          dateTime: "2027-01-01 09:00",
          passengers: 2,
          notes: "Poliklinik girişinde ineceğiz.",
          estimatedPrice: 390,
          status: "Onaylandı",
          createdAt: hoursAgo(9)
        },
        {
          id: "bk_3",
          customerName: "Pınar Özkan",
          phone: "0533 412 88 90",
          from: "Gazi Caddesi",
          to: "Fırat Üniversitesi Rektörlük",
          tripType: "Şehir İçi",
          dateTime: "2026-12-30 09:15",
          passengers: 1,
          notes: "",
          estimatedPrice: 165,
          status: "Tamamlandı",
          createdAt: daysAgo(1)
        }
      ],
      lostItems: [
        {
          id: "lst_1",
          reporterName: "Kerem Polat",
          phone: "0534 220 91 12",
          route: "Gazi Caddesi – Kültür Park",
          date: "2026-12-30",
          itemDesc: "Siyah deri kartlık (ElzKart ve kimlik)",
          status: "İnceleniyor",
          createdAt: hoursAgo(14)
        },
        {
          id: "lst_2",
          reporterName: "Elif Demirci",
          phone: "0537 998 43 21",
          route: "Gazi Caddesi – Çaydaçıra",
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
